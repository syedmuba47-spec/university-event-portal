import { FormEvent, useEffect, useMemo, useState } from 'react'
import { portalApi } from './lib/api'

type Page =
  | 'home'
  | 'events'
  | 'student-calendar'
  | 'register'
  | 'login'
  | 'dashboard'
  | 'admin-events'
  | 'participants'
  | 'admin-calendar'
  | 'notifications'
  | 'messages'
  | 'drive'
  | 'settings'

type IconName =
  | 'cap' | 'bell' | 'shield' | 'menu' | 'arrow' | 'calendar' | 'grid'
  | 'users' | 'message' | 'drive' | 'settings' | 'home' | 'search'
  | 'download' | 'plus' | 'ticket' | 'trend' | 'clock' | 'location'
  | 'mail' | 'file' | 'check' | 'eye' | 'trash' | 'chevron'

type DemoSession = {
  email: string
  role: 'student' | 'admin'
}

function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  const paths: Record<IconName, React.ReactNode> = {
    cap: <><path d="m3 9 9-5 9 5-9 5-9-5Z"/><path d="M7 11.2V16c3 2.1 7 2.1 10 0v-4.8M21 9v6"/></>,
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 21h4"/></>,
    shield: <><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/></>,
    menu: <><path d="M4 6h16M4 12h16M4 18h16"/></>,
    arrow: <><path d="M5 12h14M13 6l6 6-6 6"/></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01"/></>,
    grid: <><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></>,
    users: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></>,
    message: <><path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4Z"/><path d="M8 9h8M8 13h5"/></>,
    drive: <><path d="M9 3h6l7 12-3 6H5l-3-6L9 3Z"/><path d="m9 3 7 12M5 21l7-12M2 15h14"/></>,
    settings: <><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.88l.06.06-2.83 2.83-.06-.06a1.7 1.7 0 0 0-1.88-.34 1.7 1.7 0 0 0-1.03 1.56V21h-4v-.09A1.7 1.7 0 0 0 9 19.37a1.7 1.7 0 0 0-1.88.34l-.06.06-2.83-2.83.06-.06A1.7 1.7 0 0 0 4.63 15 1.7 1.7 0 0 0 3.09 14H3v-4h.09A1.7 1.7 0 0 0 4.63 9a1.7 1.7 0 0 0-.34-1.88l-.06-.06 2.83-2.83.06.06A1.7 1.7 0 0 0 9 4.63h.01A1.7 1.7 0 0 0 10 3.09V3h4v.09A1.7 1.7 0 0 0 15 4.63a1.7 1.7 0 0 0 1.88-.34l.06-.06 2.83 2.83-.06.06A1.7 1.7 0 0 0 19.37 9v.01A1.7 1.7 0 0 0 20.91 10H21v4h-.09A1.7 1.7 0 0 0 19.4 15Z"/></>,
    home: <><path d="m3 11 9-8 9 8"/><path d="M5 10v10h14V10M9 20v-6h6v6"/></>,
    search: <><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></>,
    download: <><path d="M12 3v12M7 10l5 5 5-5M5 21h14"/></>,
    plus: <><path d="M12 5v14M5 12h14"/></>,
    ticket: <><path d="M3 8V5h18v3a3 3 0 0 0 0 6v3H3v-3a3 3 0 0 0 0-6Z"/><path d="M13 5v12"/></>,
    trend: <><path d="m3 17 6-6 4 4 8-9"/><path d="M15 6h6v6"/></>,
    clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
    location: <><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></>,
    mail: <><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></>,
    file: <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6M8 13h8M8 17h6"/></>,
    check: <><circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/></>,
    eye: <><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z"/><circle cx="12" cy="12" r="2.5"/></>,
    trash: <><path d="M3 6h18M8 6V4h8v2M6 6l1 15h10l1-15M10 10v7M14 10v7"/></>,
    chevron: <><path d="m9 18 6-6-6-6"/></>,
  }
  return <svg className="icon" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>
}

type EventItem = {
  id: string | number
  title: string
  category: string
  date: string
  isoDate: string
  time: string
  venue: string
  seats: number
  spots: number
  color: string
  desc: string
}

const CATEGORIES = ['Technology', 'Cultural', 'Sports', 'Academic', 'Business', 'Workshop']
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December']

const formatTime = (time: string) => {
  const match = /^(\d{1,2}):(\d{2})/.exec(time)
  if (!match) return time || 'TBA'
  const hours = Number(match[1])
  return `${hours % 12 || 12}:${match[2]} ${hours < 12 ? 'AM' : 'PM'}`
}

type Participant = {
  dbId: string
  name: string
  id: string
  college: string
  dept: string
  year: string
  email: string
  mobile: string
  event: string
  status: string
  registrationId: string
}

const value = (row: Record<string, unknown>, ...keys: string[]) => {
  for (const key of keys) {
    if (row[key] !== undefined && row[key] !== null) return String(row[key])
  }
  return ''
}

const formatEventDate = (date: string) => {
  if (!date || !/^\d{4}-\d{2}-\d{2}/.test(date)) return date
  return new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(`${date.slice(0, 10)}T12:00:00`))
}

