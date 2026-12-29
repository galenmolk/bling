import type { ComponentProps } from 'react'

/** Any link that leaves the site. Opens a new tab so visitors keep Rob's page open. */
export function ExternalLink({ children, ...props }: ComponentProps<'a'>) {
  return (
    <a {...props} target="_blank" rel="noopener">
      {children}
      <span className="sr"> (opens in a new tab)</span>
    </a>
  )
}
