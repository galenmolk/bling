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

/** Seconds a quote stays up: time to notice it and read it without hurrying. */
const seconds = (i: number) => 6 + quotes[i].quote.split(' ').length / 2

/** Two quotes never change closer together than this many seconds. */
const APART = 4

/** Three places on the page. Quotes 1, 4, 7 take turns in the first, 2, 5, 8 in the second, 3, 6, 9 in the third. */
export function Testimonials() {
  const [shown, setShown] = useState([0, 1, 2])
  const grid = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const places = Math.min(3, quotes.length - 3)
    if (places < 1 || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let inView = false
    const now = [0, 1, 2]
    const up = [0, 0, 0] // seconds each place has shown its quote
    let sinceLast = 0

    const timer = setInterval(() => {
      if (!inView || document.hidden) return
      sinceLast++
      for (let i = 0; i < 3; i++) up[i]++
      if (sinceLast < APART) return
      const place = now.findIndex((q, i) => i < places && up[i] >= seconds(q))
      if (place < 0) return
      now[place] = now[place] + 3 < quotes.length ? now[place] + 3 : place
      up[place] = sinceLast = 0
      setShown([...now])
    }, 1000)

    const observer = new IntersectionObserver(([entry]) => (inView = entry.isIntersecting))
    observer.observe(grid.current!)
    return () => {
      clearInterval(timer)
      observer.disconnect()
    }
  }, [])

  if (!quotes.length) return null

  return (
    <section className="quotes wrap" id="testimonials">
      <h2>What brokers say</h2>
      <div className={`quotes-in${quotes.length === 1 ? ' one' : ''}`} ref={grid}>
        {quotes.map((q, i) => (
          <figure key={i} className={shown.includes(i) ? 'on' : undefined}>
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
    </section>
  )
}
