import { useState, type FormEvent } from 'react'
import { mailto } from './mail'
import { site } from './site'

const fields = [
  { id: 'name', label: 'Name', auto: 'name', type: 'text', required: true },
  { id: 'company', label: 'Company', auto: 'organization', type: 'text', required: false },
  { id: 'phone', label: 'Phone', auto: 'tel', type: 'tel', required: false },
  { id: 'dog', label: 'Dog’s name', auto: 'off', type: 'text', required: false },
] as const

export function ContactCard() {
  const [opened, setOpened] = useState('')

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const get = (k: string) => String(data.get(k) ?? '').trim()
    const lines = [
      `Hi Rob,`,
      '',
      get('scenario') || 'I’d like to talk about working together.',
      '',
      get('name'),
      get('company'),
      get('phone'),
      get('dog') && `Dog: ${get('dog')}`,
    ].filter((l, i) => i < 4 || l)
    const href = mailto(`${get('name')}${get('company') ? `, ${get('company')}` : ''}`, lines.join('\n'))
    setOpened(href)
    window.location.href = href
  }

  return (
    <form className="card" id="card" onSubmit={onSubmit} aria-labelledby="card-title">
      <h2 id="card-title">Start your card</h2>
      {fields.map((f) => (
        <div className="card-row" key={f.id}>
          <label htmlFor={f.id}>{f.label}</label>
          <input id={f.id} name={f.id} type={f.type} autoComplete={f.auto} required={f.required} maxLength={80} />
        </div>
      ))}
      <div className="card-row card-row-tall">
        <label htmlFor="scenario">What are you working on?</label>
        <textarea id="scenario" name="scenario" rows={2} maxLength={800} aria-describedby="card-note" />
      </div>
      <p className="card-note" id="card-note">
        Please leave out borrower names and personal details.
      </p>
      <button className="button" type="submit">Email this to Rob</button>
      <p className="card-status" role="status">
        {opened && (
          <>
            Your email app should be open with this filled in. If it isn’t, <a href={opened}>try again</a> or
            write to {site.email}.
          </>
        )}
      </p>
    </form>
  )
}
