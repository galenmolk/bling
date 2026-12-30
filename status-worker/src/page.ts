import { client } from './client'
import type { Status, Visitor } from './index'

type View =
  | { view: 'setup' }
  | { view: 'login'; error?: string }
  | { view: 'numbers'; table: string }
  | { view: 'controls'; status: Status; /** When the status stops being true by itself. 0 = it doesn't. */ end: number; room?: string; visitor?: Visitor; alertKey: string }

const safe = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)

const button = (to: string, label: string, kind = '') =>
  `<button name="to" value="${to}" class="${kind}">${label}</button>`

function body(v: View) {
  if (v.view === 'setup')
    return `<h1>Almost ready</h1><p>Add a secret named STATUS_PASSCODE, at least 12 characters long, in this Worker’s settings in Cloudflare. Then reload this page.</p>`

  if (v.view === 'login')
    return `<h1>Rob’s live status</h1>
${v.error ? '' : '<p>You’re signed out on this device. Sign in to see and change your status.</p>'}
<form method="post" action="/login">
  <label for="p">Passcode</label>
  <input id="p" name="passcode" type="password" autocomplete="current-password" required autofocus>
  ${v.error ? `<p role="alert" class="error">${v.error}</p>` : ''}
  <button class="live">Sign in</button>
</form>`

  if (v.view === 'numbers')
    return `<p class="room"><a href="/">Back to your status</a></p>
<h1>Your website’s numbers</h1>
${v.table}
<p class="small">Counts clicks, not people: one person visiting twice is two visits, and a tap on your number doesn’t prove they called. “Got in touch” adds up calls, video, scenarios and email. Monthly totals are kept for good. Names and personal details never are.</p>`

  const { state, until } = v.status
  const time = until ? `<time data-t="${until}"></time>` : ''
  const live = state === 'live'
  const now = {
    live: `You’re live until ${time}.`,
    back: `Your site says you’ll be back around ${time}.`,
    off: 'Your site says you’re not on video right now.',
  }[state]
  return `<h1>Rob’s live status</h1>
<p class="now ${state}" role="status" tabindex="-1">${now}</p>
${v.room?.startsWith('https://') ? `<p class="room"><a href="${v.room.replace(/["&<>]/g, '')}" target="_blank" rel="noopener">Open my video room</a></p>` : ''}
<div id="now-forms">
${v.visitor ? `<p class="visitor"><strong>${safe(v.visitor.who)}</strong> asked for you on video at <time data-t="${v.visitor.at}"></time>.</p>` : ''}
<form method="post" action="/set">
  ${live ? button('more', 'Add 1 hour') : button('live', 'I’m live', 'live')}
</form>
<form method="post" action="/set">
  <fieldset><legend>${live ? 'Stepping away? Back in' : 'Back in'}</legend>
    ${button('15', '15 min')}${button('30', '30 min')}${button('60', '1 hour')}
  </fieldset>
</form>
</div>
<form method="post" action="/set" id="at-form">
  <label for="t">Back at a set time</label>
  <div class="row"><input id="t" type="time" required><input type="hidden" name="at">${button('at', 'Set')}</div>
</form>
<form method="post" action="/set">${button('off', 'Not in')}</form>
<div id="alerts" class="extra" data-key="${v.alertKey}" hidden>
  <p></p>
  <button type="button" data-do="on">Turn on alerts</button>
  <button type="button" data-do="test">Send a test alert</button>
  <button type="button" data-do="off" class="plain">Turn off alerts on this device</button>
</div>
<p class="room"><a href="/numbers">See your website’s numbers</a></p>
<div id="install" class="extra" hidden>
  <p>Open this page from its own icon on this phone or computer.</p>
  <button type="button">Install as an app</button>
