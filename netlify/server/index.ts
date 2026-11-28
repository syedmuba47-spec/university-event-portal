import type { Config } from '@netlify/server'
import { and, asc, desc, eq, ne, sql } from 'drizzle-orm'
import { db } from '../../db/index.ts'
import { events, registrations } from '../../db/schema.ts'

class HttpError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

const CATEGORIES = ['Technology', 'Cultural', 'Sports', 'Academic', 'Business', 'Workshop']
const REGISTRATION_STATUSES = ['pending', 'approved', 'rejected']
const PALETTE = ['#2767d8', '#8b4cc5', '#15906b', '#d28a2c', '#d94f66', '#177fa0']

// Registrations that hold a seat (rejected ones free it up again).
const seatHolding = ne(registrations.status, 'rejected')

const json = (data: unknown, status = 200) =>
  Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } })

async function readBody(req: Request): Promise<Record<string, unknown>> {
  try {
    const body = await req.json()
    if (body && typeof body === 'object' && !Array.isArray(body)) return body as Record<string, unknown>
  } catch {
    // fall through
  }
  throw new HttpError(400, 'Request body must be a JSON object')
}

function text(body: Record<string, unknown>, key: string, label: string, max = 200): string {
  const raw = body[key]
  const value = typeof raw === 'string' ? raw.trim() : typeof raw === 'number' ? String(raw) : ''
  if (!value) throw new HttpError(400, `${label} is required`)
  if (value.length > max) throw new HttpError(400, `${label} must be at most ${max} characters`)
  return value
}

function eventFields(body: Record<string, unknown>, partial: boolean) {
  const out: Partial<typeof events.$inferInsert> = {}
  const has = (key: string) => !partial || body[key] !== undefined

  if (has('title')) out.title = text(body, 'title', 'Event title')
  if (has('description')) out.description = text(body, 'description', 'Description', 2000)
  if (has('venue')) out.venue = text(body, 'venue', 'Venue')
  if (has('category')) {
    const category = text(body, 'category', 'Category')
    if (!CATEGORIES.includes(category)) throw new HttpError(400, 'Unknown category')
    out.category = category
  }
  if (has('date')) {
    const date = text(body, 'date', 'Date')
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date))) throw new HttpError(400, 'Date must be YYYY-MM-DD')
    out.date = date
  }
  if (has('time')) {
    const time = text(body, 'time', 'Time')
    if (!/^([01]\d|2[0-3]):[0-5]\d/.test(time)) throw new HttpError(400, 'Time must be HH:MM')
    out.time = time.slice(0, 5)
  }
  if (has('seats')) {
    const seats = Number(body.seats)
    if (!Number.isInteger(seats) || seats < 1 || seats > 100000) throw new HttpError(400, 'Capacity must be a whole number of at least 1')
    out.seats = seats
  }
  return out
}

function parseId(raw: string | undefined): number {
  const id = Number(raw)
  if (!Number.isInteger(id) || id < 1) throw new HttpError(404, 'Not found')
  return id
}

async function listEvents() {
  const taken = db
    .select({ eventId: registrations.eventId, count: sql<number>`count(*)::int`.as('count') })
    .from(registrations)
    .where(seatHolding)
    .groupBy(registrations.eventId)
    .as('taken')

  const rows = await db
    .select({ event: events, registered: sql<number>`coalesce(${taken.count}, 0)::int` })
    .from(events)
    .leftJoin(taken, eq(taken.eventId, events.id))
    .orderBy(asc(events.date), asc(events.time), asc(events.id))

  return rows.map(({ event, registered }) => serializeEvent(event, registered))
}

async function getEvent(id: number) {
  const [event] = await db.select().from(events).where(eq(events.id, id))
  if (!event) throw new HttpError(404, 'Event not found')
  const [{ count }] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(registrations)
    .where(and(eq(registrations.eventId, id), seatHolding))
  return serializeEvent(event, count)
}

function serializeEvent(event: typeof events.$inferSelect, registered: number) {
  return {
    id: event.id,
    title: event.title,
    description: event.description,
    category: event.category,
    date: event.date,
    time: event.time,
    venue: event.venue,
    seats: event.seats,
    registered,
    spotsLeft: Math.max(event.seats - registered, 0),
    color: event.color ?? PALETTE[event.id % PALETTE.length],
    status: event.status,
  }
}