const mapEvent = (row: Record<string, unknown>, index: number): EventItem => {
  const palette = ['#2767d8', '#8b4cc5', '#15906b', '#d28a2c', '#d94f66', '#177fa0']
  return {
    id: value(row, 'id', 'event_id') || index + 1,
    title: value(row, 'title', 'event_name', 'name', 'description') || 'University Event',
    category: value(row, 'category', 'event_type', 'type') || 'Campus Event',
    date: formatEventDate(value(row, 'event_date', 'date', 'start_date')),
    isoDate: value(row, 'event_date', 'date', 'start_date').slice(0, 10),
    time: formatTime(value(row, 'event_time', 'time', 'start_time')),
    venue: value(row, 'venue', 'location') || 'Campus',
    seats: Number(value(row, 'seats', 'capacity')) || 0,
    spots: Number(value(row, 'spotsLeft', 'available_spots', 'spots', 'seats')) || 0,
    color: value(row, 'color') || palette[index % palette.length],
    desc: value(row, 'description', 'details') || 'Join the university community for this upcoming event.',
  }
}

const mapParticipant = (row: Record<string, unknown>, eventRecords: EventItem[]): Participant => {
  const eventId = value(row, 'eventId', 'event_id')
  const linkedEvent = row.events && typeof row.events === 'object' ? row.events as Record<string, unknown> : null
  return {
    dbId: value(row, 'id'),
    name: value(row, 'studentName', 'student_name', 'name'),
    id: value(row, 'registerNumber', 'register_number', 'student_id'),
    college: value(row, 'college_name', 'college'),
    dept: value(row, 'department', 'dept'),
    year: value(row, 'year', 'study_year'),
    email: value(row, 'email', 'student_email'),
    mobile: value(row, 'mobile', 'student_phone', 'mobile_number', 'phone'),
    event: value(row, 'eventTitle', 'event_name', 'event_title', 'event') || (linkedEvent ? value(linkedEvent, 'title') : '') || eventRecords.find(event => String(event.id) === eventId)?.title || eventId,
    status: value(row, 'status') || 'Confirmed',
    registrationId: value(row, 'registration_id', 'id'),
  }
}

const adminNav: { page: Page; label: string; icon: IconName }[] = [
  { page: 'dashboard', label: 'Dashboard', icon: 'grid' },
  { page: 'admin-events', label: 'Events Management', icon: 'calendar' },
  { page: 'participants', label: 'Participants & Registrations', icon: 'users' },
  { page: 'admin-calendar', label: 'Event Calendar', icon: 'calendar' },
  { page: 'notifications', label: 'Notification Centre', icon: 'bell' },
  { page: 'messages', label: 'Message Centre', icon: 'message' },
  { page: 'drive', label: 'Google Drive Files', icon: 'drive' },
  { page: 'settings', label: 'Settings & Demo Data', icon: 'settings' },
]

function Brand({ admin = false }: { admin?: boolean }) {
  return <div className="brand">
    <span className="brand-mark"><Icon name={admin ? 'shield' : 'cap'} size={27}/></span>
    <span><strong>{admin ? 'ADMIN PORTAL' : 'TAKSHASHILA UNIVERSITY'}</strong><small>{admin ? 'Takshashila University' : 'Event Registration System'}</small></span>
  </div>
}

function StudentHeader({ go }: { go: (page: Page) => void }) {
  const [open, setOpen] = useState(false)
  return <>
    <div className="notice"><strong>NOTICE</strong><span>Takshashila University Annual Spring Fest Registrations are now LIVE! Secure your spot today.</span><button onClick={() => go('events')}>Explore Events <Icon name="arrow" size={14}/></button></div>
    <header className="student-header">
      <Brand />
      <nav className={open ? 'student-nav open' : 'student-nav'}>
        <button onClick={() => { go('events'); setOpen(false) }}>Events</button>
        <button onClick={() => { go('student-calendar'); setOpen(false) }}>Calendar</button>
        <button onClick={() => { go('register'); setOpen(false) }}>Student Registration</button>
        <button onClick={() => { go('login'); setOpen(false) }}>Student Login</button>
        <button className="bell-btn" aria-label="Notifications"><Icon name="bell"/><i>2</i></button>
        <button className="gold-btn compact" onClick={() => go('dashboard')}><Icon name="shield" size={18}/> Admin Dashboard</button>
      </nav>
      <button className="menu-btn" onClick={() => setOpen(!open)} aria-label="Open menu"><Icon name="menu" size={27}/></button>
    </header>
  </>
}

function Home({ go, events }: { go: (page: Page) => void; events: EventItem[] }) {
  return <div className="student-shell">
    <StudentHeader go={go}/>
    <main className="hero">
      <div className="hero-glow one"/><div className="hero-glow two"/>
      <div className="hero-content">
        <div className="eyebrow">✦ &nbsp; TAKSHASHILA UNIVERSITY SPRING SEMESTER 2026</div>
        <h1>College Event Registration &amp;<br/><em>Management System</em></h1>
        <p>Discover, register, and participate in prestigious technical hackathons, cultural extravaganzas, sports tournaments, and academic symposiums.</p>
        <div className="hero-actions">
          <button className="gold-btn" onClick={() => go('events')}>Explore Events <Icon name="arrow" size={18}/></button>
          <button className="glass-btn" onClick={() => go('student-calendar')}><Icon name="calendar" size={19}/> View Event Calendar</button>
        </div>
        <div className="hero-stats">
          <span><b>{String(events.length).padStart(2, '0')}</b> Live Events</span><i/><span><b>{events.reduce((total, event) => total + event.spots, 0).toLocaleString()}</b> Total Capacity</span><i/><span><b>12+</b> Departments</span>
        </div>
      </div>
    </main>
  </div>
}

