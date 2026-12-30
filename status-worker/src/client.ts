/**
 * Runs on Rob's page. The forms work without it; this keeps an app that stays open for hours honest.
 * It re-reads `/` from the server and only ever shows what came back:
 *   - when the page comes to the front, every minute while it's in view, and when the shown time runs out
 *   - after each tap, from the server's own reply
 * While it doesn't know, it says so instead of leaving the last answer up.
 */
export const client = `
var $=function(s){return document.querySelector(s)},main=$('main'),note=$('#note'),
  seq=0,busy=false,ok=Date.now(),tried=ok,lost=false,prompt=null;

function times(root){
  root.querySelectorAll('time').forEach(function(t){
    var d=new Date(+t.dataset.t),today=d.toDateString()===new Date().toDateString();
    t.textContent=d.toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})+(today?'':' tomorrow');
  });
}
function put(el,html){
  if(el.sent===html)return;
  el.sent=html;el.innerHTML=html;times(el);
}
/** Remembers what the server sent, before the times are filled in, so unchanged parts are left alone. */
function start(){
  [$('.now'),$('#now-forms')].forEach(function(el){if(el)el.sent=el.innerHTML});
  times(document);
}
function unknown(text){
  var n=$('.now');if(!n)return;
  n.className='now unknown';put(n,text);
}
function say(text){note.textContent=text;note.hidden=!text}

/** Shows a page the server sent. Only the parts that changed, so a half-typed time survives. */
function show(next){
  ok=Date.now();lost=false;
  if(next.dataset.view!==main.dataset.view){
    if(next.dataset.view==='login')prompt=null;
    main.replaceWith(next);main=next;start();alerts();
    var p=$('#p');if(p)p.focus();
  }else if(next.dataset.view==='controls'){
    var n=$('.now'),from=next.querySelector('.now'),a=$('#now-forms'),had=a.contains(document.activeElement);
    n.className=from.className;put(n,from.innerHTML);
    put(a,next.querySelector('#now-forms').innerHTML);
    if(had&&!a.contains(document.activeElement))n.focus();
    main.dataset.end=next.dataset.end;
  }
  offer();
}
function load(path,body){
  tried=Date.now();
  return fetch(path,{method:body?'POST':'GET',body:body,cache:'no-store',signal:AbortSignal.timeout(8000)}).then(function(r){
    return r.text().then(function(t){
      var next=new DOMParser().parseFromString(t,'text/html').querySelector('main[data-view]');
      if(!next)throw new Error('Not our page');
      return document.adoptNode(next);
    });
  });
}
function check(again){
  if(busy||document.hidden||main.dataset.view!=='controls')return;
  var mine=++seq;
  load('/').then(function(next){
    if(mine!==seq)return;
    if(next.dataset.view==='login')say('');
    show(next);
  }).catch(function(){
    if(mine!==seq)return;
    // The phone's connection is often a second behind the app when it wakes.
    if(!again&&navigator.onLine){unknown('Checking your status…');setTimeout(function(){if(mine===seq)check(true)},1500);return}
    lost=true;
    unknown(navigator.onLine?'Can’t reach your status right now. Still trying.':'No internet. Your status can’t be shown or changed right now.');
  });
}

document.addEventListener('submit',function(e){
  var f=e.target,path=new URL(f.action).pathname;
  if(path==='/login'){
    if(!navigator.onLine){e.preventDefault();say('No internet. Connect, then sign in.')}
    return;
  }
  e.preventDefault();
  if(busy)return;
  if(!navigator.onLine){say('You’re offline, so nothing was changed.');check(true);return}
  if(f.id==='at-form'){
    var p=$('#t').value.split(':'),d=new Date();d.setHours(+p[0],+p[1],0,0);
    if(d<=new Date())d.setDate(d.getDate()+1);
    f.elements.at.value=d.getTime();
  }
  if(path==='/logout'&&device){alertsDo('off').then(function(){f.requestSubmit()});return}
  var body=new URLSearchParams(new FormData(f));
  if(e.submitter&&e.submitter.name)body.set(e.submitter.name,e.submitter.value);
  busy=true;seq++;main.setAttribute('aria-busy','true');say('');
  if(path==='/set'){unknown('Saving…');scrollTo(0,0)}
  load(path,body).then(function(next){
    busy=false;main.removeAttribute('aria-busy');
    if(path==='/set'&&next.dataset.view==='login')say('Nothing was changed, because you’re signed out. Sign in, then try again.');
    show(next);
    if(document.hidden)unknown('Checking your status…');
  }).catch(function(){
    busy=false;main.removeAttribute('aria-busy');
    say(path==='/set'?'Your last tap may not have gone through. Check your status here, and tap again if you need to.':'That didn’t go through. Try again.');
    unknown('Checking your status…');
    check();
  });
});

document.addEventListener('visibilitychange',function(){
  // Cleared on the way out, so an old status is never the first thing he sees on the way back.
  if(document.hidden){if(!busy){seq++;unknown('Checking your status…')}}
  else check();
});
addEventListener('pageshow',function(e){if(e.persisted){unknown('Checking your status…');check()}});
addEventListener('focus',function(){if(Date.now()-tried>5000)check()});
addEventListener('online',function(){check()});
addEventListener('offline',function(){check(true)});
setInterval(function(){
  var now=Date.now(),end=+main.dataset.end;
  // Timers stop while a laptop sleeps, so an old answer can still be up when it wakes.
  if(now-ok>90000&&!lost&&!busy)unknown('Checking your status…');
  if(now-tried>(lost?5000:60000)||(end&&now>end+1000&&ok<end+1000&&now-tried>5000))check(lost);
},1000);

/** The install button: only when the browser offers it. The page's CSS hides it inside the app itself. */
function offer(){
  var box=$('#install');
  if(box)box.hidden=!prompt;
}
addEventListener('beforeinstallprompt',function(e){e.preventDefault();prompt=e;offer()});
addEventListener('appinstalled',function(){prompt=null;offer()});
document.addEventListener('click',function(e){
  if(!prompt||!e.target.closest('#install button'))return;
  var p=prompt;prompt=null;p.prompt();p.userChoice.then(offer);
});

/**
 * Alerts for this device. The browser keeps the sign-up; the server is told again each time the app opens,
 * so the two can't drift apart.
 */
var device=null;
function alertsShow(text,shown){
  var box=$('#alerts');if(!box)return;
  box.hidden=false;box.querySelector('p').textContent=text;
  box.querySelectorAll('button').forEach(function(b){b.hidden=shown.indexOf(b.dataset.do)<0;b.disabled=false});
}
function tell(what){
  return fetch('/alerts',{method:'POST',body:JSON.stringify({do:what,device:device}),signal:AbortSignal.timeout(12000)}).then(function(r){if(!r.ok)throw new Error(r.status)});
}
var ON='Alerts are on. This device will alert you when someone is waiting on video.';
function alertsNow(){
  if(Notification.permission==='denied')alertsShow('Alerts are blocked on this device. Allow notifications for Live Status in the device’s settings, then open this app again.',[]);
  else if(device)alertsShow(ON,['test','off']);
  else alertsShow('Get an alert on this phone or computer when someone is waiting for you on video.',['on']);
}
function alerts(){
  if(!$('#alerts')||!('PushManager' in window)||!('serviceWorker' in navigator)||!('Notification' in window))return;
  navigator.serviceWorker.getRegistration('/').then(function(r){return r&&Notification.permission==='granted'?r.pushManager.getSubscription():null}).then(function(d){
    device=d;alertsNow();
    if(d)return tell('on');
  }).catch(function(){});
}
function alertsDo(what){
  if(what==='on')return Notification.requestPermission().then(function(p){
    if(p!=='granted')throw new Error('Not allowed');
    return navigator.serviceWorker.register('/sw.js');
  }).then(function(){return navigator.serviceWorker.ready}).then(function(r){
    return r.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:$('#alerts').dataset.key});
  }).then(function(d){device=d;return tell('on')}).then(alertsNow).catch(function(){
    // On at the browser but not at the server would look on and never ring.
    if(device)device.unsubscribe();device=null;alertsNow();
    if(Notification.permission!=='denied')$('#alerts p').textContent='Alerts didn’t turn on. Check your internet and try again.';
  });
  if(what==='test')return tell('test').then(function(){alertsShow('Test sent. It should appear in a few seconds. If it doesn’t, check that notifications are allowed and Do Not Disturb is off.',['test','off'])})
    .catch(function(){alertsShow('The test didn’t go through. Try again, or turn alerts off and on.',['test','off'])});
  var gone=device;
  return tell('off').catch(function(){}).then(function(){device=null;return gone.unsubscribe()}).catch(function(){}).then(alertsNow);
}
document.addEventListener('click',function(e){
  var b=e.target.closest('#alerts button');if(!b||b.disabled)return;
  b.disabled=true;alertsDo(b.dataset.do);
});

// A wrong passcode answers at /login, which can't be reopened. Keep the address on the real page.
if(location.pathname==='/login')history.replaceState(null,'','/');
start();
alerts();
`
