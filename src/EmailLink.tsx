import { useEffect, useState } from 'react'
import { copy } from './mail'
import { site } from './site'

/** Opens the visitor's email app and also copies the address, for people who have no email app set up. */
export function EmailLink({ className }: { className?: string }) {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const t = setTimeout(() => setCopied(false), 2500)
    return () => clearTimeout(t)
  }, [copied])

  return (
    <>
      <a
        className={className}
        href={`mailto:${site.email}`}
        aria-label={site.email}
        onClick={async () => setCopied(await copy(site.email))}
      >
        {/* Both are always laid out, so the swap never moves anything around it. */}
        <span className="swap email-swap">
          <span hidden={copied}>{site.email}</span>
          <span hidden={!copied}>Address copied</span>
        </span>
      </a>
      <span className="sr" role="status">{copied && 'Address copied'}</span>
    </>
  )
}