function StudentEvents({ go, events, loading, onRegister }: { go: (page: Page) => void; events: EventItem[]; loading: boolean; onRegister: (participant: Participant, eventId: string | number) => Promise<void> }) {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null)
  const shown = events.filter(e => (category === 'All' || e.category === category) && e.title.toLowerCase().includes(search.toLowerCase()))
  return <div className="student-page">
    <StudentHeader go={go}/>
    <section className="student-title">
      <span className="eyebrow">SPRING SEMESTER 2026</span><h1>Explore Campus Events</h1>
      <p>Find an experience that inspires you, meet your community, and reserve your place.</p>
    </section>
    <div className="event-toolbar">
      <label className="search"><Icon name="search"/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search events..."/></label>
      <div className="chips">{['All', ...CATEGORIES].map(c => <button className={category === c ? 'active' : ''} onClick={() => setCategory(c)} key={c}>{c}</button>)}</div>
    </div>
    <div className="event-grid">{shown.map(event => <article className="event-card" key={event.id}>
      <div className="event-art" style={{'--event-color': event.color} as React.CSSProperties}><span>{event.category}</span><Icon name={event.category === 'Sports' ? 'users' : event.category === 'Technology' ? 'grid' : 'calendar'} size={42}/></div>
      <div className="event-body"><p className="event-date">{event.date} · {event.time}</p><h3>{event.title}</h3><p>{event.desc}</p>
        <div className="event-meta"><span><Icon name="location" size={16}/>{event.venue}</span><span><Icon name="users" size={16}/>{event.spots > 0 ? `${event.spots} spots left` : 'Fully booked'}</span></div>
        <button className="navy-btn" disabled={event.spots <= 0} onClick={() => setSelectedEvent(event)}>{event.spots > 0 ? <>Register Now <Icon name="arrow" size={17}/></> : 'Fully Booked'}</button>
      </div>
    </article>)}</div>
    {loading && <div className="empty">Loading events…</div>}
    {!loading && shown.length === 0 && <div className="empty">{events.length ? 'No events match your search.' : 'No events have been published yet.'}</div>}
    <footer>Takshashila University · Event Registration System <span>Spring Semester 2026</span></footer>
    {selectedEvent && <Registration go={go} onRegister={onRegister} events={[selectedEvent]} popup onClose={() => setSelectedEvent(null)}/>}
  </div>
}

function useCalendarCursor(events: EventItem[]) {
  const [cursor, setCursor] = useState<{ year: number; month: number } | null>(null)
  const dated = events.map(e => e.isoDate).filter(Boolean).sort()
  const today = new Date().toISOString().slice(0, 10)
  const anchor = dated.find(d => d >= today) ?? dated[0]
  const fallback = anchor ? { year: Number(anchor.slice(0, 4)), month: Number(anchor.slice(5, 7)) - 1 } : { year: new Date().getFullYear(), month: new Date().getMonth() }
  const current = cursor ?? fallback
  const shift = (delta: number) => {
    const index = current.year * 12 + current.month + delta
    setCursor({ year: Math.floor(index / 12), month: index % 12 })
  }
  return { ...current, prev: () => shift(-1), next: () => shift(1) }
}

function CalendarCard({ events, className }: { events: EventItem[]; className: string }) {
  const { year, month, prev, next } = useCalendarCursor(events)
  return <div className={`calendar-card ${className}`}>
    <div className="calendar-head"><button onClick={prev} aria-label="Previous month">←</button><h2>{MONTHS[month]} {year}</h2><button onClick={next} aria-label="Next month">→</button></div>
    <CalendarGrid events={events} year={year} month={month}/>
  </div>
}

function StudentCalendar({ go, events }: { go: (page: Page) => void; events: EventItem[] }) {
  return <div className="student-page">
    <StudentHeader go={go}/>
    <section className="student-title"><span className="eyebrow">UNIVERSITY SCHEDULE</span><h1>Event Calendar</h1><p>Plan ahead for a semester full of opportunities.</p></section>
    <CalendarCard events={events} className="public-calendar"/>
    <div className="center-action"><button className="gold-btn" onClick={() => go('events')}>Browse All Events <Icon name="arrow" size={18}/></button></div>
  </div>
}

function CalendarGrid({ events, year, month }: { events: EventItem[]; year: number; month: number }) {
  const prefix = `${year}-${String(month + 1).padStart(2, '0')}-`
  const byDay = new Map<number, EventItem[]>()
  for (const event of events) {
    if (!event.isoDate.startsWith(prefix)) continue
    const day = Number(event.isoDate.slice(8, 10))
    byDay.set(day, [...(byDay.get(day) ?? []), event])
  }
  const first = new Date(year, month, 1).getDay()
  const total = new Date(year, month + 1, 0).getDate()
  const cells = Array.from({length: 42}, (_, i) => i - first + 1)
  return <div className="calendar-grid">
    {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d => <b className="day-name" key={d}>{d}</b>)}
    {cells.map((day, i) => {
      const items = byDay.get(day) ?? []
      return <div className={`day ${day < 1 || day > total ? 'muted' : ''}`} key={i}>{day > 0 && day <= total && <><span>{day}</span>{items.map(item => <small key={item.id} title={`${item.title} · ${item.time} · ${item.venue}`} style={{background:item.color}}>{item.title}</small>)}</>}</div>
    })}
  </div>
}

