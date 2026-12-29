import { useEffect, useState } from 'react'
import { copy } from './mail'
import { site } from './site'

/** Opens the visitor's email app and also copies the address, for people who have no email app set up. */
export function EmailLink({ className }: { className?: string }) {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const t = setTimeout(() => setCopied(false), 4000)
    return () => clearTimeout(t)
  }, [copied])

  return (
    <span className="email">
      <a className={className} href={`mailto:${site.email}`} onClick={async () => setCopied(await copy(site.email))}>
        {site.email}
      </a>
      <span className="email-copied" role="status">{copied && 'Address copied'}</span>
    </span>
  )
}
