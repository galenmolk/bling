import { site } from './site'

/** The same questions as Rob's own Mailchimp form. The names are Mailchimp's, and decide where each answer is saved. */
const fields = [
  { name: 'MERGE1', id: 'first', label: 'First name', auto: 'given-name', type: 'text', required: true },
  { name: 'MERGE2', id: 'last', label: 'Last name', auto: 'family-name', type: 'text', required: true },
  { name: 'MERGE0', id: 'email', label: 'Email', auto: 'email', type: 'email', required: true },
  { name: 'MERGE6', id: 'business', label: 'Business name', auto: 'organization', type: 'text', required: true },
  { name: 'MERGE7', id: 'nmls', label: 'NMLS ID (optional)', auto: 'off', type: 'text', required: false },
  { name: 'MERGE8', id: 'phone', label: 'Phone (optional)', auto: 'tel', type: 'tel', required: false },
]

/** Adds someone to Rob's Mailchimp list. Mailchimp shows the result in a new tab. */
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
      <div className="signup-fields">
        {fields.map((f) => (
          <div className={`signup-${f.id}`} key={f.id}>
            <label htmlFor={`report-${f.id}`}>{f.label}</label>
            <input id={`report-${f.id}`} name={f.name} type={f.type} autoComplete={f.auto} required={f.required} maxLength={120} />
          </div>
        ))}
      </div>
      <button className="button" type="submit">
        Get the daily update
      </button>
      <p>You can unsubscribe at any time.</p>
    </form>
  )
}
