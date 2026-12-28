import { mailto } from './mail'
import { site } from './site'

export function ReportSignup() {
  if (!site.mailchimpAction) {
    return (
      <a
        className="button"
        href={mailto('Add me to the daily report', 'Hi Rob,\n\nPlease add me to your daily report.\n\nName:\nCompany:\n')}
      >
        Email Rob to join the list
      </a>
    )
  }
  return (
    <form className="signup" action={site.mailchimpAction} method="post" target="_blank">
      <label htmlFor="report-email">Work email</label>
      <div className="signup-row">
        <input id="report-email" name="EMAIL" type="email" autoComplete="email" required />
        <button className="button" type="submit">Get the daily report</button>
      </div>
      <p>You can unsubscribe from any issue.</p>
    </form>
  )
}
