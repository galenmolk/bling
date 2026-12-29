import { useEffect, useRef, useState } from 'react'
import { copy } from './mail'
import { site } from './site'

/**
 * How long to wait for email to take over before deciding that nothing opened. Short on a computer, where a click
 * with no reaction feels broken. Longer on phones, which nearly always have an email app but take a moment to switch.
 */
const openWait = () => (matchMedia('(pointer: coarse)').matches ? 800 : 200)
const NOTE_FOR = 3000

/**
 * Opens the visitor's email. If nothing opens (no email app set up), copies the address and says so in its place.
 * When email does open, the clipboard is left alone: nobody wants it overwritten for no reason.
 */
export function EmailLink({ className = '' }: { className?: string }) {
  const [copied, setCopied] = useState(false)
  const stop = useRef<() => void>(undefined)

  useEffect(() => () => stop.current?.(), [])

  function onClick() {
    stop.current?.()
    let left = false
    const onLeave = () => {
      left = true
    }
    window.addEventListener('blur', onLeave)
    document.addEventListener('visibilitychange', onLeave)
    let timer = setTimeout(async () => {
      cleanUp()
      if (left || !(await copy(site.email))) return
      setCopied(true)
      timer = setTimeout(() => setCopied(false), NOTE_FOR)
    }, openWait())
    const cleanUp = () => {
      window.removeEventListener('blur', onLeave)
      document.removeEventListener('visibilitychange', onLeave)
    }
    stop.current = () => {
      cleanUp()
      clearTimeout(timer)
    }
  }

  return (
    <span className="email">
      <a className={className} href={`mailto:${site.email}`} data-away={copied || undefined} onClick={onClick}>
        {site.email}
      </a>
      {copied && (
        <span className="email-note" aria-hidden="true">
          <svg viewBox="0 0 16 16" width="16" height="16">
            <path d="M2.5 8.5 6.200 12 13.500 4.500" fill="none" stroke="currentColor" strokeWidth="2.200" />
          </svg>
          Address copied
        </span>
      )}
      <span className="sr" role="status">{copied && 'Address copied'}</span>
    </span>
  )
}
