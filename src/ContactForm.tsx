import { useState, type FormEvent } from 'react'
import { mailto, type Message } from './mail'
import { MailFallback } from './MailFallback'

const fields = [
  { id: 'name', label: 'Name', auto: 'name', type: 'text', required: true },
  { id: 'company', label: 'Company', auto: 'organization', type: 'text', required: false },
  { id: 'phone', label: 'Phone', auto: 'tel', type: 'tel', required: false },
] as const

export function ContactForm() {
  const [sent, setSent] = useState<Message | null>(null)

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const get = (k: string) => String(data.get(k) ?? '').trim()
    const lines = [
      `Hi Rob,`,
      '',
      get('scenario') || 'Please give me a call.',
      '',
      get('name'),
      get('company'),
      get('phone'),
    ].filter((l, i) => i < 4 || l)
    const message = {
      subject: `Scenario from ${get('name')}${get('company') ? `, ${get('company')}` : ''}`,
      body: lines.join('\n'),
    }
    setSent(message)
    window.location.href = mailto(message)
  }

  return (
    <form className="form" onSubmit={onSubmit} aria-labelledby="form-title">
      <h2 id="form-title">Send me a scenario</h2>
      {fields.map((f) => (
        <div className={`field field-${f.id}`} key={f.id}>
          <label htmlFor={f.id}>{f.label}</label>
          <input id={f.id} name={f.id} type={f.type} autoComplete={f.auto} required={f.required} maxLength={80} />
        </div>
      ))}
      <div className="field">
        <label htmlFor="scenario">Scenario</label>
        <textarea id="scenario" name="scenario" rows={4} maxLength={800} aria-describedby="form-note" />
      </div>
      <p className="form-note" id="form-note">
        Loan type, FICO, occupancy, income and what’s holding it up. Please leave out borrower names and
        personal details.
      </p>
      <button className="button" type="submit">Email Rob</button>
      <div className="form-status" aria-live="polite">
        {sent && <MailFallback key={sent.body} message={sent} />}
      </div>
    </form>
  )
}
