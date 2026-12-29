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

const EVERY = 10_000

/** Three places on the page. Quotes 1, 4, 7 take turns in the first, 2, 5, 8 in the second, 3, 6, 9 in the third. */
export function Testimonials() {
  const [{ shown, next }, setRotation] = useState({ shown: [0, 1, 2], next: 0 })
  const [all, setAll] = useState(false)
  const grid = useRef<HTMLDivElement>(null)
  const more = quotes.length > 3 && !all

  // One quote changes every ten seconds, so each stays up for about thirty.
  useEffect(() => {
    const el = grid.current
    if (!more || !el) return
    const places = Math.min(3, quotes.length - 3)
    let timer = 0

    const change = () => {
      const selection = getSelection()
      const selecting = selection && !selection.isCollapsed && selection.containsNode(el, true)
      if (document.hidden || selecting || !matchMedia(CAN_ROTATE).matches) return
      // Never change the quote under the pointer: someone may be reading it. Change the next one instead.
      const pointedAt = shown.findIndex((q) => el.children[q]?.matches(':hover'))
      const place = pointedAt === next ? (next + 1) % places : next
      if (place === pointedAt) return
      setRotation({
        shown: shown.map((q, i) => (i !== place ? q : q + 3 < quotes.length ? q + 3 : place)),
        next: (place + 1) % places,
      })
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        clearInterval(timer)
        if (entry.isIntersecting) timer = window.setInterval(change, EVERY)
      },
      { threshold: 0.4 },
    )
    observer.observe(el)
    return () => {
      clearInterval(timer)
      observer.disconnect()
    }
  }, [more, shown, next])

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
        </div>
      )}
    </section>
  )
}
