import { useEffect, useState } from 'react'
import { site } from './site'

export type Status = { state: 'live' | 'back' | 'off'; until?: number; /** Whether a visitor can alert Rob that they're waiting. */ alerts?: boolean }

const states = ['live', 'back', 'off']

/** Stop waiting for the first answer after this, and show the "don't know" version. */
const GIVE_UP = 3000

declare global {
  interface Window {
    /** First status request, started by a script in the page head so the answer is in sooner. See prerender.mjs. */
    firstStatus?: Promise<Response>
  }
}

/** Rob's live status. undefined = still checking. null = not connected, or can't be reached. */
export function useStatus(): Status | null | undefined {
  const [status, setStatus] = useState<Status | null | undefined>(undefined)

  useEffect(() => {
    // Preview only: add ?status=live, back or off to see each state.
    const demo = site.live ? null : new URLSearchParams(location.search).get('status')
    if (demo && states.includes(demo)) {
      setStatus({ state: demo as Status['state'], until: Date.now() + 30 * 60_000, alerts: true })
      return
    }
    if (!site.liveCall.statusUrl) {
      setStatus(null)
      return
    }

    let stopped = false
    let misses = 0
    const check = async () => {
      if (document.hidden) return
      try {
        const first = window.firstStatus
        window.firstStatus = undefined
        const res = await (first ??
          fetch(site.liveCall.statusUrl, { cache: 'no-store', signal: AbortSignal.timeout(8000) }))
        const next = await res.json()
        if (!res.ok || !states.includes(next?.state)) throw new Error('Bad status')
        misses = 0
        if (!stopped) setStatus(next)
      } catch {
        // One missed check keeps the last answer. Two in a row, or none yet, means we don't know.
        misses += 1
        if (!stopped) setStatus((last) => (last && misses < 2 ? last : null))
      }
    }
    check()
    const giveUp = setTimeout(() => setStatus((s) => (s === undefined ? null : s)), GIVE_UP)
    const timer = setInterval(check, 60_000)
    document.addEventListener('visibilitychange', check)
    return () => {
      stopped = true
      clearTimeout(giveUp)
      clearInterval(timer)
      document.removeEventListener('visibilitychange', check)
    }
  }, [])

  return status
}

const clock = (t: number) => {
  const at = new Date(t)
  const time = at.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZoneName: 'short' })
  return at.toDateString() === new Date().toDateString() ? time : `${time} tomorrow`
}

/** Where Rob is, in his words. Used in the hero and the video section so the two never disagree. */
export function statusText(status: Status | null | undefined) {
  if (!status) return ''
  if (status.state === 'live') return 'I’m available now.'
  if (status.state === 'back' && status.until) return `I’ll be back around ${clock(status.until)}.`
  return 'I’m not on video right now.'
}