async function listRegistrations() {
  const rows = await db
    .select({ registration: registrations, eventTitle: events.title })
    .from(registrations)
    .innerJoin(events, eq(events.id, registrations.eventId))
    .orderBy(desc(registrations.createdAt))
  return rows.map(({ registration, eventTitle }) => ({ ...registration, eventTitle }))
}

async function createRegistration(body: Record<string, unknown>) {
  const eventId = parseId(String(body.eventId ?? ''))
  const email = text(body, 'email', 'Email').toLowerCase()
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new HttpError(400, 'Please enter a valid email address')
  const mobile = text(body, 'mobile', 'Mobile number', 30)
  if (!/^[+\d][\d\s()-]{6,}$/.test(mobile)) throw new HttpError(400, 'Please enter a valid mobile number')

  const values = {
    eventId,
    studentName: text(body, 'name', 'Student name'),
    registerNumber: text(body, 'registerNumber', 'Register number', 50),
    college: text(body, 'college', 'College name'),
    department: text(body, 'department', 'Department'),
    year: text(body, 'year', 'Year', 20),
    email,
    mobile,
  }

  return db.transaction(async tx => {
    // Lock the event row so concurrent sign-ups can't oversell the last seats.
    const [event] = await tx.select().from(events).where(eq(events.id, eventId)).for('update')
    if (!event) throw new HttpError(404, 'This event no longer exists')

    const [existing] = await tx
      .select({ id: registrations.id })
      .from(registrations)
      .where(and(eq(registrations.eventId, eventId), eq(registrations.email, email)))
    if (existing) throw new HttpError(409, 'You are already registered for this event with this email')

    const [{ count }] = await tx
      .select({ count: sql<number>`count(*)::int` })
      .from(registrations)
      .where(and(eq(registrations.eventId, eventId), seatHolding))
    if (count >= event.seats) throw new HttpError(409, 'Sorry, this event is fully booked')

    const [created] = await tx.insert(registrations).values(values).returning()
    return { ...created, eventTitle: event.title }
  })
}

async function route(req: Request): Promise<Response> {
  const url = new URL(req.url)
  const [, api, resource, rawId, ...rest] = url.pathname.replace(/\/+$/, '').split('/')
  if (api !== 'api' || rest.length) throw new HttpError(404, 'Not found')
  const method = req.method

  if (resource === 'events') {
    if (!rawId) {
      if (method === 'GET') return json(await listEvents())
      if (method === 'POST') {
        const fields = eventFields(await readBody(req), false) as typeof events.$inferInsert
        const [created] = await db.insert(events).values({ ...fields, status: 'published' }).returning()
        return json(serializeEvent(created, 0), 201)
      }
    } else {
      const id = parseId(rawId)
      if (method === 'GET') return json(await getEvent(id))
      if (method === 'PATCH') {
        const fields = eventFields(await readBody(req), true)
        if (!Object.keys(fields).length) throw new HttpError(400, 'Nothing to update')
        const [updated] = await db.update(events).set(fields).where(eq(events.id, id)).returning({ id: events.id })
        if (!updated) throw new HttpError(404, 'Event not found')
        return json(await getEvent(id))
      }
      if (method === 'DELETE') {
        const [deleted] = await db.delete(events).where(eq(events.id, id)).returning({ id: events.id })
        if (!deleted) throw new HttpError(404, 'Event not found')
        return new Response(null, { status: 204 })
      }
    }
  }

  if (resource === 'registrations') {
    if (!rawId) {
      if (method === 'GET') return json(await listRegistrations())
      if (method === 'POST') return json(await createRegistration(await readBody(req)), 201)
    } else if (method === 'PATCH') {
      const id = parseId(rawId)
      const status = text(await readBody(req), 'status', 'Status')
      if (!REGISTRATION_STATUSES.includes(status)) throw new HttpError(400, 'Unknown status')
      const [updated] = await db
        .update(registrations)
        .set({ status, updatedAt: new Date() })
        .where(eq(registrations.id, id))
        .returning()
      if (!updated) throw new HttpError(404, 'Registration not found')
      return json(updated)
    }
  }

  if (resource === 'events' || resource === 'registrations') throw new HttpError(405, 'Method not allowed')
  throw new HttpError(404, 'Not found')
}

export default async (req: Request) => {
  try {
    return await route(req)
  } catch (error) {
    if (error instanceof HttpError) return json({ error: error.message }, error.status)
    console.error(error)
    return json({ error: 'Something went wrong. Please try again.' }, 500)
  }
}

export const config: Config = {
  path: '/api/*',
}
