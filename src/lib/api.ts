type Json = Record<string, unknown>

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, {
    ...init,
    headers: init?.body ? { 'Content-Type': 'application/json', ...init.headers } : init?.headers,
  })
  if (response.status === 204) return undefined as T
  const data = await response.json().catch(() => null)
  if (!response.ok) {
    const message = data && typeof data === 'object' && 'error' in data ? String((data as Json).error) : `Request failed (${response.status})`
    throw new Error(message)
  }
  return data as T
}

const send = (method: string, body: unknown): RequestInit => ({ method, body: JSON.stringify(body) })

export const portalApi = {
  getEvents: () => request<Json[]>('/api/events'),
  createEvent: (event: Json) => request<Json>('/api/events', send('POST', event)),
  updateEvent: (id: string | number, event: Json) => request<Json>(`/api/events/${id}`, send('PATCH', event)),
  deleteEvent: (id: string | number) => request<void>(`/api/events/${id}`, { method: 'DELETE' }),
  getRegistrations: () => request<Json[]>('/api/registrations'),
  createRegistration: (registration: Json) => request<Json>('/api/registrations', send('POST', registration)),
  updateRegistrationStatus: (id: string | number, status: 'approved' | 'rejected') =>
    request<Json>(`/api/registrations/${id}`, send('PATCH', { status })),
}
