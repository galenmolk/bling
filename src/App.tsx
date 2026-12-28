import { ContactCard } from './ContactCard'
import { ReportSignup } from './ReportSignup'
import { site } from './site'

const { employer, phone } = site

export function App() {
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>

      <header className="bar">
        <div className="wrap bar-in">
          <a className="bar-name" href="#top">{site.name}</a>
          <nav aria-label="Main">
            <a href="#loans">Loans</a>
            <a href="#process">How it works</a>
            <a href="#report">Daily report</a>
            <a href="#about">About</a>
          </nav>
          <a className="bar-call" href={`tel:${phone.tel}`} aria-label={`Call Rob at ${phone.display}`}>
            <span className="bar-call-long">{phone.display}</span>
            <span className="bar-call-short">Call Rob</span>
          </a>
        </div>
      </header>

      <main id="main">
        <section className="hero" id="top">
          <div className="wrap hero-in">
            <div className="hero-copy">
              <h1>Rob Anrud, the account exec who remembers your dog’s birthday.</h1>
              <p className="lede">
                I work with mortgage brokers and loan officers as a senior account executive
                at {employer.name}. I’ve been in mortgages since 1986, and I spent 18 of those years as a
                loan officer.
              </p>
              <a className="phone" href={`tel:${phone.tel}`}>{phone.display}</a>
              <p className="hero-alt">
                Rather write? <a href={`mailto:${site.email}`}>{site.email}</a>
              </p>
            </div>
            <ContactCard />
          </div>
        </section>

        <section className="loans" id="loans">
          <div className="wrap split">
            <div className="split-head">
              <h2>What brokers call me about</h2>
              <p>
                Not sure where a borrower fits? That’s the best reason to call. Two minutes on the phone beats
                an afternoon in the guidelines.
              </p>
            </div>
            <dl className="ledger">
              {site.loanTypes.map((l) => (
                <div key={l.name}>
                  <dt>{l.name}</dt>
                  <dd>{l.when}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section className="process" id="process">
          <div className="wrap">
            <h2>From first call to clear to close</h2>
            <ol className="steps">
              {site.portalSteps.map((s) => (
                <li key={s.name}>
                  <h3>{s.name}</h3>
                  <p>{s.text}</p>
                </li>
              ))}
            </ol>
            <p className="process-links">
              <a href={employer.approvalUrl}>Apply to become an approved broker</a>
              <a href={employer.portalUrl}>Sign in to the broker portal</a>
            </p>
          </div>
        </section>

        <section className="report" id="report">
          <div className="wrap report-in">
            <div>
              <h2>Rob’s daily report</h2>
              <p>
                Every rate sheet looks the same until somebody reads it for you. I go through mine with a
                highlighter and send you the parts that matter.
              </p>
              <ReportSignup />
            </div>
            <div className="sheet">
              <h3>In every issue</h3>
              <ul>
                {site.report.map((r) => (
                  <li key={r.name}>
                    <strong>{r.marked ? <mark>{r.name}</mark> : r.name}</strong>
                    <span>{r.text}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className="about" id="about">
          <div className={`wrap about-in${site.photo ? ' has-photo' : ''}`}>
            {site.photo && <img src={site.photo} alt="Rob Anrud" width="480" height="600" loading="lazy" />}
            <div>
              <h2>I’ve sat in your chair</h2>
              <p>
                I was a loan officer for 18 years before I moved to the lender side, so I know what it’s like to
                have a borrower calling and a file that won’t move.
              </p>
              <p>
                I still do this the old way. I keep my own list of the people I work with, by hand: names, shops,
                what they’re trying to close. When you call, you don’t start over.
              </p>
              <p>
                I’m in Athens, Georgia. I work with brokers across the Southeast and around the country.
              </p>
              <p className="about-links">
                <a href={site.linkedin}>Connect with me on LinkedIn</a>
                <a href={employer.url}>Visit {employer.name}</a>
              </p>
            </div>
            <ol className="career" aria-label="Career">
              {site.career.map((c) => (
                <li key={c.year}>
                  <span className="career-year">{c.year}</span>
                  <span>
                    <strong>{c.where}</strong>
                    {c.what}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="close">
          <div className="wrap close-in">
            <h2>Got a file on your desk?</h2>
            <a className="phone" href={`tel:${phone.tel}`}>{phone.display}</a>
          </div>
        </section>
      </main>

      <footer className="foot">
        <div className="wrap">
          <p className="foot-name">
            {site.name}, {site.title}
            {site.nmlsId && <>, NMLS ID {site.nmlsId}</>}
          </p>
          <p>
            {employer.legalName}, NMLS ID {employer.nmls}. {employer.address}.{' '}
            <a href={employer.nmlsUrl}>Check NMLS Consumer Access</a>
          </p>
          <p>
            For licensed mortgage professionals only. Not intended for consumers, and not an offer to lend or a
            commitment to make a loan. Programs and guidelines can change without notice. This is Rob’s
            personal website. Equal Housing Lender.
          </p>
        </div>
      </footer>
    </>
  )
}
