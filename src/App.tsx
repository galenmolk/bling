import { ContactForm } from './ContactForm'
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
            <a href="#programs">Loan programs</a>
            <a href="#process">Broker approval</a>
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
            <div>
              <h1>Rob Anrud, wholesale mortgage account executive</h1>
              <p className="lede">
                I work with mortgage brokers and loan officers at {employer.name}. I’ve been in mortgages since
                1986, including 18 years as a loan officer.
              </p>
              {site.photo && <img src={site.photo} alt="Rob Anrud" width="480" height="600" />}
              <a className="phone" href={`tel:${phone.tel}`}>{phone.display}</a>
              <p className="hero-alt"><a href={`mailto:${site.email}`}>{site.email}</a></p>
            </div>
            <ContactForm />
          </div>
        </section>

        <section className="work wrap" id="programs">
          <div>
            <h2>Loan programs</h2>
            <ul className="programs">
              {site.loanPrograms.map((l) => <li key={l}>{l}</li>)}
            </ul>
          </div>
          <div id="process">
            <h2>Working with {employer.shortName}</h2>
            <h3>New to {employer.shortName}</h3>
            <p>To get approved, you need a valid NMLS ID, a current broker license and a company in good standing.</p>
            <p><a href={employer.approvalUrl}>Apply for broker approval</a></p>
            <h3>Already approved</h3>
            <p>Submit loans and check status in the broker portal, or call me.</p>
            <p><a href={employer.portalUrl}>Sign in to the broker portal</a></p>
          </div>
        </section>

        <section className="report" id="report">
          <div className="wrap report-in">
            <div>
              <h2>My daily report</h2>
              <p>
                Every day I go through the rate sheet, highlight it by hand, and email it out with a short note
                on the market.
              </p>
            </div>
            <ReportSignup />
          </div>
        </section>

        <section className="about wrap" id="about">
          <div>
            <h2>About</h2>
            <p>
              I was a loan officer and branch manager before I moved to the lender side in 2004. Since then I’ve
              worked with brokers in the Pacific Northwest, the Southeast and around the country.
            </p>
            <p>I live in Athens, Georgia.</p>
            <p><a href={site.linkedin}>Rob Anrud on LinkedIn</a></p>
            <p><a href={employer.url}>{employer.name}</a></p>
          </div>
          <ol className="career" aria-label="Career, newest first">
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
        </section>
      </main>

      <footer className="foot">
        <div className="wrap">
          <p className="foot-contact">
            <a href={`tel:${phone.tel}`}>{phone.display}</a>
            <a href={`mailto:${site.email}`}>{site.email}</a>
          </p>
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