function Registration({ go, onRegister, events, popup = false, onClose }: { go: (page: Page) => void; onRegister: (participant: Participant, eventId: string | number) => Promise<void>; events: EventItem[]; popup?: boolean; onClose?: () => void }) {
  const [submitted, setSubmitted] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const openEvents = events.filter(event => event.spots > 0)
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (submitting) return
    setSubmitError('')
    setSubmitting(true)
    const data = new FormData(e.currentTarget)
    const selectedEventId = String(data.get('event'))
    const selectedEvent = events.find(event => String(event.id) === selectedEventId)
    const participant = {
      dbId: '',
      name: String(data.get('name')),
      id: String(data.get('registerNumber')),
      college: String(data.get('college')),
      dept: String(data.get('department')),
      year: String(data.get('year')),
      email: String(data.get('email')),
      mobile: String(data.get('mobile')),
      event: selectedEvent?.title ?? selectedEventId,
      status: 'pending',
      registrationId: '',
    }
    try {
      await onRegister(participant, selectedEventId)
      setSubmitted(true)
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : 'Unable to submit registration. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }
  const success = <div className="success-card">
    {popup && <button type="button" className="modal-close" onClick={onClose}>×</button>}
    <span><Icon name="check" size={42}/></span><h2>Registration Successful</h2>
    <p>Your registration has been received and is pending review by the event organisers.</p>
    <button className="navy-btn" onClick={() => popup ? onClose?.() : go('events')}>Explore more events</button>
  </div>
  const form = <form className="registration-form" onSubmit={submit}>
    {popup && <button type="button" className="modal-close" onClick={onClose}>×</button>}
    <h2>Event Registration Form</h2><p>All fields are required</p>
    <label>Student Name<input name="name" required placeholder="Enter your full name"/></label>
    <div className="form-row"><label>Register Number<input name="registerNumber" required placeholder="e.g. TU26CSE104"/></label><label>Year<select name="year" required defaultValue=""><option value="" disabled>Select year</option><option>1st Year</option><option>2nd Year</option><option>3rd Year</option><option>4th Year</option></select></label></div>
    <label>College Name<input name="college" required placeholder="Enter your college name"/></label>
    <label>Department<select name="department" required defaultValue=""><option value="" disabled>Select department</option><option>Computer Science & Engineering</option><option>Electronics & Communication</option><option>Mechanical Engineering</option><option>School of Management</option></select></label>
    <div className="form-row"><label>Email<input name="email" required type="email" placeholder="student@takshashila.edu"/></label><label>Mobile Number<input name="mobile" required type="tel" placeholder="+91 98765 43210"/></label></div>
    <label>Event Selection<select name="event" required defaultValue={String(openEvents[0]?.id ?? '')}>{openEvents.length === 0 && <option value="" disabled>No events with open spots</option>}{openEvents.map(e => <option value={String(e.id)} key={e.id}>{e.title} · {e.date}</option>)}</select></label>
    <label className="checkbox"><input required type="checkbox"/> I agree to the university event participation guidelines.</label>
    {submitError && <p className="form-error" role="alert">{submitError}</p>}
    <button className="gold-btn submit-btn" disabled={submitting || openEvents.length === 0}>{submitting ? 'Submitting…' : <>Submit Registration <Icon name="arrow"/></>}</button>
  </form>
  if (popup) return <div className="modal">{submitted ? success : form}</div>
  return <div className="student-page">
    <StudentHeader go={go}/>
    <div className="registration-wrap">
      <div className="registration-intro"><span className="eyebrow">STUDENT REGISTRATION</span><h1>Reserve your place.</h1><p>Complete this form to reserve your seat. Organisers review every registration and confirm your place.</p>
        <div className="trust-list"><span><Icon name="check"/> Instant confirmation of receipt</span><span><Icon name="shield"/> Student information protected</span><span><Icon name="mail"/> Event updates to your inbox</span></div>
      </div>
      {submitted ? success : form}
    </div>
  </div>
}

function AuthPage({ go, onLogin, portal }: { go: (page: Page) => void; onLogin: (portal: 'student' | 'admin', email: string) => void; portal: 'student' | 'admin' }) {
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    onLogin(portal, String(data.get('email') || ''))
    go(portal === 'admin' ? 'dashboard' : 'home')
  }
  return <div className="student-page"><StudentHeader go={go}/><div className="registration-wrap">
    <div className="registration-intro"><span className="eyebrow">DEMO UNIVERSITY ACCESS</span><h1>Welcome back.</h1><p>This is a demo login. No verification, password check, OTP, or email confirmation is required.</p></div>
    <form className="registration-form" onSubmit={submit} noValidate><h2>{portal === 'admin' ? 'Admin Demo Login' : 'Student Demo Login'}</h2><p>Login always succeeds, including with empty fields</p>
      <label>Email<input name="email" type="text" placeholder={portal === 'admin' ? 'admin@demo.com' : 'student@demo.com'}/></label>
      <label>Password<input name="password" type="password" placeholder="Enter any password"/></label>
      <button className="gold-btn submit-btn">Login <Icon name="arrow"/></button>
    </form>
  </div></div>
}

function Sidebar({ page, go, open, close }: { page: Page; go: (p: Page) => void; open: boolean; close: () => void }) {
  return <aside className={`sidebar ${open ? 'open' : ''}`}>
    <div className="sidebar-brand"><Brand admin/></div>
    <div className="logged">Logged in as:<strong>admin@apex.edu</strong></div>
    <p className="nav-label">MANAGEMENT</p>
    <nav>{adminNav.map(item => <button className={page === item.page ? 'active' : ''} key={item.page} onClick={() => {go(item.page); close()}}><Icon name={item.icon}/><span>{item.label}</span>{page === item.page && <Icon name="chevron" size={16}/>}</button>)}</nav>
    <div className="sidebar-bottom"><button onClick={() => go('home')}><Icon name="home"/> Back to Website</button><small>DEMO LOGIN · Live event data</small></div>
  </aside>
}

