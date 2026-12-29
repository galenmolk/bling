export type Scenario = Record<'id' | 'name' | 'company' | 'email' | 'phone' | 'scenario', string>

const LIMITS: Record<keyof Scenario, number> = { id: 60, name: 80, company: 80, email: 120, phone: 80, scenario: 800 }

/** Checks what the form sent. Null = not something a person filled in on the site. */
export function readScenario(text: string): Scenario | null {
  if (text.length > 6000) return null
  let raw: Record<string, unknown>
  try {
    raw = JSON.parse(text)
  } catch {
    return null
  }
  // A field no person can see. Only bots fill it in.
  if (!raw || typeof raw !== 'object' || raw.trap) return null
  const out: Record<string, string> = {}
  for (const [k, max] of Object.entries(LIMITS)) {
    const v = String(raw[k] ?? '').trim().slice(0, max)
    // One line each, so nothing typed here can add its own email headers.
    out[k] = k === 'scenario' ? v : v.replace(/[\r\n\t]+/g, ' ')
  }
  return out.id && out.name && /^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/.test(out.email) ? (out as Scenario) : null
}

/** True once Resend has accepted the email. */
export async function sendScenario(s: Scenario, from: string, to: string, key: string) {
  const who = s.name + (s.company && `, ${s.company}`)
  const text = [s.scenario || 'Please give me a call.', '', s.name, s.company, s.email, s.phone, '', 'Sent from the form on robanrud.com. Reply to this email to answer them.']
    .filter((line, i) => i < 2 || line || i === 6)
    .join('\n')
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${key}`,
        'Content-Type': 'application/json',
        // Pressing Send again after a slow reply can't email Rob twice.
        'Idempotency-Key': `scenario-${s.id}`,
      },
      body: JSON.stringify({
        from: `"${s.name.replace(/["\\<>]/g, '')} (robanrud.com)" <${from}>`,
        to: [to],
        reply_to: s.email,
        subject: `Scenario from ${who}`,
        text,
      }),
    })
    if (!res.ok) console.error('Resend refused a scenario email:', res.status)
    return res.ok
  } catch {
    console.error('Could not reach Resend')
    return false
  }
}
