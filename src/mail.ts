import { site } from './site'

export type Message = { subject: string; body: string }

const q = (o: Record<string, string>) =>
  Object.entries(o).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&')

/** Opens the visitor's email app. Does nothing at all on a computer without one, so always pair it with a fallback. */
export const mailto = ({ subject, body }: Message) => `mailto:${site.email}?${q({ subject, body })}`

export const gmail = ({ subject, body }: Message) =>
  `https://mail.google.com/mail/?${q({ view: 'cm', fs: '1', to: site.email, su: subject, body })}`

export const outlook = ({ subject, body }: Message) =>
  `https://outlook.office.com/mail/deeplink/compose?${q({ to: site.email, subject, body })}`

export async function copy(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}
