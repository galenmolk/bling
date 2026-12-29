import { useState } from 'react'
import { mailto } from './mail'
import { MailFallback } from './MailFallback'
import { site } from './site'

const request = {
  subject: 'Add me to the daily report',
  body: 'Hi Rob,\n\nPlease add me to your daily report.\n\nName:\nCompany:\n',
}

export function ReportSignup() {
  const [asked, setAsked] = useState(false)
  if (!site.mailchimpAction) {
    return (
      <div className="signup" aria-live="polite">
        <a className="button" href={mailto(request)} onClick={() => setAsked(true)}>Get the daily report</a>
        {asked && <MailFallback message={request} />}
      </div>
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
