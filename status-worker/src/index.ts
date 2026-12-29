import { DurableObject } from 'cloudflare:workers'
import { byMonth, dayKey, isKnown, lastDays, table, type Day } from './numbers'
import { page } from './page'
import { readScenario, sendScenario } from './scenario'

/**
 * Rob's live status.
 *   GET  /status  public: { state: 'live' | 'back' | 'off', until?: ms }
 *   GET  /        Rob's private page (passcode, then a cookie)
 *   GET  /numbers  how the site is doing (same sign-in)
 *   POST /login, /set, /logout
 *   POST /count   public: the site reports a visit or a click. Totals per day only, nothing about who.
 *   POST /scenario public: the site's scenario form. Emailed to Rob, never stored here.
 * Files in public/ (app manifest and icons) are served by Cloudflare before this code runs.
 */
interface Env {
  STORE: DurableObjectNamespace<StatusStore>
  STATUS_PASSCODE?: string
  ROOM_URL?: string
  /** Sites allowed to report visits and clicks, separated by spaces. */
  SITE_ORIGINS: string
  /** Scenario emails: from which address, to which. Rob's address must be verified in Cloudflare. */
  SCENARIO_FROM: string
  SCENARIO_TO: string
  EMAIL: SendEmail
}

export type Status = { state: 'live' | 'back' | 'off'; until?: number }

const MINUTE = 60_000
/** "Live" turns itself off after this, in case Rob forgets. */
const LIVE_FOR = 4 * 60 * MINUTE
/** "Add 1 hour" can't push it further ahead than this. */
const LIVE_MAX = 12 * 60 * MINUTE
const DAY = 24 * 60 * MINUTE
/** "Back at 2:30" stays up this long past 2:30 before it becomes "off". */
const BACK_GRACE = 10 * MINUTE
const COOKIE_DAYS = 180
const MAX_TRIES = 10
/** Far above real traffic. Keeps someone hammering /count from making the numbers absurd. */
const MAX_PER_DAY = 2000
/** Scenario emails: far above real use, low enough that a bot can't bury Rob. */
const MAX_EMAILS_PER_DAY = 80
const MAX_EMAILS_PER_VISITOR = 5
const TRY_WINDOW = 15 * MINUTE

/** When a status stops being true by itself. */
const ends = (s: Status) => (s.until ?? 0) + (s.state === 'back' ? BACK_GRACE : 0)

export class StatusStore extends DurableObject<Env> {
  async read(): Promise<Status> {
    const s = (await this.ctx.storage.get<Status>('status')) ?? { state: 'off' }
    return s.state !== 'off' && Date.now() < ends(s) ? s : { state: 'off' }
  }
  async write(s: Status) {
    await this.ctx.storage.put('status', s)
  }
  /** Counts a passcode attempt. False = too many wrong ones lately. */
  async allowTry(): Promise<boolean> {
    const now = Date.now()
    let t = (await this.ctx.storage.get<{ n: number; from: number }>('tries')) ?? { n: 0, from: now }
    if (now - t.from > TRY_WINDOW) t = { n: 0, from: now }
    if (t.n >= MAX_TRIES) return false
    await this.ctx.storage.put('tries', { ...t, n: t.n + 1 })
    return true
  }
  async count(what: string[]) {
    const key = `day:${dayKey(Date.now())}`
    const day = (await this.ctx.storage.get<Day>(key)) ?? {}
    for (const w of what) if ((day[w] ?? 0) < MAX_PER_DAY) day[w] = (day[w] ?? 0) + 1
    await this.ctx.storage.put(key, day)
  }
  async days(n: number): Promise<Day[]> {
    const keys = lastDays(n).map((d) => `day:${d}`)
    const found = await this.ctx.storage.get<Day>(keys)
    return keys.map((k) => found.get(k) ?? {})
  }
  /** Every day ever counted. */
  async allDays(): Promise<Map<string, Day>> {
    return this.ctx.storage.list<Day>({ prefix: 'day:' })
  }
  /** Recent senders. In memory only, so addresses are never written down. */
  private senders = new Map<string, number[]>()
  /** Forms already sent. Pressing Send again after a slow reply can't email Rob twice. */
  private sentIds = new Set<string>()
  async startEmail(id: string, ip: string): Promise<'go' | 'already sent' | 'too many'> {
    if (this.sentIds.has(id)) return 'already sent'
    const now = Date.now()
    const recent = (this.senders.get(ip) ?? []).filter((t) => now - t < 60 * MINUTE)
    const today = dayKey(now)
    const sent = (await this.ctx.storage.get<{ day: string; n: number }>('emails')) ?? { day: today, n: 0 }
    const n = sent.day === today ? sent.n : 0
    if (recent.length >= MAX_EMAILS_PER_VISITOR || n >= MAX_EMAILS_PER_DAY) return 'too many'
    if (this.senders.size > 500) this.senders.clear()
    if (this.sentIds.size > 500) this.sentIds.clear()
    this.sentIds.add(id)
    this.senders.set(ip, [...recent, now])
    await this.ctx.storage.put('emails', { day: today, n: n + 1 })
    return 'go'
  }
  async emailFailed(id: string) {
    this.sentIds.delete(id)
  }
  async clearTries() {
    await this.ctx.storage.delete('tries')
  }
}

const enc = new TextEncoder()

