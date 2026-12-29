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

/**
 * 204 once Cloudflare has accepted the email.
 * 503 when sending isn't set up yet, so the site opens the visitor's own email app. 502 for anything else.
 */
export async function sendScenario(s: Scenario, from: string, to: string, mail: SendEmail) {
  const who = s.name + (s.company && `, ${s.company}`)
  const contact = [s.name, s.company, s.email, s.phone].filter(Boolean)
  try {
    await mail.send({
      from: { email: from, name: `${s.name.replace(/["\\<>]/g, '')} (robanrud.com)` },
      to,
      replyTo: s.email,
      subject: `Scenario from ${who}`,
      text: [s.scenario || 'Please give me a call.', '', ...contact, '', 'Sent from the form on robanrud.com. Reply to this email to answer them.'].join('\n'),
    })
    return 204
  } catch (e) {
    const code = String((e as { code?: string }).code ?? '')
    console.error('Scenario email not sent:', code, e instanceof Error ? e.message : '')
    return /^E_(SENDER|RECIPIENT|EMAIL_SENDING)_/.test(code) ? 503 : 502
  }
}
