/* Super G verification: the emblem, the loading screen between steps, and the guide that walks a seller
   through Find My / Google removal and the factory reset, one drawn screen at a time.
   The emblem is a PLACEHOLDER. Swap super-g.svg for Gary's own file (or set WINK_SUPERG.emblem).
   Steps follow Apple 109511 and its Find My guide, Google 17299872 and 4596836, Samsung ANS10002868. */
(function(){
'use strict';
var CFG=Object.assign({emblem:'super-g.svg'},window.WINK_SUPERG||{});
var CSS='.sg-veil{position:absolute;inset:-6px;z-index:5;padding-top:40px;background:rgba(10,7,5,.96);border-radius:12px}.sg-veil[hidden]{display:none}.sg-veil div{position:sticky;top:28vh;display:flex;flex-direction:column;align-items:center;gap:12px}'+
'.sg-veil img{width:150px;filter:drop-shadow(0 0 26px rgba(255,179,107,.45));animation:sgp .9s ease-in-out infinite alternate}@keyframes sgp{from{transform:scale(.93)}to{transform:scale(1.05)}}.sg-veil p{margin:0;color:var(--cream);font-weight:700}'+
'.sg{display:flex;flex-direction:column;gap:12px;border:1px solid var(--amber);border-radius:14px;padding:14px}.sg-top{display:flex;gap:12px;align-items:center}.sg-top img{width:64px;flex:none}.sg-top b{display:block;font-family:var(--display);font-size:21px;line-height:1.1}.sg-top span{font-size:13.5px;color:#cbbfac}'+
'.sg-body{display:grid;grid-template-columns:212px minmax(0,1fr);gap:18px;align-items:start}#panel .sg-body,.sg.one .sg-body{grid-template-columns:minmax(0,1fr)}@media(max-width:600px){.sg-body{grid-template-columns:minmax(0,1fr)}.sg-body>.sg-ph{min-height:200px}}.sg h4{font-size:19px;line-height:1.25;margin:0 0 6px;outline:none}.sg p{margin:0 0 8px}'+
'.sg details{font-size:14.5px;color:#d5c9b6}.sg summary{cursor:pointer;min-height:32px;color:var(--amber)}.sg-acts{display:flex;flex-direction:column;gap:8px;align-items:stretch}.sg-acts .cta{align-self:stretch;text-align:center}'+
'.sg-ph{width:206px;margin:0 auto;border:7px solid #2b241f;border-radius:26px;background:#eeeef0;color:#1b1b1d;font:13px/1.3 system-ui,sans-serif;min-height:300px;padding:14px 9px;box-shadow:0 10px 30px #000;display:flex;flex-direction:column;gap:6px}.sg-ph .t{font-weight:700;font-size:16px;padding:0 4px 4px}'+
'.sg-ph .r{background:#fff;border-radius:9px;padding:9px;display:flex;justify-content:space-between;gap:6px;color:#55555a}.sg-ph .hit{outline:3px solid #d9660a;color:#111;font-weight:700}.sg-ph .red{color:#b3261e}.sg-ph .btn{background:#1f5fbf;color:#fff;justify-content:center;font-weight:700}.sg-ph .btn.hit{color:#fff}'+
'.sg-ph .sw{width:32px;height:18px;border-radius:9px;background:#aaa;flex:none;position:relative}.sg-ph .sw::after{content:"";position:absolute;top:2px;left:2px;width:14px;height:14px;border-radius:50%;background:#fff}.sg-ph .sw.on{background:#2f9e4f}.sg-ph .sw.on::after{left:16px}.sg-ph .big{margin:auto;text-align:center;font-size:25px;font-weight:700}.sg-ph .big small{display:block;font-size:13px;font-weight:400;margin-top:6px}'+
'.sg-two{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.sg-two button{background:none;border:1px solid var(--line);border-radius:12px;padding:10px 6px;color:var(--cream);font:700 14.5px/1.3 var(--body);cursor:pointer;display:flex;flex-direction:column;gap:9px;align-items:center}.sg-two button:hover{border-color:var(--amber)}.sg-two .sg-ph{width:100%;max-width:150px;min-height:170px;font-size:11.5px;border-width:5px;border-radius:20px}.sg-two .big{font-size:18px}.sg-two .big small{font-size:11.5px}'+
'.sg-ok{color:#a8dca9;font-weight:700}.sg-warn{color:#ffc2a3}@media(prefers-reduced-motion:reduce){.sg-veil img{animation:none}}';
function E(t,a,k){var e=document.createElement(t);for(var x in a||{}){if(x==='text')e.textContent=a[x];else if(x==='cls')e.className=a[x];else e.setAttribute(x,a[x])}(k||[]).forEach(function(c){if(c)e.appendChild(typeof c==='string'?document.createTextNode(c):c)});return e}
function css(){if(!document.getElementById('sg-css'))document.head.appendChild(E('style',{id:'sg-css',text:CSS}))}
function emblem(){return E('img',{src:CFG.emblem,alt:'Super G',width:160,height:120,style:'height:auto'})}
/* the loading screen. run() shows it for at least a moment, or until a promise settles */
function veil(host){css();host.style.position='relative';var p=E('p',{text:'Loading'}),v=E('div',{cls:'sg-veil',role:'status'},[E('div',{},[emblem(),p])]);v.hidden=true;host.appendChild(v);
 return{run:function(wait,text){p.textContent=text||'Loading';v.hidden=false;return Promise.all([wait,new Promise(function(r){setTimeout(r,650)})]).then(function(x){v.hidden=true;return x[0]},function(e){v.hidden=true;throw e})}}}

/* a drawn phone screen: title, then rows. '>' = the one to tap, '+' switch on, '-' switch off, '!' red, '#' blue button */
function phone(title,rows,say){return E('div',{cls:'sg-ph',role:'img','aria-label':say},[title?E('div',{cls:'t',text:title}):null].concat(rows.map(function(r){
  if(typeof r==='object')return E('div',{cls:'big'},[r.big,E('small',{text:r.small||''})]);
  var hit=r[0]==='>';if(hit)r=r.slice(1);var k=r[0],s='+-!#'.indexOf(k)>=0;if(s)r=r.slice(1);
  return E('div',{cls:'r'+(hit?' hit':'')+(s&&k==='!'?' red':'')+(s&&k==='#'?' btn':'')},[E('span',{text:r}),s&&(k==='+'||k==='-')?E('i',{cls:'sw'+(k==='+'?' on':'')}):s&&k==='#'?null:E('span',{text:'›'})])})))}

var WIFI='Turn the phone back on, pick a language and connect to Wi-Fi. ';
function stepsFor(kind){
 var i=kind==='iphone',g=kind==='galaxy';
 var acct=g?'Accounts and backup, then Manage accounts':'Passwords & accounts';
 return(i?[
  {part:'off',h:'Open Settings and tap your name',p:'Do this before you erase anything. Your name is at the very top.',s:['Settings',['>Your name','Wi-Fi','Bluetooth','General']]},
  {part:'off',h:'Tap Find My',p:'Scroll down a little if you do not see it.',s:['Apple Account',['iCloud','Media & Purchases','>Find My','Family']]},
  {part:'off',h:'Tap Find My iPhone, then turn the switch off',p:'It is the switch named Find My iPhone.',s:['Find My iPhone',['>+Find My iPhone','+Find My network','+Send Last Location']],
   help:['The switch will not turn off','Stolen Device Protection may be on. Go to Settings, Face ID & Passcode, Stolen Device Protection, and turn it off first. Away from home or work, the iPhone can make you wait an hour.']},
  {part:'off',h:'Enter your Apple Account password and tap Turn Off',p:'Type it on the iPhone only. WiNK never asks for your password.',s:['Apple Account password',['••••••••','>#Turn Off']]},
  {part:'off',gate:'findmy'}
 ]:[
  {part:'off',h:'Open Settings and find your accounts',p:'Do this before you erase anything. Tap '+acct+'.',s:['Settings',g?['Connections','Display','>Accounts and backup','General management']:['Network & internet','Apps','>Passwords & accounts','System']]},
  {part:'off',h:'Tap your Google account, then Remove account',p:'If the phone has more than one Google account, remove every one.',s:['Google account',['Account sync','>!Remove account']],help:['I do not see Remove account','Tap the account first. On some phones it is behind the three dots at the top. Menu names change a little from phone to phone.']}
 ].concat(g?[{part:'off',h:'Remove the Samsung account too',p:'Same screen. Tap the Samsung account, Remove account, then Sign out, and enter your Samsung password on the phone.',s:['Samsung account',['Profile info','>!Remove account']],help:['There is no Samsung account','Then this step is already done.']}]:[],[{part:'off',gate:'accounts'}])).concat([
  {part:'erase',h:'Back up, then open the reset menu',p:i?'Save anything you want to keep first. Then go to Settings, General, Transfer or Reset iPhone.':g?'Save anything you want to keep first. Then go to Settings, General management, Reset.':'Save anything you want to keep first. Then go to Settings, System, Reset options.',s:i?['General',['Keyboard','VPN & Device Management','>Transfer or Reset iPhone']]:g?['General management',['Language','Date and time','>Reset']]:['System',['Languages','Date & time','>Reset options']],later:true},
  {part:'erase',h:i?'Tap Erase All Content and Settings':g?'Tap Factory data reset, then Reset':'Tap Erase all data (factory reset)',p:i?'Enter the passcode if it asks, then tap Erase iPhone.':'Enter your PIN if it asks and confirm. It can take a while.',s:i?['Transfer or Reset iPhone',['Reset','>!Erase All Content and Settings']]:g?['Reset',['Reset network settings','>!Factory data reset']]:['Reset options',['Reset app preferences','>!Erase all data (factory reset)']],later:true},
  {part:'erase',gate:'release',later:true}])}

/* o: kind, from ('erase' to start at the reset), check (live Find My lookup or null), veil, change(state) */
function guide(o){css();
 var i=o.kind==='iphone',all=stepsFor(o.kind),list=o.from==='erase'?all.filter(function(s){return s.part==='erase'}):all,n=0,state={},box=E('div',{cls:'sg'});
 function set(k,v){state[k]=v;if(o.change)o.change(state)}
 function go(to,quiet){n=to;draw(quiet)}
 function btn(t,f,ghost){var b=E('button',{type:'button',cls:'cta'+(ghost?' ghost':''),text:t});b.onclick=f;return b}
 function two(a,b){return E('div',{cls:'sg-two'},[a,b].map(function(x){var e=E('button',{type:'button','data-pick':x[0]},[x[1],E('span',{text:x[2]})]);e.onclick=x[3];return e}))}
 function pass(k,v){set(k,v);if(n+1<list.length){(o.veil?o.veil.run(null,'Step confirmed'):Promise.resolve()).then(function(){go(n+1)})}else{state.done=true;if(o.change)o.change(state);draw()}}
 function gateFindMy(kids){
  kids.push(E('h4',{tabindex:'-1',text:'Check: is Find My iPhone off?'}));
  if(o.check){var msg=E('p',{role:'alert'}),b=btn('Check it now',function(){b.disabled=true;msg.textContent='';o.veil.run(o.check(),'Checking Find My iPhone').then(function(r){b.disabled=false;
    if(r==='off')return pass('findmy','verified');
    if(r==='on'){msg.className='sg-warn';msg.textContent='Find My iPhone still shows as on. Go back, turn it off, wait a minute and check again.';return}
    fall.hidden=false;msg.textContent='The check could not get an answer. Look at the phone and choose below. Gary checks it again before paying.'})});
   var fall=self();fall.hidden=true;kids.push(E('p',{text:'Super G looks up the IMEI you entered and will not move on until Find My iPhone is off.'}),b,msg,fall)}
  else kids.push(E('p',{text:'Go back one screen on the iPhone and look at Find My iPhone. Which one do you see?'}),self())}
 function self(){return two(['ok',phone('Find My',['Find My iPhone  Off'],'Find My iPhone, Off'),'It says Off',function(){pass('findmy','seller says off')}],
   ['no',phone('Find My',['Find My iPhone  On'],'Find My iPhone, On'),'It still says On',function(){set('findmy','');go(2)}])}
 function gateAccounts(kids){kids.push(E('h4',{tabindex:'-1',text:'Check: is every account gone?'}),E('p',{text:'Open the accounts screen again. Which one do you see?'}),
   two(['ok',phone('Accounts',['>Add account'],'Accounts screen with only Add account'),'No Google'+(o.kind==='galaxy'?' or Samsung':'')+' account',function(){pass('accounts','seller says removed')}],
   ['no',phone('Accounts',['Google','Add account'],'Accounts screen still listing Google'),'One is still there',function(){set('accounts','');go(1)}]))}
 function gateRelease(kids){var fix=E('div',{role:'alert'});
  kids.push(E('h4',{tabindex:'-1',text:i?'Check: did the iPhone fully let go?':'Check: did Google fully let go?'}),
   E('p',{text:WIFI+(i?'Go on until it is ready to set up as a new iPhone. Which one do you see?':'Go on until it talks about a Google account. Which one do you see?')}),
   two(['ok',i?phone('',[{big:'Hello',small:'It sets up like new'}],'Hello screen'):phone('Sign in',['Email or phone','>Skip'],'Sign in screen with a Skip choice'),i?'Hello, and setup keeps going':'I can skip signing in',function(){pass('release','seller says released')}],
   ['no',i?phone('',[{big:'iPhone Locked to Owner',small:'It wants an old password'}],'iPhone Locked to Owner screen'):phone('Verify your account',['This phone was reset. Sign in with an account that was on it.'],'Verify your account screen'),i?'Locked to Owner':'It wants the old account or old PIN',function(){set('release','');fix.textContent='';
     fix.appendChild(E('p',{cls:'sg-warn',text:i?'It is still locked, so it cannot be traded in yet. Enter the Apple Account password that was on it, or sign in at iCloud.com/find on another device and remove this iPhone from your account. Then restart it and look again.':'It is still locked, so it cannot be traded in yet. Sign in with the old Google account and finish setup. Then remove the account in Settings and reset the phone again.'}))}]),fix,
   E('p',{cls:'note',text:i?'Once setup keeps going with no old password, stop there and turn the iPhone off. Do not sign in again.':'Once you see Skip, stop there and turn the phone off. Do not sign in again.'}))}
 function draw(quiet){box.textContent='';var s=list[n],kids=[];
  box.appendChild(E('div',{cls:'sg-top'},[emblem(),E('div',{},[E('b',{text:state.done?'All steps confirmed':s.part==='off'?(i?'Turn off Find My iPhone':'Remove your accounts'):'Factory reset'}),E('span',{text:state.done?'Super G verification':'Super G verification, step '+(n+1)+' of '+list.length})])]));
  if(state.done){box.appendChild(E('p',{cls:'sg-ok',role:'status',text:state.release==='later'?'Part 1 is done. The factory reset comes last, right before you hand the phone over.':'The phone is ready. Gary checks it again in hand before paying.'}));box.appendChild(btn('Go through it again',function(){state.done=false;go(0)},true));if(!quiet)box.scrollIntoView({block:'nearest'});return}
  if(s.gate){box.classList.add('one');({findmy:gateFindMy,accounts:gateAccounts,release:gateRelease})[s.gate](kids)}
  else{box.classList.remove('one');kids=[E('h4',{tabindex:'-1',text:s.h}),E('p',{text:s.p}),s.help?E('details',{},[E('summary',{text:s.help[0]}),E('p',{text:s.help[1]})]):null,btn('Done, next step',function(){go(n+1)})]}
  if(s.later&&!s.gate&&o.from!=='erase')kids.push(btn('I am using this phone now. I will reset it last',function(){set('release','later');state.done=true;if(o.change)o.change(state);draw()},true));
  if(n)kids.push(btn('Back one step',function(){go(n-1)},true));
  box.appendChild(E('div',{cls:'sg-body'},[s.gate?null:phone(s.s[0],s.s[1],'Drawing of the '+s.s[0]+' screen. '+s.h),E('div',{cls:'sg-acts'},kids)]));
  if(!s.gate)box.appendChild(E('p',{cls:'note',text:'These are drawings. Your screen may look a little different.'}));
  if(!quiet){var h=box.querySelector('h4');if(h)h.focus({preventScroll:true});box.scrollIntoView({block:'nearest',behavior:'smooth'})}}
 draw(true);box.state=state;return box}
window.WinkSuperG={guide:guide,veil:veil,emblem:emblem,cfg:CFG};
})();
