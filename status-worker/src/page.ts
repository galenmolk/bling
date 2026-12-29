import type { Status } from './index'

type View =
  | { view: 'setup' }
  | { view: 'login'; error?: string }
  | { view: 'controls'; status: Status; room?: string }

const button = (to: string, label: string, kind = '') =>
  `<button name="to" value="${to}" class="${kind}">${label}</button>`

function body(v: View) {
  if (v.view === 'setup')
    return `<h1>Almost ready</h1><p>Add a secret named STATUS_PASSCODE, at least 12 characters long, in this Worker’s settings in Cloudflare. Then reload this page.</p>`

  if (v.view === 'login')
    return `<h1>Rob’s live status</h1>
<form method="post" action="/login">
  <label for="p">Passcode</label>
  <input id="p" name="passcode" type="password" autocomplete="current-password" required autofocus>
  ${v.error ? `<p role="alert" class="error">${v.error}</p>` : ''}
  <button class="live">Sign in</button>
</form>`

  const { state, until } = v.status
  const time = until ? `<time data-t="${until}"></time>` : ''
  const live = state === 'live'
  const now = {
    live: `You’re live until ${time}.`,
    back: `Your site says you’ll be back around ${time}.`,
    off: 'Your site says you’re not on video right now.',
  }[state]
  return `<h1>Rob’s live status</h1>
<p class="now ${state}" role="status">${now}</p>
${v.room?.startsWith('https://') ? `<p class="room"><a href="${v.room.replace(/["&<>]/g, '')}" target="_blank" rel="noopener">Open my video room</a></p>` : ''}
<form method="post" action="/set">
  ${live ? button('more', 'Add 1 hour') : button('live', 'I’m live', 'live')}
</form>
<form method="post" action="/set">
  <fieldset><legend>${live ? 'Stepping away? Back in' : 'Back in'}</legend>
    ${button('15', '15 min')}${button('30', '30 min')}${button('60', '1 hour')}
  </fieldset>
</form>
<form method="post" action="/set" id="at-form">
  <label for="t">Back at a set time</label>
  <div class="row"><input id="t" type="time" required><input type="hidden" name="at">${button('at', 'Set')}</div>
</form>
<form method="post" action="/set">${button('off', 'Not in')}</form>
<form method="post" action="/logout"><button class="plain">Sign out on this device</button></form>
<script>
var day=function(d){var n=new Date();return d.toDateString()===n.toDateString()?'':' tomorrow'};
document.querySelectorAll('time').forEach(function(t){var d=new Date(+t.dataset.t);t.textContent=d.toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})+day(d)});
var f=document.getElementById('at-form'),t=document.getElementById('t');
f.addEventListener('submit',function(){
  var p=t.value.split(':'),d=new Date();d.setHours(+p[0],+p[1],0,0);
  if(d<=new Date())d.setDate(d.getDate()+1);
  f.elements.at.value=d.getTime();
});
document.addEventListener('visibilitychange',function(){if(!document.hidden)location.reload()});
${until ? `setTimeout(function(){location.reload()},Math.max(${until}-Date.now(),0)+${state === 'back' ? 601000 : 1000});` : ''}
</script>`
}

export const page = (v: View) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#0c3a2b">
<meta name="apple-mobile-web-app-title" content="Rob status">
<title>Rob’s live status</title>
<style>
*{box-sizing:border-box}
body{margin:0;font:400 1.125rem/1.5 system-ui,sans-serif;color:#17231e;background:#fff}
main{max-width:26rem;margin:auto;padding:1.5rem 1.25rem 3rem}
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
.now{margin:0;padding:1rem;border-radius:4px;font-size:1.25rem;font-weight:600;background:#e6efe6}
.now.live{background:#ffe94a}
.room{margin:.5rem 0 0}
.room a{display:inline-block;padding:.6rem 0;font-weight:600;color:#14503c}
.error{margin:0;font-weight:600;color:#a11}
</style></head><body><main>${body(v)}</main></body></html>`
