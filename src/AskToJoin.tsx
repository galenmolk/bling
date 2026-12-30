import { useEffect, useRef, useState, type FormEvent } from 'react'
import { count } from './count'
import { site } from './site'

const alertUrl = site.liveCall.statusUrl.replace(/\/status$/, '/waiting')

/**
 * For when Rob isn't on video: the visitor goes into his room, and his phone and computer say who is waiting.
 * The form really opens the room, so that part works even if the alert doesn't. The fields have no `name`,
 * which keeps what's typed out of the room's address.
 */
export function AskToJoin() {
  const [step, setStep] = useState<'closed' | 'open' | 'alerting' | 'alerted' | 'failed'>('closed')
  const name = useRef<HTMLInputElement>(null)
  const company = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (step === 'open') name.current?.focus()
  }, [step])

  async function onSubmit(e: FormEvent) {
    const who = { name: name.current!.value.trim(), company: company.current!.value.trim() }
    if (!who.name) {
      e.preventDefault()
      name.current!.value = ''
      name.current!.reportValidity()
      return
    }
    count('video')
    setStep('alerting')
    try {
      const res = await fetch(alertUrl, { method: 'POST', body: JSON.stringify(who), keepalive: true, signal: AbortSignal.timeout(15_000) })
      setStep(res.ok ? 'alerted' : 'failed')
    } catch {
      setStep('failed')
    }
  }

  if (step === 'closed')
    return (
      <button className="button" type="button" onClick={() => setStep('open')}>
        Ask me to hop on video
      </button>
    )

  return (
    <form className="ask" action={site.liveCall.url} target="_blank" rel="noopener" onSubmit={onSubmit}>
      <div className="ask-fields">
        <div className="field">
          <label htmlFor="ask-name">Your name</label>
          <input id="ask-name" ref={name} type="text" autoComplete="name" required maxLength={60} />
        </div>
        <div className="field">
          <label htmlFor="ask-company">Company (optional)</label>
          <input id="ask-company" ref={company} type="text" autoComplete="organization" maxLength={60} />
        </div>
      </div>
      <button className="button" type="submit">
        Let Rob know I’m here
      </button>
      <p role="status">
        {(step === 'open' || step === 'alerting') && 'This opens my video room and alerts my phone. If I’m not there in a few minutes, call me or send a scenario.'}
        {step === 'alerted' && 'I’ve been alerted that you’re waiting. If I’m not there in a few minutes, call me or send a scenario.'}
        {step === 'failed' && `The alert didn’t reach me, so I don’t know you’re waiting. Please call me at ${site.phone.display}.`}
      </p>
    </form>
  )
}
