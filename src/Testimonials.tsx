import { useEffect, useRef, useState } from 'react'
import { site, type Testimonial } from './site'

/** Shown in preview until there are real quotes. Never put invented names or praise here. */
const placeholders: Testimonial[] = [
  {
    quote: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.',
    name: 'Name',
    from: 'Title, company',
  },
  { quote: 'Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip.', name: 'Name', from: 'Title, company' },
  { quote: 'Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore.', name: 'Name', from: 'Title, company' },
]

const quotes = site.testimonials.length ? site.testimonials : site.live ? [] : placeholders

/** Same condition as the fading rules in styles.css. Stacked layouts and reduced motion get the button only. */
const CAN_ROTATE = '(min-width: 60rem) and (prefers-reduced-motion: no-preference)'

/** Three places on the page. Quotes 1, 4, 7 take turns in the first, 2, 5, 8 in the second, 3, 6, 9 in the third. */
export function Testimonials() {
  const [{ shown, turn }, setRotation] = useState({ shown: [0, 1, 2], turn: 0 })
  const [all, setAll] = useState(false)
  const [mode, setMode] = useState<'auto' | 'stopped' | 'restarted'>('auto')
  const grid = useRef<HTMLDivElement>(null)
  const toggle = useRef<HTMLButtonElement>(null)
  const more = quotes.length > 3 && !all

  useEffect(() => {
    const el = grid.current
    if (!more || mode === 'stopped' || !el) return
    const section = el.parentElement!
    const canRotate = matchMedia(CAN_ROTATE)
    // About 15 seconds for three quotes. Only one changes at a time, so each stays up for about 45.
    const wait = shown.reduce((words, i) => words + (quotes[i]?.quote.split(' ').length ?? 0), 0) * 150
    let timer = 0
    let inView = false

    const reading = () => {
      const focused = section.querySelector(':focus-visible')
      const selection = getSelection()
      return (
        el.matches(':hover') ||
        // Pressing "Let these change again" leaves focus on that button. It must not hold things up.
        (focused && !(mode === 'restarted' && focused === toggle.current)) ||
        (selection && !selection.isCollapsed && selection.containsNode(el, true))
      )
    }
    const next = () => {
      if (!canRotate.matches || !inView || document.hidden || reading()) return restart()
      const place = turn % Math.min(3, quotes.length - 3)
      setRotation({
        shown: shown.map((q, i) => (i !== place ? q : q + 3 < quotes.length ? q + 3 : place)),
        turn: turn + 1,
      })
    }
    // Any sign of reading starts the wait over, so nothing changes right after the pointer leaves.
    const restart = () => {
      clearTimeout(timer)
      timer = window.setTimeout(next, wait)
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.intersectionRatio >= 0.5
        restart()
      },
      { threshold: 0.5 },
    )
    observer.observe(el)
    const stop = new AbortController()
    const on = { signal: stop.signal }
    for (const type of ['pointerenter', 'pointerleave']) el.addEventListener(type, restart, on)
    for (const type of ['focusin', 'focusout']) section.addEventListener(type, restart, on)
    for (const type of ['visibilitychange', 'selectionchange']) document.addEventListener(type, restart, on)
    return () => {
      clearTimeout(timer)
      observer.disconnect()
      stop.abort()
    }
  }, [more, mode, shown, turn])

  // The button that was pressed is gone, so carry on from the first new quote.
  useEffect(() => {
    if (all) (grid.current?.children[3] as HTMLElement).focus({ preventScroll: true })
  }, [all])

  if (!quotes.length) return null

  return (
    <section className="quotes wrap" id="testimonials">
      <h2>What brokers say</h2>
      <div className={`quotes-in${quotes.length === 1 ? ' one' : ''}${all ? ' all' : ''}`} ref={grid}>
        {quotes.map((q, i) => (
          <figure key={i} className={all || shown.includes(i) ? 'on' : undefined} tabIndex={all && i === 3 ? -1 : undefined}>
            <blockquote>
              <p>“{q.quote}”</p>
            </blockquote>
            <figcaption>
              <strong>{q.name}</strong>
              {q.from}
            </figcaption>
          </figure>
        ))}
      </div>
      {more && (
        <div className="quotes-more">
          <button type="button" onClick={() => setAll(true)}>
            Show all {quotes.length} testimonials
          </button>
          <button type="button" className="quotes-stop" ref={toggle} onClick={() => setMode(mode === 'stopped' ? 'restarted' : 'stopped')}>
            {mode === 'stopped' ? 'Let these change again' : 'Stop these from changing'}
          </button>
        </div>
      )}
    </section>
  )
}
