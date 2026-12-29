import { useRef, useState, type FormEvent } from 'react'
import { count } from './count'
import { mailto, type Message } from './mail'
import { MailFallback } from './MailFallback'
import { site } from './site'

const url = site.liveCall.statusUrl.replace(/\/status$/, '/scenario')

const fields = [
  { id: 'name', label: 'Name', auto: 'name', type: 'text', required: true, max: 80 },
  { id: 'email', label: 'Email', auto: 'email', type: 'email', required: true, max: 120 },
  { id: 'company', label: 'Company', auto: 'organization', type: 'text', required: false, max: 80 },
  { id: 'phone', label: 'Phone', auto: 'tel', type: 'tel', required: false, max: 80 },
] as const

type Result =
  | { is: 'idle' | 'sending' }
  | { is: 'sent'; to: string }
  /** Sending isn't set up, so their email app was opened instead. */
  | { is: 'opened'; message: Message }
  | { is: 'failed'; message: Message }

export function ContactForm() {
  const [result, setResult] = useState<Result>({ is: 'idle' })
  /** Same text, same id: pressing Send twice can't reach Rob twice. */
  const last = useRef({ text: '', id: '' })

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (result.is === 'sending') return
    const form = e.currentTarget
    const data = Object.fromEntries([...new FormData(form)].map(([k, v]) => [k, String(v).trim()]))
    const { name, company, email, phone, scenario } = data
    const message = {
      subject: `Scenario from ${name}${company ? `, ${company}` : ''}`,
      body: ['Hi Rob,', '', scenario || 'Please give me a call.', '', name, company, email, phone]
        .filter((l, i) => i < 4 || l)
        .join('\n'),
    }
    const text = JSON.stringify(data)
    if (last.current.text !== text) last.current = { text, id: `${Date.now()}-${Math.random().toString(36).slice(2)}` }

    setResult({ is: 'sending' })
    let status = 0
    try {
      const body = JSON.stringify({ ...data, id: last.current.id })
      status = (await fetch(url, { method: 'POST', body, signal: AbortSignal.timeout(15_000) })).status
    } catch {
      // Offline or too slow. Handled as a failure below.
    }

    if (status === 204) {
      count('scenario')
      form.reset()
      setResult({ is: 'sent', to: email })
    } else if (status === 503) {
      count('scenario')
      setResult({ is: 'opened', message })
      window.location.href = mailto(message)
    } else setResult({ is: 'failed', message })
  }

  return (
    <form className="form" onSubmit={onSubmit} aria-labelledby="form-title">
      <h2 id="form-title">Send me a scenario</h2>
      {fields.map((f) => (
        <div className={`field field-${f.id}`} key={f.id}>
          <label htmlFor={f.id}>{f.label}</label>
          <input id={f.id} name={f.id} type={f.type} autoComplete={f.auto} required={f.required} maxLength={f.max} />
        </div>
      ))}
      <div className="field">
        <label htmlFor="scenario">Scenario</label>
        <textarea id="scenario" name="scenario" rows={4} maxLength={800} aria-describedby="form-note" />
      </div>
      <div className="sr" aria-hidden="true">
        <input name="trap" tabIndex={-1} autoComplete="off" />
      </div>
      <p className="form-note" id="form-note">
        Loan type, FICO, occupancy, income and what’s holding it up.
      </p>
      <button className="button" type="submit" aria-disabled={result.is === 'sending'}>
        {result.is === 'sending' ? 'Sending…' : 'Send to Rob'}
      </button>
      <div className="form-status" aria-live="polite">
        {result.is === 'sent' && (
          <p>
            Sent. I’ll reply to <strong>{result.to}</strong>. In a hurry? Call me at{' '}
            <a href={`tel:${site.phone.tel}`}>{site.phone.display}</a>.
          </p>
        )}
        {result.is === 'opened' && <MailFallback key={result.message.body} message={result.message} />}
        {result.is === 'failed' && (
          <MailFallback
            key={result.message.body}
            message={result.message}
            intro={`That didn’t send. What you wrote is still here. Try again, call me at ${site.phone.display}, or use one of these:`}
          />
        )}
      </div>
    </form>
  )
}
