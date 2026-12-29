import { site } from './site'

const url = site.liveCall.statusUrl.replace(/\/status$/, '/count')

/**
 * Tells Rob's own status Worker that something happened, so his private page can show daily totals.
 * No cookies, and nothing about who the visitor is. Names must match status-worker/src/numbers.ts.
 */
function count(what: string) {
  try {
    if (localStorage.getItem('dontcount')) return
  } catch {
    // Storage is blocked. Count as usual.
  }
  navigator.sendBeacon?.(url, what)
}

function source() {
  const from = new URLSearchParams(location.search).get('from')
  if (from === 'daily' || from === 'signature' || from === 'linkedin') return from
  let host = ''
  try {
    host = new URL(document.referrer).hostname
  } catch {
    return 'direct'
  }
  if (/(^|\.)(linkedin\.com|lnkd\.in)$/.test(host)) return 'linkedin'
  if (/(^|\.)(google|bing|duckduckgo|yahoo|ecosia|brave)\./.test(host)) return 'search'
  if (/(^|\.)mcfunding\.com$/.test(host)) return 'mega'
  return host === location.hostname ? 'direct' : 'other'
}

export function startCounting() {
  // Open the site once with ?count=off to leave this browser out of the totals, or ?count=on to undo that.
  const own = new URLSearchParams(location.search).get('count')
  try {
    if (own === 'off') localStorage.setItem('dontcount', '1')
    if (own === 'on') localStorage.removeItem('dontcount')
  } catch {
    // Storage is blocked. Nothing to remember.
  }

  count(`visit from:${source()}`)

  const links: [string, string][] = [
    ['tel:', 'call'],
    ['mailto:', 'email'],
    [site.liveCall.url, 'video'],
    [site.employer.approvalUrl, 'broker'],
    [site.employer.correspondentUrl, 'correspondent'],
  ]
  document.addEventListener('click', (e) => {
    const href = (e.target as Element).closest?.('a')?.getAttribute('href')
    const link = href && links.find(([start]) => start && href.startsWith(start))
    if (link) count(link[1])
  })
  document.addEventListener('submit', (e) => {
    const form = e.target as Element
    if (form.matches('.signup')) count('signup')
    if (form.matches('.form')) count('scenario')
  })
}
