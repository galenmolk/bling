/** What the site may count. Anything else sent to /count is ignored. The order is the order on Rob's page. */
export const ACTIONS = {
  visit: 'Visits',
  call: 'Tapped your phone number',
  video: 'Clicked to join your video call',
  scenario: 'Sent you a scenario',
  email: 'Clicked your email address',
  signup: 'Signed up for the daily update',
  broker: 'Clicked to become an approved broker',
  correspondent: 'Clicked to become a correspondent',
} as const

/** Where visits come from. Stored as `from:search` and so on. */
export const SOURCES = {
  daily: 'Your daily update',
  signature: 'Your email signature',
  linkedin: 'LinkedIn',
  search: 'Google and other search engines',
  mega: 'Mega’s website',
  other: 'Other websites',
  direct: 'Typed in, or no way to tell',
} as const

export type Day = Record<string, number>

const known = new Set([...Object.keys(ACTIONS), ...Object.keys(SOURCES).map((s) => `from:${s}`)])
export const isKnown = (what: string) => known.has(what)

/** Rob's calendar day, e.g. 2026-12-29. */
export const dayKey = (ms: number) => new Date(ms).toLocaleDateString('en-CA', { timeZone: 'America/New_York' })

/** The last `n` day keys, today first. Steps from noon UTC so clock changes can't skip or repeat a day. */
export function lastDays(n: number, now = Date.now()) {
  const noon = Date.parse(`${dayKey(now)}T12:00:00Z`)
  return Array.from({ length: n }, (_, i) => new Date(noon - i * 86_400_000).toISOString().slice(0, 10))
}

const sum = (days: Day[], what: string) => days.reduce((t, d) => t + (d[what] ?? 0), 0)

/** `days` is the last 30, today first. */
export function table(days: Day[]) {
  const row = (label: string, what: string) =>
    `<tr><th scope="row">${label}</th><td>${sum(days.slice(0, 7), what)}</td><td>${sum(days.slice(7, 14), what)}</td><td>${sum(days, what)}</td></tr>`
  const head = (title: string) =>
    `<thead><tr><th scope="col">${title}</th><th scope="col">Last 7 days</th><th scope="col">7 days before</th><th scope="col">Last 30 days</th></tr></thead>`
  return `<table>${head('What people did')}<tbody>${Object.entries(ACTIONS).map(([k, l]) => row(l, k)).join('')}</tbody></table>
<table>${head('Where visits came from')}<tbody>${Object.entries(SOURCES).map(([k, l]) => row(l, `from:${k}`)).join('')}</tbody></table>`
}

/** Every month since counting began, newest first. */
export function byMonth(days: Map<string, Day>) {
  const months = new Map<string, Day[]>()
  for (const [key, day] of days) {
    const month = key.slice(4, 11)
    months.set(month, [...(months.get(month) ?? []), day])
  }
  if (!months.size) return ''
  const name = (m: string) =>
    new Date(`${m}-15T12:00:00Z`).toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' })
  const rows = [...months].sort(([a], [b]) => (a < b ? 1 : -1)).map(([m, d]) => {
    const touch = ['call', 'video', 'scenario', 'email'].reduce((t, w) => t + sum(d, w), 0)
    return `<tr><th scope="row">${name(m)}</th><td>${sum(d, 'visit')}</td><td>${touch}</td><td>${sum(d, 'signup')}</td></tr>`
  })
  return `<table><thead><tr><th scope="col">Month by month</th><th scope="col">Visits</th><th scope="col">Got in touch</th><th scope="col">Daily update</th></tr></thead><tbody>${rows.join('')}</tbody></table>`
}
