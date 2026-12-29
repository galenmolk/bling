import { site } from './site'

/**
 * Adds an email to Rob's Mailchimp list. Mailchimp's own page asks for every field Rob keeps on a contact, so we ask
 * for the email only and post it straight to the list. Mailchimp shows the result in a new tab.
 */
export function ReportSignup() {
  const { action, u, id } = site.report.mailchimp
  return (
    <form className="signup" action={action} method="post" target="_blank" rel="noopener">
      <input type="hidden" name="u" value={u} />
      <input type="hidden" name="id" value={id} />
      {/* Mailchimp's trap for bots: people never see it, and it must stay empty. */}
      <div className="sr" aria-hidden="true">
        <input type="text" name={`b_${u}_${id}`} tabIndex={-1} defaultValue="" autoComplete="off" />
      </div>
      <label htmlFor="report-email">Email</label>
      <div className="signup-row">
        <input id="report-email" name="MERGE0" type="email" autoComplete="email" required />
        <button className="button" type="submit">Get the daily update</button>
      </div>
      <p>You can unsubscribe at any time.</p>
    </form>
  )
}