async function sign(text: string, key: string) {
  const k = await crypto.subtle.importKey('raw', enc.encode(key), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  const sig = new Uint8Array(await crypto.subtle.sign('HMAC', k, enc.encode(text)))
  return [...sig].map((b) => b.toString(16).padStart(2, '0')).join('')
}

/** Compares equal-length digests without leaking where they differ. */
function same(a: string, b: string) {
  if (a.length !== b.length) return false
  let d = 0
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return d === 0
}

async function signedIn(req: Request, key: string) {
  const [exp, sig] = (/(?:^|;\s*)rob=([^;]+)/.exec(req.headers.get('Cookie') ?? '')?.[1] ?? '').split('.')
  return !!sig && Number(exp) > Date.now() && same(sig, await sign(`session:${exp}`, key))
}

const cookie = (value: string, maxAge: number) =>
  `rob=${value}; Path=/; Max-Age=${maxAge}; HttpOnly; Secure; SameSite=Strict`

const html = (body: string, status = 200) =>
  new Response(body, {
    status,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex',
      'Referrer-Policy': 'same-origin',
      'Content-Security-Policy':
        "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'self'; manifest-src 'self'; img-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'",
    },
  })

const home = (setCookie?: string) =>
  new Response(null, { status: 303, headers: { Location: '/', ...(setCookie && { 'Set-Cookie': setCookie }) } })

export default {
  async fetch(req, env): Promise<Response> {
    const url = new URL(req.url)
    const store = env.STORE.get(env.STORE.idFromName('rob'))

    if (url.pathname === '/status' && req.method === 'GET') {
      return Response.json(await store.read(), {
        headers: { 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'no-store' },
      })
    }

    if (url.pathname === '/count' && req.method === 'POST') {
      if (!env.SITE_ORIGINS.split(' ').includes(req.headers.get('Origin') ?? '')) return new Response(null, { status: 403 })
      const what = (await req.text()).slice(0, 100).split(' ').slice(0, 2).filter(isKnown)
      if (what.length) await store.count(what)
      return new Response(null, { status: 204 })
    }

    if (url.pathname === '/scenario' && req.method === 'POST') {
      const origin = req.headers.get('Origin') ?? ''
      if (!env.SITE_ORIGINS.split(' ').includes(origin)) return new Response(null, { status: 403 })
      const reply = (status: number) => new Response(null, { status, headers: { 'Access-Control-Allow-Origin': origin } })
      const scenario = readScenario(await req.text())
      if (!scenario) return reply(400)
      const start = await store.startEmail(scenario.id, req.headers.get('CF-Connecting-IP') ?? '')
      if (start !== 'go') return reply(start === 'already sent' ? 204 : 429)
      const status = await sendScenario(scenario, env.SCENARIO_FROM, env.SCENARIO_TO, env.EMAIL)
      if (status !== 204) await store.emailFailed(scenario.id)
      return reply(status)
    }

    const key = env.STATUS_PASSCODE ?? ''
    if (key.length < 12) return html(page({ view: 'setup' }), 503)

    if (url.pathname === '/' && req.method === 'GET') {
      if (!(await signedIn(req, key))) return html(page({ view: 'login' }))
      const status = await store.read()
      return html(page({ view: 'controls', status, end: ends(status), room: env.ROOM_URL }))
    }

    if (url.pathname === '/numbers' && req.method === 'GET')
      return (await signedIn(req, key)) ? html(page({ view: 'numbers', table: table(await store.days(30)) + byMonth(await store.allDays()) })) : home()

    // Reopening the address a form posted to: back to the page. The installed app has no address bar to fix it with.
    if (req.method === 'GET' && ['/login', '/set', '/logout'].includes(url.pathname)) return home()

    if (req.method === 'POST') {
      // Only this page's own forms may post.
      if (req.headers.get('Origin') !== url.origin) return new Response('Forbidden', { status: 403 })

      if (url.pathname === '/login') {
        if (!(await store.allowTry())) return html(page({ view: 'login', error: 'Too many tries. Wait 15 minutes, then try again.' }), 429)
        const given = String((await req.formData()).get('passcode') ?? '')
        if (!same(await sign(given, 'compare'), await sign(key, 'compare')))
          return html(page({ view: 'login', error: 'That passcode isn’t right. Try again.' }), 401)
        await store.clearTries()
        const exp = Date.now() + COOKIE_DAYS * 24 * 60 * MINUTE
        return home(cookie(`${exp}.${await sign(`session:${exp}`, key)}`, COOKIE_DAYS * 86400))
      }

      if (url.pathname === '/logout') return home(cookie('', 0))

      if (url.pathname === '/set') {
        if (!(await signedIn(req, key))) return home()
        const form = await req.formData()
        const to = String(form.get('to'))
        const now = Date.now()
        if (to === 'live') await store.write({ state: 'live', until: now + LIVE_FOR })
        else if (to === 'more') {
          const s = await store.read()
          if (s.state === 'live' && s.until)
            await store.write({ state: 'live', until: Math.min(s.until + 60 * MINUTE, now + LIVE_MAX) })
        } else if (to === 'at') {
          // The page sends the exact moment, worked out on Rob's own device, so time zones can't trip it up.
          const at = Number(form.get('at'))
          if (!(at > now && at <= now + DAY)) return new Response('Pick a time in the next 24 hours.', { status: 400 })
          await store.write({ state: 'back', until: at })
        } else if (to === 'off') await store.write({ state: 'off' })
        else if (['15', '30', '60'].includes(to)) await store.write({ state: 'back', until: now + Number(to) * MINUTE })
        else return new Response('Bad request', { status: 400 })
        return home()
      }
    }
    return new Response('Not found', { status: 404 })
  },
} satisfies ExportedHandler<Env>