function AdminLayout({ page, go, participants, events, onCreateEvent, onUpdateEvent, onDeleteEvent, onRegistrationStatus }: { page: Page; go: (p: Page) => void; participants: Participant[]; events: EventItem[]; onCreateEvent: (data: Record<string, unknown>) => Promise<void>; onUpdateEvent: (id: string | number, data: Record<string, unknown>) => Promise<void>; onDeleteEvent: (id: string | number) => Promise<void>; onRegistrationStatus: (id: string, status: 'approved' | 'rejected') => Promise<void> }) {
  const [sideOpen, setSideOpen] = useState(false)
  return <div className="admin-shell">
    <Sidebar page={page} go={go} open={sideOpen} close={() => setSideOpen(false)}/>
    {sideOpen && <button className="scrim" onClick={() => setSideOpen(false)} aria-label="Close navigation"/>}
    <main className="admin-main">
      <div className="mobile-admin-head"><button onClick={() => setSideOpen(true)}><Icon name="menu"/></button><Brand admin/></div>
      <AdminPage page={page} go={go} participants={participants} events={events} onCreateEvent={onCreateEvent} onUpdateEvent={onUpdateEvent} onDeleteEvent={onDeleteEvent} onRegistrationStatus={onRegistrationStatus}/>
    </main>
  </div>
}

function PageHeader({ eyebrow, title, desc, action }: { eyebrow?: string; title: string; desc: string; action?: React.ReactNode }) {
  return <div className="page-header"><div>{eyebrow && <span>{eyebrow}</span>}<h1>{title}</h1><p>{desc}</p></div>{action}</div>
}

function Dashboard({ go, events, participants }: { go: (p: Page) => void; events: EventItem[]; participants: Participant[] }) {
  const stats: { label: string; value: string; sub: string; icon: IconName }[] = [
    {label:'TOTAL EVENTS', value:String(events.length), sub:`${events.length} active published`, icon:'calendar'},
    {label:'TOTAL REGISTRATIONS', value:String(participants.length), sub:'Live registration records', icon:'ticket'},
    {label:'STUDENT CAPACITY', value:events.reduce((total, event) => total + event.spots, 0).toLocaleString(), sub:'Across all venues', icon:'users'},
    {label:'ANNOUNCEMENTS', value:'0', sub:'No live announcement data', icon:'trend'},
  ]
  return <>
    <section className="welcome-banner"><div><span>ADMIN CONTROL CENTER</span><h1>Welcome back,<br/>Administrator</h1><p>Monitor real-time college event registrations, participant records, and university announcements.</p></div>
      <div className="welcome-actions"><button className="gold-btn" onClick={() => go('admin-events')}><Icon name="calendar"/>Manage Events</button><button className="dark-btn" onClick={() => go('participants')}><Icon name="users"/>View Participants</button></div>
    </section>
    <div className="stats-grid">{stats.map(s => <article className="stat-card" key={s.label}><div><span>{s.label}</span><strong>{s.value}</strong><small>{s.sub}</small></div><i><Icon name={s.icon} size={25}/></i></article>)}</div>
    <div className="dashboard-bottom">
      <section className="panel"><div className="panel-head"><h2>All Events</h2><button onClick={() => go('admin-events')}>Manage <Icon name="arrow" size={15}/></button></div>{events.map(e => <div className="mini-event" key={e.id}><span style={{background:e.color}}>{e.date.split(' ')[0] || '—'}<small>{e.date.split(' ')[1] || ''}</small></span><div><b>{e.title}</b><small>{e.venue} · {e.time}</small></div><em>{e.spots} seats</em></div>)}{events.length === 0 && <div className="empty">No events yet.</div>}</section>
      <section className="panel"><div className="panel-head"><h2>All Registrations</h2></div>{participants.map((p,i) => <div className="activity" key={p.dbId}><i><Icon name={i === 0 ? 'users' : 'check'} size={18}/></i><div><b>{p.name}</b><span>{p.email} · {p.event}</span><small>{p.dept || 'Department not provided'}</small></div></div>)}{participants.length === 0 && <div className="empty">No registrations yet.</div>}</section>
    </div>
  </>
}

function EventsAdmin({ notify, events, onCreate, onUpdate, onDelete }: { notify: (s: string) => void; events: EventItem[]; onCreate: (data: Record<string, unknown>) => Promise<void>; onUpdate: (id: string | number, data: Record<string, unknown>) => Promise<void>; onDelete: (id: string | number) => Promise<void> }) {
  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)
  const addEvent = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    try {
      await onCreate({ title: data.get('title'), category: data.get('category'), date: data.get('date'), time: data.get('time'), venue: data.get('venue'), seats: Number(data.get('capacity')), description: data.get('description'), status: 'published' })
      setShowForm(false)
      notify('Event created successfully')
    } catch (error) { notify(error instanceof Error ? error.message : 'Unable to create event') }
  }
  return <>
    <PageHeader title="Events Management" desc="Create, edit, publish, and monitor all university events." action={<button className="navy-btn" onClick={() => setShowForm(true)}><Icon name="plus"/>Create New Event</button>}/>
    <div className="summary-strip"><span><b>{events.length}</b> Total Events</span><span><b>{events.length}</b> Published</span><span><b>{new Set(events.map(e => e.category)).size}</b> Categories Active</span><label className="search"><Icon name="search"/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search events"/></label></div>
    <div className="admin-event-grid">{events.filter(e => e.title.toLowerCase().includes(search.toLowerCase())).map(e => <article className="admin-event" key={e.id}><div className="admin-event-top" style={{background:e.color}}><span>{e.category}</span><i>Published</i></div><div><p>{e.date} · {e.time}</p><h3>{e.title}</h3><span><Icon name="location" size={15}/>{e.venue}</span><span><Icon name="users" size={15}/>{e.spots} of {e.seats} places available</span><footer><button onClick={async () => { const title = window.prompt('Update event title', e.title); if (!title || title === e.title) return; try { await onUpdate(e.id, { title }); notify('Event updated successfully') } catch (error) { notify(error instanceof Error ? error.message : 'Unable to update event') } }}>Edit Event</button><button aria-label="Delete event" onClick={async () => { if (!window.confirm(`Delete ${e.title}?`)) return; try { await onDelete(e.id); notify('Event deleted successfully') } catch (error) { notify(error instanceof Error ? error.message : 'Unable to delete event') } }}><Icon name="trash" size={15}/></button></footer></div></article>)}</div>
    {showForm && <div className="modal"><form onSubmit={addEvent}><button type="button" className="modal-close" onClick={() => setShowForm(false)}>×</button><h2>Create an event</h2><p>Published instantly to the student events page.</p><label>Event title<input name="title" required placeholder="Event title"/></label><label>Category<select name="category">{CATEGORIES.map(c => <option key={c}>{c}</option>)}</select></label><div className="form-row"><label>Date<input name="date" required type="date"/></label><label>Time<input name="time" required type="time"/></label></div><label>Venue<input name="venue" required placeholder="Venue"/></label><label>Capacity<input name="capacity" required type="number" min="1"/></label><label>Description<input name="description" required placeholder="Event description"/></label><button className="navy-btn">Create Event</button></form></div>}
  </>
}

