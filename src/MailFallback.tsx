import { useState } from 'react'
import { ExternalLink } from './ExternalLink'
import { copy, gmail, outlook, type Message } from './mail'
import { site } from './site'

/** Shown after an email button is pressed: other ways to send the same message if no email app opened. */
export function MailFallback({ message, intro = 'If your email didn’t open, use one of these:' }: { message: Message; intro?: string }) {
  const [copied, setCopied] = useState<boolean | null>(null)

  return (
    <div className="fallback">
      <p>{intro}</p>
      <div className="fallback-ways">
        <ExternalLink href={gmail(message)}>Gmail</ExternalLink>
        <ExternalLink href={outlook(message)}>Outlook</ExternalLink>
        <button type="button" onClick={async () => setCopied(await copy(`To: ${site.email}\n\n${message.body}`))}>
          Copy message
        </button>
      </div>
      <p role="status">
        {copied === true && `Copied. Paste it into an email to ${site.email}.`}
        {copied === false && `Couldn’t copy it here. Write to ${site.email} or call ${site.phone.display}.`}
      </p>
    </div>
  )
}