</div>
<form method="post" action="/logout"><button class="plain">Sign out on this device</button></form>`
}

export const page = (v: View) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#0c3a2b">
<meta name="apple-mobile-web-app-title" content="Live Status">
<link rel="manifest" href="/manifest.webmanifest">
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" href="/icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<title>Rob’s live status</title>
<style>
*{box-sizing:border-box}
body{margin:0;font:400 1.125rem/1.5 system-ui,sans-serif;color:#17231e;background:#fff}
main{max-width:26rem;margin:auto;padding:max(1.5rem,env(safe-area-inset-top)) max(1.25rem,env(safe-area-inset-right)) calc(3rem + env(safe-area-inset-bottom)) max(1.25rem,env(safe-area-inset-left))}
[hidden]{display:none!important}
h1{font-size:1.5rem;margin:0 0 1rem;color:#14503c}
form{display:grid;gap:.9rem;margin-top:1.25rem}
label,legend{font-weight:600}
input{font:inherit;width:100%;min-height:3.25rem;padding:.5rem .75rem;border:1px solid #66756d;border-radius:4px}
button{font:600 1.25rem/1.2 system-ui,sans-serif;min-height:4rem;width:100%;padding:.5rem;border:2px solid #14503c;border-radius:4px;background:#fff;color:#14503c;cursor:pointer}
button.live{background:#14503c;color:#fff;min-height:5.5rem}
button.plain{border:0;font-size:1rem;font-weight:400;min-height:3rem;text-decoration:underline}
button:active{opacity:.75}
:focus-visible{outline:3px solid #17231e;outline-offset:2px}
fieldset{border:0;padding:0;margin:0;display:grid;grid-template-columns:repeat(3,1fr);gap:.6rem}
legend{margin-bottom:.4rem;padding:0}
.row{display:grid;grid-template-columns:2fr 1fr;gap:.6rem}
.row input{min-height:4rem;min-width:0;font-size:1.25rem}
.row button{font-size:1.0625rem}
fieldset button{font-size:1.0625rem}
.now{align-content:center;min-height:5.75rem;margin:0;padding:1rem;border-radius:4px;font-size:1.25rem;font-weight:600;background:#e6efe6}
.now.live{background:#ffe94a}
.now.unknown{background:#fff;box-shadow:inset 0 0 0 2px #66756d}
[aria-busy] button{opacity:.55}
#note{margin:1rem max(1.25rem,50% - 11.75rem) 0;padding:.75rem 1rem;border-left:4px solid #a11;font-weight:600}
.extra{margin:2rem 0 1.25rem;padding-top:1.25rem;border-top:1px solid #c5cfc8}
.extra p{margin:0 0 .75rem;font-size:1rem}
.extra button{min-height:3rem;font-size:1rem;border-width:1px}
.extra button.plain{border:0}
.visitor{margin:1rem 0 0;padding:.75rem 1rem;border-left:4px solid #14503c;overflow-wrap:anywhere}
.room{margin:.5rem 0 0}
.room a{display:inline-block;padding:.6rem 0;font-weight:600;color:#14503c}
table{width:100%;margin:1.5rem 0 0;border-collapse:collapse;font-size:1rem}
th,td{padding:.6rem 0 .6rem .5rem;border-top:1px solid #c5cfc8;text-align:right;vertical-align:top;font-variant-numeric:tabular-nums}
th:first-child{padding-left:0;text-align:left;font-weight:400}
thead th{border-top:0;font-size:.875rem;line-height:1.3;font-weight:600!important;vertical-align:bottom}
tbody tr:first-child td,tbody tr:first-child th{border-top:2px solid #14503c}
.small{margin-top:1.5rem;font-size:1rem;color:#4a5a52}
.error{margin:0;font-weight:600;color:#a11}
/* Installing can move this very page into the app's window, so this can't be checked once on load. */
@media not (display-mode:browser){#install{display:none}}
/* A small window on a laptop */
@media (min-width:480px) and (max-height:760px){
main{padding-top:1rem;padding-bottom:1.5rem}
h1{margin-bottom:.6rem}
form{margin-top:.8rem;gap:.5rem}
.now{min-height:4.75rem;padding:.5rem 1rem}
.room{margin-top:0}
button,.row input{min-height:3rem}
button.live{min-height:4rem}
.extra{margin-top:1.25rem;padding-top:1rem}
}
</style></head><body><p id="note" role="alert" hidden></p>
<main data-view="${v.view}" data-end="${v.view === 'controls' ? v.end : 0}">${body(v)}</main>
<script>${client}</script></body></html>`