function Participants({ participants, events, onStatus }: { participants: Participant[]; events: EventItem[]; onStatus: (id: string, status: 'approved' | 'rejected') => Promise<void> }) {
  const [search, setSearch] = useState('')
  const [dept, setDept] = useState('All')
  const [eventFilter, setEventFilter] = useState('All Events')
  const filtered = participants.filter(p => p.name.toLowerCase().includes(search.toLowerCase()) && (dept === 'All' || p.dept.includes(dept)) && (eventFilter === 'All Events' || p.event === eventFilter))
  const exportCsv = () => {
    const cell = (v: string) => /[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v
    const rows = [['Name','Register Number','College','Department','Year','Email','Mobile','Event','Status'], ...filtered.map(p => [p.name,p.id,p.college,p.dept,p.year,p.email,p.mobile,p.event,p.status])]
    const blob = new Blob([rows.map(r => r.map(cell).join(',')).join('\n')], {type:'text/csv'})
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'takshashila-registrations.csv'; a.click(); URL.revokeObjectURL(a.href)
  }
  return <>
    <PageHeader title="Participants & Registrations" desc="Manage all student registrations, export CSV records, and inspect participant profiles." action={<button className="navy-btn" onClick={exportCsv}><Icon name="download"/>Export Records as CSV</button>}/>
    <div className="filters"><label className="search"><Icon name="search"/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search student name"/></label><select value={dept} onChange={e => setDept(e.target.value)}><option>All</option><option>Computer Science</option><option>Electronics</option><option>Mechanical</option></select><select value={eventFilter} onChange={e => setEventFilter(e.target.value)}><option>All Events</option>{events.map(e => <option key={e.id}>{e.title}</option>)}</select></div>
    <div className="table-wrap"><table><thead><tr><th>STUDENT</th><th>DEPARTMENT & YEAR</th><th>EVENT REGISTERED</th><th>STATUS</th><th>ACTIONS</th></tr></thead><tbody>{filtered.map(p => <tr key={`${p.dbId}-${p.event}`}><td><b>{p.name}</b><small>{p.id}</small><small>{p.email} · {p.mobile}</small></td><td>{p.dept}<small>{p.year}</small></td><td>{p.event}</td><td><span className={`status ${p.status}`}><i/>{p.status}</span></td><td className="actions"><button aria-label="Approve registration" onClick={() => onStatus(p.dbId, 'approved')}><Icon name="check" size={17}/></button><button aria-label="Reject registration" onClick={() => onStatus(p.dbId, 'rejected')}><Icon name="trash" size={17}/></button></td></tr>)}</tbody></table>{!filtered.length && <div className="empty">No participant records found.</div>}</div>
  </>
}

function AdminCalendar({ events }: { events: EventItem[] }) {
  return <>
    <PageHeader title="Event Calendar" desc="View and coordinate the complete university event schedule."/>
    <CalendarCard events={events} className="admin-calendar"/>
  </>
}

function Notifications({ notify }: { notify: (s: string) => void }) {
  return <>
    <PageHeader title="Notification Centre" desc="Create and manage university-wide event announcements." action={<button className="navy-btn" onClick={() => notify('New announcement composer opened in demo mode')}><Icon name="plus"/>New Announcement</button>}/>
    <div className="two-col"><section className="panel list-panel"><h2>Published announcements</h2>
      <article><i className="notice-icon"><Icon name="bell"/></i><div><span>EVENT UPDATE · SENT TO ALL STUDENTS</span><h3>Spring Fest registrations are now live</h3><p>Registration is open for cultural, technical and sports events. Places are limited.</p><small>Published April 02, 2026</small></div></article>
      <article><i className="notice-icon"><Icon name="calendar"/></i><div><span>SCHEDULE CHANGE · PARTICIPANTS ONLY</span><h3>Hackathon reporting time updated</h3><p>All registered teams should report to Innovation Hall by 8:30 AM.</p><small>Published April 05, 2026</small></div></article>
    </section><aside className="panel quick-panel"><h2>Notification overview</h2><b>2</b><span>Active announcements</span><hr/><p><Icon name="check"/> All delivery systems operational</p><small>Demo notifications are not delivered.</small></aside></div>
  </>
}

function Messages({ notify }: { notify: (s: string) => void }) {
  const [selected, setSelected] = useState(0)
  const msgs = [
    {name:'Aarav Sharma', subject:'Hackathon team details', body:'Hello Admin, could you please confirm whether all team members need to bring their university ID cards?', time:'10:42 AM'},
    {name:'Diya Menon', subject:'Cultural fest rehearsal', body:'I would like to know the rehearsal schedule for the opening performance.', time:'Yesterday'},
    {name:'Sports Committee', subject:'Ground availability', body:'The main ground has been reserved for the upcoming league fixtures.', time:'Apr 04'},
  ]
  return <>
    <PageHeader title="Message Centre" desc="Review and respond to participant and committee enquiries."/>
    <div className="messages"><div className="inbox"><label className="search"><Icon name="search"/><input placeholder="Search messages"/></label>{msgs.map((m,i) => <button className={selected === i ? 'active' : ''} onClick={() => setSelected(i)} key={m.subject}><i>{m.name.split(' ').map(x => x[0]).join('')}</i><span><b>{m.name}</b><small>{m.subject}</small></span><em>{m.time}</em></button>)}</div><div className="message-detail"><span>FROM {msgs[selected].name.toUpperCase()}</span><h2>{msgs[selected].subject}</h2><small>{msgs[selected].time}</small><p>{msgs[selected].body}</p><textarea placeholder="Write a reply..."/><button className="navy-btn" onClick={() => notify('Demo reply sent')}>Send Reply <Icon name="arrow"/></button></div></div>
  </>
}

function Drive({ notify }: { notify: (s: string) => void }) {
  const files = [
    ['Event Guidelines 2026.pdf','PDF · 2.4 MB','Updated Apr 01'],
    ['Venue Allocation Sheet.xlsx','Spreadsheet · 184 KB','Updated Apr 03'],
    ['Spring Fest Brand Assets.zip','Archive · 18.2 MB','Updated Apr 04'],
    ['Participant Consent Form.docx','Document · 92 KB','Updated Mar 28'],
  ]
  return <>
    <PageHeader title="Google Drive Files" desc="Access shared event resources, forms, and planning documents." action={<button className="navy-btn" onClick={() => notify('Drive upload is demo-only')}><Icon name="plus"/>Upload File</button>}/>
    <div className="drive-banner"><Icon name="drive" size={35}/><div><b>University Events Shared Drive</b><span>Demo connection · Files shown below are sample records</span></div><button onClick={() => notify('Google Drive connection is simulated')}>Open Drive</button></div>
    <div className="file-grid">{files.map((f,i) => <article key={f[0]}><i><Icon name={i === 0 ? 'file' : i === 1 ? 'grid' : 'drive'} size={28}/></i><h3>{f[0]}</h3><span>{f[1]}</span><small>{f[2]}</small><button onClick={() => notify('Demo file preview opened')}><Icon name="eye" size={17}/>Preview</button></article>)}</div>
  </>
}

function Settings({ notify, eventCount, participantCount }: { notify: (s: string) => void; eventCount: number; participantCount: number }) {
  const [notice, setNotice] = useState('Takshashila University Annual Spring Fest Registrations are now LIVE!')
  return <>
    <PageHeader title="Settings & Demo Data" desc="Configure the portal experience and manage preview-only sample data."/>
    <div className="settings-grid"><section className="panel settings-panel"><h2>Portal settings</h2><label>University name<input defaultValue="Takshashila University"/></label><label>Administrator email<input defaultValue="admin@apex.edu"/></label><label>Homepage notice<textarea value={notice} onChange={e => setNotice(e.target.value)}/></label><label className="toggle-row"><span><b>Public registrations</b><small>Allow students to submit registration forms</small></span><input type="checkbox" defaultChecked/></label><button className="navy-btn" onClick={() => notify('Settings saved for this demo session')}>Save Changes</button></section>
      <section className="panel settings-panel demo-box"><span>LIVE DATA</span><h2>About portal data</h2><p>Events and student registrations are stored in the portal database. Announcements, messages, Drive files and these settings are sample content for this preview.</p><div><b>{eventCount}</b><small>Events</small><b>{participantCount}</b><small>Participants</small></div></section></div>
  </>
}

function AdminPage({ page, go, participants, events, onCreateEvent, onUpdateEvent, onDeleteEvent, onRegistrationStatus }: { page: Page; go: (p: Page) => void; participants: Participant[]; events: EventItem[]; onCreateEvent: (data: Record<string, unknown>) => Promise<void>; onUpdateEvent: (id: string | number, data: Record<string, unknown>) => Promise<void>; onDeleteEvent: (id: string | number) => Promise<void>; onRegistrationStatus: (id: string, status: 'approved' | 'rejected') => Promise<void> }) {
  const [toast, setToast] = useState('')
  const notify = (message: string) => { setToast(message); window.setTimeout(() => setToast(''), 2600) }
  let content: React.ReactNode
  switch (page) {
    case 'dashboard': content = <Dashboard go={go} events={events} participants={participants}/>; break
    case 'admin-events': content = <EventsAdmin notify={notify} events={events} onCreate={onCreateEvent} onUpdate={onUpdateEvent} onDelete={onDeleteEvent}/>; break
    case 'participants': content = <Participants participants={participants} events={events} onStatus={onRegistrationStatus}/>; break
    case 'admin-calendar': content = <AdminCalendar events={events}/>; break
    case 'notifications': content = <Notifications notify={notify}/>; break
    case 'messages': content = <Messages notify={notify}/>; break
    case 'drive': content = <Drive notify={notify}/>; break
    case 'settings': content = <Settings notify={notify} eventCount={events.length} participantCount={participants.length}/>; break
    default: content = <Dashboard go={go} events={events} participants={participants}/>
  }
  return <div className="admin-content">{content}{toast && <div className="toast"><Icon name="check"/>{toast}</div>}</div>
}

export default function App() {
  const initial = (
    window.location.pathname === '/admin/dashboard'
      ? 'dashboard'
      : window.location.pathname === '/student/dashboard'
        ? 'home'
        : window.location.hash.replace('#/', '') || 'home'
  ) as Page
  const [page, setPage] = useState<Page>(initial)
  const [eventRecords, setEventRecords] = useState<EventItem[]>([])
  const [eventsLoading, setEventsLoading] = useState(true)
  const [participantRecords, setParticipantRecords] = useState<Participant[]>([])
  const [demoSession, setDemoSession] = useState<DemoSession | null>(() => {
    try {
      const saved = window.localStorage.getItem('demoUser')
      return saved ? JSON.parse(saved) as DemoSession : null
    } catch {
      return null
    }
  })
  const go = (next: Page) => {
    setPage(next)
    const url = next === 'dashboard'
      ? '/admin/dashboard'
      : next === 'home'
        ? '/student/dashboard'
        : `/#/${next}`
    window.history.pushState({ page: next }, '', url)
    window.scrollTo({top:0, behavior:'smooth'})
  }
  const demoLogin = (portal: 'student' | 'admin', email: string) => {
    const nextSession: DemoSession = {
      email: email.trim() || `${portal}@demo.com`,
      role: portal,
    }
    window.localStorage.setItem('demoUser', JSON.stringify(nextSession))
    setDemoSession(nextSession)
  }
  useEffect(() => {
    const handleBack = () => {
      const next = window.location.pathname === '/admin/dashboard'
        ? 'dashboard'
        : window.location.pathname === '/student/dashboard'
          ? 'home'
          : (window.location.hash.replace('#/', '') || 'home') as Page
      setPage(next)
    }
    window.addEventListener('popstate', handleBack)
    return () => window.removeEventListener('popstate', handleBack)
  }, [])
  useEffect(() => {
    let active = true
    const loadEvents = async () => {
      try {
        const eventRows = await portalApi.getEvents()
        if (active) setEventRecords(eventRows.map(mapEvent))
      } catch (error) {
        console.error('Unable to load events:', error)
      } finally {
        if (active) setEventsLoading(false)
      }
    }
    loadEvents()
    return () => { active = false }
  }, [])
  useEffect(() => {
    let active = true
    portalApi.getRegistrations()
      .then(rows => { if (active) setParticipantRecords(rows.map(row => mapParticipant(row, eventRecords))) })
      .catch(error => console.error('Unable to load registrations:', error))
    return () => { active = false }
  }, [demoSession, eventRecords])
  const addRegistration = async (participant: Participant, eventId: string | number) => {
    const saved = await portalApi.createRegistration({
      registrationId: participant.registrationId,
      name: participant.name,
      registerNumber: participant.id,
      college: participant.college,
      department: participant.dept,
      year: participant.year,
      email: participant.email,
      mobile: participant.mobile,
      eventId,
      status: participant.status,
    })
    const row = saved && typeof saved === 'object' ? saved as Record<string, unknown> : {}
    setParticipantRecords(current => [{ ...participant, dbId: value(row, 'id'), registrationId: value(row, 'id'), status: value(row, 'status') || 'pending' }, ...current])
    setEventRecords(current => current.map(event => String(event.id) === String(eventId) ? { ...event, spots: Math.max(event.spots - 1, 0) } : event))
  }
  const createEvent = async (data: Record<string, unknown>) => {
    const row = await portalApi.createEvent(data)
    setEventRecords(current => [...current, mapEvent(row, current.length)].sort((a, b) => a.isoDate.localeCompare(b.isoDate)))
  }
  const updateEvent = async (id: string | number, data: Record<string, unknown>) => {
    const row = await portalApi.updateEvent(id, data)
    setEventRecords(current => current.map((event, index) => String(event.id) === String(id) ? mapEvent(row, index) : event))
  }
  const deleteEvent = async (id: string | number) => {
    await portalApi.deleteEvent(id)
    setEventRecords(current => current.filter(event => String(event.id) !== String(id)))
    setParticipantRecords(current => current.filter(record => record.event !== eventRecords.find(event => String(event.id) === String(id))?.title))
  }
  const updateRegistrationStatus = async (id: string, status: 'approved' | 'rejected') => {
    await portalApi.updateRegistrationStatus(id, status)
    setParticipantRecords(current => current.map(record => record.dbId === id ? { ...record, status } : record))
  }
  const adminPages = useMemo(() => new Set<Page>(adminNav.map(n => n.page)), [])
  if (adminPages.has(page) && demoSession?.role !== 'admin') return <AuthPage go={go} onLogin={demoLogin} portal="admin"/>
  if (adminPages.has(page)) return <AdminLayout page={page} go={go} participants={participantRecords} events={eventRecords} onCreateEvent={createEvent} onUpdateEvent={updateEvent} onDeleteEvent={deleteEvent} onRegistrationStatus={updateRegistrationStatus}/>
  if (page === 'events') return <StudentEvents go={go} events={eventRecords} loading={eventsLoading} onRegister={addRegistration}/>
  if (page === 'student-calendar') return <StudentCalendar go={go} events={eventRecords}/>
  if (page === 'login') return <AuthPage go={go} onLogin={demoLogin} portal="student"/>
  if (page === 'register' && !demoSession) return <AuthPage go={go} onLogin={demoLogin} portal="student"/>
  if (page === 'register') return <Registration go={go} onRegister={addRegistration} events={eventRecords}/>
  return <Home go={go} events={eventRecords}/>
}
