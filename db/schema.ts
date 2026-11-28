import { date, integer, pgTable, serial, text, timestamp, uniqueIndex, index } from 'drizzle-orm/pg-core'

export const events = pgTable('events', {
  id: serial().primaryKey(),
  title: text().notNull(),
  description: text().notNull().default(''),
  category: text().notNull(),
  date: date().notNull(),
  time: text().notNull(),
  venue: text().notNull(),
  seats: integer().notNull().default(0),
  color: text(),
  status: text().notNull().default('published'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, table => [index('events_date_idx').on(table.date)])

export const registrations = pgTable('registrations', {
  id: serial().primaryKey(),
  eventId: integer('event_id').notNull().references(() => events.id, { onDelete: 'cascade' }),
  studentName: text('student_name').notNull(),
  registerNumber: text('register_number').notNull(),
  college: text().notNull(),
  department: text().notNull(),
  year: text().notNull(),
  email: text().notNull(),
  mobile: text().notNull(),
  status: text().notNull().default('pending'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
}, table => [
  uniqueIndex('registrations_event_email_unique').on(table.eventId, table.email),
  index('registrations_event_id_idx').on(table.eventId),
])
