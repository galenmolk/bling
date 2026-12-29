import { site, type Testimonial } from './site'

/** Shown in preview until there are real quotes. Never put invented names or praise here. */
const placeholders: Testimonial[] = [
  {
    quote: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.',
    name: 'Name',
    company: 'Title, company',
  },
  { quote: 'Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip.', name: 'Name', company: 'Title, company' },
  { quote: 'Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore.', name: 'Name', company: 'Title, company' },
]

export function Testimonials() {
  const quotes = site.testimonials.length ? site.testimonials : site.live ? [] : placeholders
  if (!quotes.length) return null

  return (
    <section className="quotes wrap" id="testimonials">
      <h2>What brokers say</h2>
      <div className={`quotes-in${quotes.length === 1 ? ' one' : ''}`}>
        {quotes.slice(0, 3).map((q, i) => (
          <figure key={i}>
            <blockquote>
              <p>“{q.quote}”</p>
            </blockquote>
            <figcaption>
              <strong>{q.name}</strong>
              {q.company}
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  )
}
