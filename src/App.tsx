import { ExternalLink } from './ExternalLink'
import { ContactForm } from './ContactForm'
import { LinkedInIcon } from './LinkedInIcon'
import { LiveCall } from './LiveCall'
import { ReportSignup } from './ReportSignup'
import { site } from './site'
import { Testimonials } from './Testimonials'
import { useStatus } from './useStatus'

const { employer, phone } = site
const showPhoto = !site.live || !!site.photo
const showLive = !site.live || !!site.liveCall.url

export function App() {
  const status = useStatus()
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>

      <header className="bar">
        <div className="wrap bar-in">
          <a className="bar-name" href="#top">{site.name}</a>
          <nav aria-label="Main">
            {showLive && <a href="#live">Live video</a>}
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
            <h1>
              <span className="h1-name">Rob Anrud<span className="sr">, </span></span>
              <span className="h1-role">wholesale mortgage account executive</span>
            </h1>
            {showPhoto && (
              <div className="hero-photo">
                {site.photo ? (
                  <img className="portrait" src={site.photo} alt="Rob Anrud" width="800" height="800" fetchPriority="high" />
                ) : (
                  <div className="portrait placeholder">Photo of Rob</div>
                )}
                {site.photo && site.photoIsPlaceholder && !site.live && <p>Placeholder photo</p>}
              </div>
            )}
            <div className="hero-body">
              <p className="lede">
                I work with mortgage brokers and loan officers at {employer.name}. I’ve been in mortgages since
                1986, including 18 years as a loan officer.
              </p>
              <a className="phone" href={`tel:${phone.tel}`}>{phone.display}</a>
              <div className="actions">
                {showLive && (
                  <a className="button" href="#live">
                    {/* Both labels are always laid out, so the button never changes size. */}
                    <span className="swap">
                      <span hidden={status?.state === 'live'}>Talk to me on video</span>
                      <span hidden={status?.state !== 'live'}>Join me on video now</span>
                    </span>
                  </a>
                )}
                <a className="button" href="#send">Send me a scenario</a>
              </div>
              <div className="hero-links">
                <a className="link" href={`mailto:${site.email}`}>{site.email}</a>
                <ExternalLink className="link" href={employer.url}>
                  {employer.logo ? <img src={employer.logo} alt={employer.name} height="28" /> : employer.name}
                </ExternalLink>
              </div>
            </div>
          </div>
        </section>

        <LiveCall status={status} />

        <section className="work wrap">
          <div id="programs">
            <h2>Loan programs</h2>
            <ul className="programs">
              {site.loanPrograms.map((l) => (
                <li key={l.name}>
                  {l.name}
                  {l.detail && <span>{l.detail}</span>}
                </li>
              ))}
            </ul>
          </div>
          <div className="work-form" id="send">
            <ContactForm />
          </div>
          <div id="process">
            <h2>Get approved with {employer.shortName}</h2>
            <p>You’ll need:</p>
            <ul className="needs">
              <li>A valid NMLS ID</li>
              <li>A current broker license</li>
              <li>A company in good standing</li>
            </ul>
            <ExternalLink className="button" href={employer.approvalUrl}>Become an approved broker</ExternalLink>
            <p className="approved">
              Already approved? <ExternalLink href={employer.portalUrl}>Sign in to MGenius</ExternalLink> to submit loans
              and check status.
            </p>
          </div>
        </section>

        <section className="report" id="report">
          <div className="wrap report-in">
            <div>
              <h2>My daily report</h2>
              <p>
                Every day I go through the rate sheet, highlight it by hand, and email it out with a short note
                on the bond market.
              </p>
              <ReportSignup />
            </div>
            {site.reportPicture ? (
              <img src={site.reportPicture} alt="A past issue of Rob’s daily report" width="800" height="600" loading="lazy" />
            ) : (
              !site.live && <div className="placeholder">Picture of a past daily report</div>
            )}
          </div>
        </section>

        <Testimonials />

        <section className="about wrap" id="about">
          <div>
            <h2>About</h2>
            <p>
              I was a loan officer and branch manager before I moved to the lender side in 2004. Since then I’ve
              worked with brokers in the Pacific Northwest, the Southeast and around the country.
            </p>
            <p>I live in Athens, Georgia.</p>
          </div>
          <ol className="career" aria-label="Career, newest first">
            {site.career.map((c) => (
              <li key={c.year}>
                <span className="career-year">{c.year}</span>
                <span>
                  <strong>{c.where}</strong>
                  <span className="career-what">{c.what}</span>
                </span>
              </li>
            ))}
          </ol>
        </section>
      </main>

      <footer className="foot">
        <div className="wrap foot-in">
          <div>
            <p className="foot-name">{site.name}</p>
            <p>{site.title}</p>
            {site.nmlsId && <p>NMLS ID {site.nmlsId}</p>}
            <ul>
              <li><a href={`tel:${phone.tel}`}>{phone.display}</a></li>
              <li><a href={`mailto:${site.email}`}>{site.email}</a></li>
              <li><ExternalLink href={site.linkedin}><LinkedInIcon />Connect with me on LinkedIn</ExternalLink></li>
            </ul>
          </div>
          <div>
            <p className="foot-name">{employer.legalName}</p>
            <p>NMLS ID {employer.nmls}</p>
            <p>{employer.address[0]}</p>
            <p>{employer.address[1]}</p>
            <ul>
              <li><ExternalLink href={employer.nmlsUrl}>NMLS Consumer Access</ExternalLink></li>
            </ul>
          </div>
          <p className="foot-legal">
            For licensed mortgage professionals only. Not intended for consumers, and not an offer to lend or a
            commitment to make a loan. Programs and guidelines can change without notice. This is Rob’s
            personal website. Equal Housing Lender.
          </p>
        </div>
      </footer>
    </>
  )
}
