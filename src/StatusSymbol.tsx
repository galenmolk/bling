import type { Status } from './useStatus'

/**
 * Rob's camera: lit when he's in the room, crossed out when he isn't, and a clock set to the time he'll be back.
 * A plain camera means we don't know. The words always sit beside it, so screen readers skip it.
 */
export function StatusSymbol({ status }: { status: Status | null }) {
  const back = status?.state === 'back' && status.until ? new Date(status.until) : null
  const state = !status ? 'unknown' : back ? 'back' : status.state === 'live' ? 'live' : 'off'

  return (
    <svg className={`symbol symbol-${state}`} viewBox="0 0 48 48" aria-hidden="true">
      <circle className="symbol-disc" cx="24" cy="24" r="22" />
      {back ? (
        <>
          <path d="M24 6v3M24 39v3M6 24h3M39 24h3" />
          <path d="M24 24v-9" transform={`rotate(${(back.getHours() % 12) * 30 + back.getMinutes() / 2} 24 24)`} />
          <path d="M24 24V11" transform={`rotate(${back.getMinutes() * 6} 24 24)`} />
        </>
      ) : (
        <>
          <path className="symbol-camera" d="M13 15.5h13.5a3 3 0 0 1 3 3v11a3 3 0 0 1-3 3H13a3 3 0 0 1-3-3v-11a3 3 0 0 1 3-3ZM31.5 22l6.5-4.5v13L31.5 26Z" />
          {state === 'off' && <><path className="symbol-gap" d="m12.5 11 23 26" /><path d="m12.5 11 23 26" /></>}
        </>
      )}
    </svg>
  )
}
