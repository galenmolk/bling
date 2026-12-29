import { useEffect, useState } from 'react'
import { site } from './site'

export type Status = { state: 'live' | 'back' | 'off'; until?: number }

const states = ['live', 'back', 'off']

/** Rob's live status, or null when it isn't connected or can't be reached. */
export function useStatus(): Status | null {
  const [status, setStatus] = useState<Status | null>(null)

  useEffect(() => {
    // Preview only: add ?status=live, back or off to see each state.
    const demo = site.live ? null : new URLSearchParams(location.search).get('status')
    if (demo && states.includes(demo)) {
      setStatus({ state: demo as Status['state'], until: Date.now() + 30 * 60_000 })
      return
    }
    if (!site.liveCall.statusUrl) return

    let stopped = false
    const check = async () => {
      if (document.hidden) return
      try {
        const res = await fetch(site.liveCall.statusUrl, { cache: 'no-store', signal: AbortSignal.timeout(8000) })
        const next = await res.json()
        if (!stopped) setStatus(res.ok && states.includes(next?.state) ? next : null)
      } catch {
        if (!stopped) setStatus(null)
      }
    }
    check()
    const timer = setInterval(check, 60_000)
    document.addEventListener('visibilitychange', check)
    return () => {
      stopped = true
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
export function statusText(status: Status | null) {
  if (!status) return ''
  if (status.state === 'live') return 'I’m in the room now.'
  if (status.state === 'back' && status.until) return `I’ll be back around ${clock(status.until)}.`
  return 'I’m not in the room right now.'
}
