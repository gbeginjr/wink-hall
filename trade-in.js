/* WiNK phone trade-in: the quote flow, shared by the Hall room and the stand-alone page (phones.html).
   WinkTrade.mount(element) draws it. No price is written in this file. Prices come from Gary's buyback
   sheet through the forms script (?what=prices). With no approved price, the customer asks for an offer. */
(function(){
'use strict';
var CFG=Object.assign({
 endpoint:'https://script.google.com/macros/s/AKfycby4K1PgLNWB60a8Tx--uJdw9LyA12T15_HunDr-9YpNww-XiLtEfh36jNeeQ5Rytrem/exec',
 email:'winkindustries207@gmail.com',
 prices:false,   /* true once Gary approves showing prices from the sheet */
 promise:false,  /* true once Gary approves the "$1 more, up to double" line and its terms */
 mailIn:false,   /* true once label sending is switched on; until then mail-in is a request Gary answers */
 liveCheck:false,/* true once the script may look up Find My during the guide (about 2 cents a look) */
 blackCheck:false,/* true once the script may look up lost, stolen and blocked when the IMEI is typed (about 4 cents a look) */
 demo:false      /* preview only: marks placeholders, sends nothing */
},window.WINK_TRADE||{});

/* Names only. The sheet can add or replace models. */
var MODELS={
 'Apple iPhone':['iPhone 17 Pro Max','iPhone 17 Pro','iPhone Air','iPhone 17','iPhone 16 Pro Max','iPhone 16 Pro','iPhone 16 Plus','iPhone 16','iPhone 16e','iPhone 15 Pro Max','iPhone 15 Pro','iPhone 15 Plus','iPhone 15','iPhone 14 Pro Max','iPhone 14 Pro','iPhone 14 Plus','iPhone 14','iPhone 13 Pro Max','iPhone 13 Pro','iPhone 13','iPhone 13 mini','iPhone 12 Pro Max','iPhone 12 Pro','iPhone 12','iPhone 12 mini','iPhone 11 Pro Max','iPhone 11 Pro','iPhone 11','iPhone SE'],
 'Samsung Galaxy':['Galaxy S26 Ultra','Galaxy S26+','Galaxy S26','Galaxy S25 Ultra','Galaxy S25+','Galaxy S25','Galaxy S24 Ultra','Galaxy S24+','Galaxy S24','Galaxy S23 Ultra','Galaxy S23+','Galaxy S23','Galaxy S22 Ultra','Galaxy S22+','Galaxy S22','Galaxy S21 Ultra','Galaxy S21+','Galaxy S21'],
 'Google Pixel':['Pixel 10 Pro XL','Pixel 10 Pro','Pixel 10','Pixel 9 Pro XL','Pixel 9 Pro','Pixel 9','Pixel 8 Pro','Pixel 8','Pixel 7 Pro','Pixel 7'],
 'Another brand':[]};
var OTHER='Not listed (type it)';
var STORAGE=['64 GB','128 GB','256 GB','512 GB','1 TB','2 TB','Not sure'];
var CONDS=[['new','Like new','Works fully. No cracks, no deep scratches.'],['good','Good','Works fully. Normal wear, no cracks.'],['cracked','Cracked','Turns on and works, with cracked glass.'],['broken','Not working','Will not turn on, or something major is broken.']];
var CHECKS=[
 ['own','The phone is mine to sell, and it is not reported lost or stolen.','WiNK can only buy a phone from its owner.'],
 ['paid','It is paid off. It is not on a device payment plan and no bill is owed on it.','A phone that still has payments owed on it cannot be bought. Pay it off first, then come back.'],
 ['adult','I am 18 or older and can show a government ID.','You need to be 18 or older with a government ID to sell a phone here.']];

/* IMEI: 15 digits, the last one is a check digit */
function imeiOk(v){if(!/^\d{15}$/.test(v)||/^(\d)\1+$/.test(v))return false;for(var t=0,i=0;i<15;i++){var d=+v[i];if(i%2){d*=2;if(d>9)d-=9}t+=d}return t%10===0}

var CSS='.wt{display:flex;flex-direction:column;gap:14px}.wt[hidden],.wt [hidden]{display:none!important}'+
'.wt ol.steps{display:flex;gap:6px;list-style:none;margin:0;padding:0}#panel .wt ol.steps{flex-direction:row}.wt .steps li,#panel .wt .steps li{flex:1;border:0;border-top:3px solid var(--line);padding:6px 0 0;font-size:13px;color:var(--mute);line-height:1.3}.wt .steps li.on,#panel .wt .steps li.on{border-color:#ff3b45;color:var(--cream)}#panel .wt .steps li.on:nth-child(2),.wt .steps li.on:nth-child(2){border-color:#ffd23a}#panel .wt .steps li.on:nth-child(3),.wt .steps li.on:nth-child(3){border-color:#2fdd68}#panel .wt .steps li.on:nth-child(4),.wt .steps li.on:nth-child(4){border-color:#3a8bff}#panel .wt .steps li.on:nth-child(5),.wt .steps li.on:nth-child(5){border-color:#e04bee}'+
'.wt fieldset{border:0;margin:0;padding:0;display:flex;flex-direction:column;gap:12px}.wt h3{font-family:var(--display);font-weight:800;font-size:25px;line-height:1.05;margin:0;outline:none}'+
'.wt label.f{font-size:13.5px;letter-spacing:0;text-transform:none;color:#d5c9b6;display:flex;flex-direction:column;gap:5px}.wt input:not([type=radio]):not([type=checkbox]),.wt select,.wt textarea{font-size:16px;min-height:44px}'+
'.wt .two{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.wt .pick{display:grid;grid-template-columns:20px minmax(0,1fr);gap:10px;align-items:start;border:1px solid var(--line);border-radius:10px;padding:11px 12px;cursor:pointer;font-size:14.5px;line-height:1.4;letter-spacing:0;text-transform:none;color:var(--cream)}'+
'.wt .pick:hover{border-color:var(--copper)}.wt .pick:has(input:checked){border-color:var(--amber);background:rgba(255,179,107,.1)}.wt .pick input{width:18px;height:18px;margin:1px 0 0;padding:0;accent-color:var(--amber)}.wt .pick b{display:block;font-size:15.5px}.wt .pick span span{color:#cbbfac}'+
'.wt .offer{border:2px solid transparent;border-radius:12px;padding:16px;background:linear-gradient(#100b10,#100b10) padding-box,var(--sgr) border-box}.wt .offer strong{display:block;font-family:var(--display);font-weight:800;font-size:58px;line-height:1;color:var(--amber)}.wt .offer strong.ask{font-size:31px}.wt .offer p{margin:8px 0 0}'+
'.wt .err{color:#ffc2a3;font-size:14.5px;margin:0;line-height:1.45}.wt .note{font-size:13.5px;color:#cbbfac;margin:0;line-height:1.5}.wt .ph{border:1px dashed var(--copper);border-radius:8px;padding:9px 11px;font-size:13.5px;line-height:1.45;color:#e9c6a8;margin:0}'+
'.wt .nav{display:flex;gap:10px;flex-wrap:wrap}.wt .cta{min-height:46px}.wt .cta:disabled{opacity:.6}.wt .hp{position:absolute;left:-9999px;width:1px;height:1px}';

function E(t,a,kids){var e=document.createElement(t);for(var k in a||{}){if(k==='text')e.textContent=a[k];else if(k==='cls')e.className=a[k];else if(a[k]!==false&&a[k]!=null)e.setAttribute(k,a[k]===true?'':a[k])}(kids||[]).forEach(function(c){if(c)e.appendChild(typeof c==='string'?document.createTextNode(c):c)});return e}
function norm(s){return String(s||'').toLowerCase().replace(/[^a-z0-9+]/g,'')}
function loadPrices(){if(!CFG.prices||CFG.demo)return Promise.resolve([]);
 return fetch(CFG.endpoint+'?what=prices').then(function(r){return r.json()}).then(function(j){return Array.isArray(j.rows)?j.rows:[]}).catch(function(){return[]})}
/* exact storage first, then a row that covers every storage size */
function priceFor(rows,a){if(a.carrier!=='Unlocked')return null;var m=rows.filter(function(r){return norm(r.model)===norm(a.model)});
 var r=m.filter(function(x){return x.storage&&norm(x.storage)===norm(a.storage)})[0]||m.filter(function(x){return!x.storage})[0];
 var v=r&&r.offers?r.offers[a.condition]:null;return typeof v==='number'&&v>0?v:null}

function mount(host){
 if(!document.getElementById('wt-css'))document.head.appendChild(E('style',{id:'wt-css',text:CSS}));
 host.textContent='';
 var step=0,offer=null,rows=[],ready=loadPrices().then(function(r){rows=r});
 var root=E('div',{cls:'wt'});host.appendChild(root);var veil=WinkSuperG.veil(root);
 if(CFG.promise)root.appendChild(E('p',{text:'At least $1 more than the competition, up to double.',style:'font-size:18px;font-weight:700;margin:0'}));
 if(CFG.demo)root.appendChild(E('p',{cls:'ph',text:'Placeholder for Gary: the terms of the promise. Which competitors count, and how a customer shows their price.'}));
 var steps=E('ol',{cls:'steps'},['Phone','Condition','Offer','Super G','Hand it over'].map(function(t){return E('li',{text:t})}));root.appendChild(steps);
 var form=E('form',{novalidate:true}),out=E('div',{cls:'wt',hidden:true,role:'status'});root.appendChild(form);root.appendChild(out);
 function sel(id,label,opts){var s=E('select',{id:id,required:true},[E('option',{value:'',text:'Choose'})].concat(opts.map(function(o){return E('option',{value:o,text:o})})));return{s:s,l:E('label',{cls:'f','for':id},[label,s])}}
 function inp(id,label,o){var i=E('input',Object.assign({id:id,maxlength:120},o||{}));return{s:i,l:E('label',{cls:'f','for':id},[label,i])}}
 function radio(name,val,title,sub){return E('label',{cls:'pick'},[E('input',{type:'radio',name:name,value:val}),E('span',{},[E('b',{text:title}),sub?E('span',{text:sub}):null])])}
 function page(title,kids){var h=E('h3',{text:title,tabindex:'-1'});return E('fieldset',{'aria-label':title},[h].concat(kids))}

 /* 1 phone */
 var brand=sel('wt_brand','Brand',Object.keys(MODELS)),model=sel('wt_model','Model',[]),typed=inp('wt_typed','Brand and model'),stor=sel('wt_storage','Storage',STORAGE),carr=sel('wt_carrier','Carrier',['Unlocked','Verizon','AT&T','T-Mobile','US Cellular','Another carrier','Not sure']);
 model.l.hidden=typed.l.hidden=true;
 brand.s.onchange=function(){var l=MODELS[brand.s.value]||[],extra=[];rows.forEach(function(r){if(r.brand===brand.s.value&&l.indexOf(r.model)<0&&extra.indexOf(r.model)<0)extra.push(r.model)});
  model.s.textContent='';[''].concat(extra,l,l.length?[OTHER]:[]).forEach(function(o){model.s.appendChild(E('option',{value:o,text:o||'Choose'}))});model.l.hidden=!l.length;typed.l.hidden=!brand.s.value||!!l.length};
 model.s.onchange=function(){typed.l.hidden=model.s.value!==OTHER};
 var p1=page('Which phone is it?',[brand.l,model.l,typed.l,E('div',{cls:'two'},[stor.l,carr.l])]);
 /* 2 condition */
 var p2=page('What shape is it in?',CONDS.map(function(c){return radio('wt_cond',c[0],c[1],c[2])}).concat([
  E('label',{cls:'pick'},[E('input',{type:'checkbox',id:'wt_swollen'}),E('span',{text:'The battery is swollen, leaking or was recalled, or the case is bulging.'})]),
  E('h3',{text:'Confirm all three',style:'margin-top:6px'})],CHECKS.map(function(c){return E('label',{cls:'pick'},[E('input',{type:'checkbox','data-check':c[0]}),E('span',{text:c[1]})])})));
 /* 3 offer */
 var offerBox=E('div',{cls:'offer'}),p3=page('Your offer',[offerBox]);
 /* 4 get it ready */
 var im=inp('wt_imei','IMEI number (15 digits)',{inputmode:'numeric',autocomplete:'off',maxlength:20}),noIm=E('label',{cls:'pick'},[E('input',{type:'checkbox',id:'wt_noimei'}),E('span',{text:'The phone will not turn on, so I cannot do these steps.'})]);
 var gHost=E('div'),gKind='',gState={},bl='',blFor='',blBox=E('p',{role:'status',hidden:true});
 var pr=page('Super G verification',[E('p',{cls:'note',text:'Super G walks you through getting the phone ready, one step at a time. Each part has to be confirmed before the next one opens.'}),im.l,E('p',{cls:'note',text:'Dial *#06# on the phone to see it. It is also in Settings under About. WiNK runs this number through a phone history service to check for theft reports, unpaid bills and locks.'}),blBox,noIm,gHost]);
 function dead(){return noIm.querySelector('input').checked}
 noIm.querySelector('input').onchange=function(){hideGuide()};
 /* lost, stolen or blocked: asked once for each full IMEI. 'unknown' never blocks a seller, Gary's own check still runs */
 var blOn=CFG.blackCheck||CFG.demo,TEST_STOP='356938035643809';
 function hideGuide(){gHost.hidden=dead()||(blOn&&(bl==='stop'||bl==='wait'))}
 function say(c,t){blBox.className=c;blBox.textContent=t;blBox.hidden=!t}
 function askBlacklist(x){if(CFG.demo)return new Promise(function(r){setTimeout(function(){r(x===TEST_STOP?'stop':'clear')},900)});
  var ctl=window.AbortController?new AbortController():null,tm=setTimeout(function(){if(ctl)ctl.abort()},25000);
  return fetch(CFG.endpoint,{method:'POST',signal:ctl?ctl.signal:undefined,body:new URLSearchParams({type:'quote',kind:'blacklist',imei:x})}).then(function(r){return r.text()}).then(function(t){return(/^blacklist (clear|stop)$/.exec(t.trim())||[])[1]||'unknown'}).catch(function(){return'unknown'}).then(function(v){clearTimeout(tm);return v})}
 function lookBlacklist(){if(!blOn)return;var x=imei();if(!imeiOk(x)){bl=blFor='';say('','');hideGuide();return}if(x===blFor)return;
  blFor=x;bl='wait';err.hidden=true;say('note','Checking this IMEI for lost, stolen or blocked reports. This can take a few seconds.');hideGuide();
  askBlacklist(x).then(function(v){if(blFor!==x)return;bl=v;hideGuide();var d=CFG.demo?' (Preview: pretend answer, no real lookup was made.)':'';
   if(v==='stop')say('err',STOPPED+d);else if(v==='clear')say('note','No lost, stolen or blocked report was found on this IMEI. Gary checks it again before paying.'+d);
   else say('note','The check could not get an answer right now. You can keep going. Gary checks the IMEI before paying.')})}
 var STOPPED='This IMEI is on a blacklist for lost, stolen or blocked phones, so WiNK cannot buy this phone. Check that you typed the number correctly. If it is right and you think the report is a mistake, contact your carrier.';
 function kind(){var b=V(brand),t=(b+' '+A().model).toLowerCase();return /iphone/.test(t)?'iphone':/galaxy|samsung/.test(t)?'galaxy':'android'}
 function findMy(){if(!imeiOk(imei()))return Promise.resolve('unknown');return fetch(CFG.endpoint,{method:'POST',body:new URLSearchParams({type:'quote',kind:'findmy',imei:imei()})}).then(function(r){return r.text()}).then(function(x){return(/^findmy (on|off)$/.exec(x.trim())||[])[1]||'unknown'}).catch(function(){return'unknown'})}
 function drawGuide(){var k=kind();if(gKind===k)return;gKind=k;gState={};gHost.textContent='';gHost.appendChild(WinkSuperG.guide({kind:k,veil:veil,check:CFG.liveCheck&&!CFG.demo?findMy:null,change:function(x){gState=x;err.hidden=true}}))}
 gHost.addEventListener('click',function(){err.hidden=true});
 im.s.addEventListener('input',function(){lookBlacklist();if(gState.findmy==='verified'){gKind='';drawGuide()}});
 function readyLine(){return dead()?'phone will not turn on, nothing confirmed':[gState.findmy&&'Find My: '+gState.findmy,gState.accounts&&'accounts: '+gState.accounts,'factory reset: '+(gState.release==='later'?'NOT DONE YET, seller will do it last':gState.release)].filter(Boolean).join('; ')}
 /* 5 hand over */
 var mail=radio('wt_how','Mail it in','Mail it in',CFG.mailIn?'WiNK emails you a prepaid shipping label.':'Gary replies with the next step and a shipping label.'),inPerson=radio('wt_how','In person','Meet Gary in person','Gary replies to set a time and place.');
 var swNote=E('p',{cls:'err',hidden:true,text:'A phone with a swollen, leaking or recalled battery cannot go in the mail. It has to be in person.'});
 var nm=inp('wt_name','Your name, as on your ID',{autocomplete:'name'}),em=inp('wt_email','Email',{type:'email',autocomplete:'email'}),ph=inp('wt_phone','Phone (optional)',{type:'tel',autocomplete:'tel'});
 var st=inp('wt_street','Street address',{autocomplete:'street-address'}),ci=inp('wt_city','City',{autocomplete:'address-level2'}),sa=inp('wt_state','State (two letters)',{autocomplete:'address-level1',maxlength:2}),zp=inp('wt_zip','ZIP code',{autocomplete:'postal-code',inputmode:'numeric',maxlength:10});
 var addr=E('fieldset',{hidden:true},[st.l,E('div',{cls:'two'},[ci.l,sa.l]),zp.l]),pay=sel('wt_pay','How you want to be paid',[]),note=E('textarea',{id:'wt_note',maxlength:800}),hp=E('input',{cls:'hp',name:'website',tabindex:'-1',autocomplete:'off','aria-hidden':'true'});
 var p4=page('Hand it over',[mail,inPerson,swNote,nm.l,em.l,ph.l,addr,pay.l,E('label',{cls:'f','for':'wt_note'},['Anything else (optional)',note]),hp,
  E('p',{cls:'note',text:'Gary checks your ID, the IMEI and every lock before paying. A phone that is blocked, still being paid off, locked to a carrier or locked to an account cannot be bought. Do not send a photo of your ID, or any password, through this form.'}),
  CFG.demo?E('p',{cls:'ph',text:'Placeholder for Gary: how long an offer lasts, how fast mail-in pays, and what happens if the phone does not match its description.'}):null]);
 var pages=[p1,p2,p3,pr,p4],err=E('p',{cls:'err',role:'alert',hidden:true}),back=E('button',{type:'button',cls:'cta ghost',text:'Back'}),next=E('button',{type:'submit',cls:'cta',text:'Next'});
 pages.concat([err,E('div',{cls:'nav'},[back,next])]).forEach(function(x){form.appendChild(x)});
 function imei(){return V(im).replace(/[\s-]/g,'')}
 function V(x){return x.s.value.trim()}
 function rad(n){var r=form.querySelector('input[name='+n+']:checked');return r?r.value:''}
 function swollen(){return form.querySelector('#wt_swollen').checked}
 function A(){var m=typed.l.hidden?V(model):V(typed);return{brand:V(brand),model:m,storage:V(stor),carrier:V(carr),condition:rad('wt_cond')}}
 function condName(k){return(CONDS.filter(function(c){return c[0]===k})[0]||[])[1]||''}
 function how(){var h=rad('wt_how'),mailing=h==='Mail it in';addr.hidden=!mailing;var keep=pay.s.value;pay.s.textContent='';['','PayPal','Venmo'].concat(mailing?[]:['Cash']).forEach(function(o){pay.s.appendChild(E('option',{value:o,text:o||'Choose'}))});pay.s.value=keep;if(pay.s.selectedIndex<0)pay.s.value=''}
 mail.onchange=inPerson.onchange=how;how();
 function paintOffer(){var a=A();offer=priceFor(rows,a);offerBox.textContent='';
  offerBox.appendChild(E('div',{text:[a.model,a.storage==='Not sure'?'':a.storage,a.carrier,condName(a.condition)].filter(Boolean).join(', ')}));
  if(offer){offerBox.appendChild(E('strong',{text:'$'+offer}));offerBox.appendChild(E('p',{text:'Paid once the phone passes its IMEI check and Gary has checked the phone and your ID.'}))}
  else if(CFG.demo){offerBox.appendChild(E('strong',{text:'$ ___'}));offerBox.appendChild(E('p',{cls:'ph',text:'Placeholder: the price from your buyback sheet shows here. When a phone has no price, the customer sees “Gary will send your offer” instead.'}))}
  else{offerBox.appendChild(E('strong',{cls:'ask',text:'Gary will send your offer'}));offerBox.appendChild(E('p',{text:'Leave your details on the next step and the offer comes to your email.'}))}}
 function check(){var a=A();
  if(step===0){if(!a.brand||!a.model||a.model===OTHER||!a.storage||!a.carrier)return'Fill in each box so the offer fits your phone.'}
  if(step===1){if(!a.condition)return'Pick the condition that fits best.';var bad=CHECKS.filter(function(c){return!form.querySelector('[data-check='+c[0]+']').checked});if(bad.length===CHECKS.length)return'Tick all three to get an offer.';if(bad.length)return bad.map(function(c){return c[2]}).join(' ')}
  if(step===3){if(dead()?imei()&&!imeiOk(imei()):!imeiOk(imei()))return'That IMEI does not look right. It is 15 digits. Dial *#06# on the phone to see it.';
   if(blOn&&bl==='wait')return'Still checking the IMEI. Give it a few seconds.';if(blOn&&bl==='stop')return'WiNK cannot buy this phone. See the note under the IMEI number.';
   if(!dead()&&!gState.done)return'Finish the Super G steps first. Each one has to be confirmed.'}
  if(step===4){var h=rad('wt_how');if(!h)return'Choose mail or in person.';if(!V(nm))return'Add your name.';if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(V(em)))return'Add an email address so the offer can reach you.';
   if(h==='Mail it in'&&(!V(st)||!V(ci)||!/^[A-Za-z]{2}$/.test(V(sa))||!/^\d{5}(-\d{4})?$/.test(V(zp))))return'Add your full mailing address for the label.';if(!V(pay))return'Choose how you want to be paid.'}
  return''}
 function show(n,quiet){step=n;pages.forEach(function(p,i){p.hidden=i!==n});[].forEach.call(steps.children,function(l,i){l.className=i<=n?'on':'';if(i===n)l.setAttribute('aria-current','step');else l.removeAttribute('aria-current')});
  err.hidden=true;back.hidden=n===0;next.textContent=n===4?'Send to WiNK':n===2?'Continue':'Next';
  if(n===2)paintOffer();
  if(n===3)drawGuide();
  if(n===4){var s=swollen()||!imei()||dead();mail.hidden=s;swNote.hidden=!s;swNote.textContent=swollen()?'A phone with a swollen, leaking or recalled battery cannot go in the mail. It has to be in person.':'A phone that will not turn on has to be checked in person.';if(s){inPerson.querySelector('input').checked=true;how()}}
  if(!quiet){pages[n].querySelector('h3').focus({preventScroll:true});root.scrollIntoView({block:'start',behavior:'smooth'})}}
 back.onclick=function(){show(step-1)};
 function move(n,wait){next.disabled=true;veil.run(wait).then(function(){next.disabled=false;show(n)})}
 form.addEventListener('submit',function(e){e.preventDefault();var m=check();if(m){err.textContent=m;err.hidden=false;return}
  if(step<4){move(step+1,step===1?ready:null);return}
  send()});
 function send(){if(hp.value)return;var a=A(),h=rad('wt_how'),mailing=h==='Mail it in';
  var n=['Phone: '+a.model,'Brand: '+a.brand,'Storage: '+a.storage,'Carrier: '+a.carrier,'Condition: '+condName(a.condition),'Swollen, leaking or recalled battery: '+(swollen()?'YES, in person only':'no'),
   'Offer shown: '+(offer?'$'+offer:'none, needs an offer from Gary'),'How: '+h,'Pay by: '+V(pay),'Email: '+V(em),'Phone number: '+(V(ph)||'(left blank)'),
   mailing?'Address: '+V(st)+', '+V(ci)+', '+V(sa).toUpperCase()+' '+V(zp):'','IMEI: '+(imei()||'NOT GIVEN, read it in person'),'Confirmed: owner, paid off, 18 or older with ID','Super G: '+readyLine(),note.value.trim()?'\nNote: '+note.value.trim():''].filter(Boolean).join('\n');
  /* type=quote is what the script that is live today understands; kind=trade lets the newer script do the rest */
  var d={type:'quote',kind:'trade',name:V(nm),contact:V(em),business:mailing?V(ci)+', '+V(sa).toUpperCase():'',what:('Phone trade-in: '+a.model).slice(0,80),note:n,
   brand:a.brand,model:a.model,storage:a.storage,carrier:a.carrier,condition:a.condition,imei:imei(),ready:readyLine(),swollen:swollen()?'yes':'no',how:h,pay:V(pay),phone:V(ph),street:mailing?V(st):'',city:mailing?V(ci):'',state:mailing?V(sa).toUpperCase():'',zip:mailing?V(zp):'',shown:offer||'',extra:note.value.trim()};
  function done(kids){form.hidden=steps.hidden=true;out.textContent='';kids.forEach(function(k){out.appendChild(k)});out.hidden=false;root.scrollIntoView({block:'start',behavior:'smooth'})}
  function wipe(){if(dead()||gState.release!=='later')return[E('p',{cls:'note',text:'Take out the SIM card before you hand the phone over.'})];
   var url=new URL('phones.html?guide='+gKind,location.href).href;
   return[E('h3',{text:'Last step: the factory reset'}),E('p',{cls:'note',text:'Take out the SIM card and do this right before you hand the phone over. Erasing the phone closes this page on it, so open these steps on another device'+(CFG.demo?'.':':')}),CFG.demo?null:E('a',{href:url,text:url,style:'overflow-wrap:anywhere'}),WinkSuperG.guide({kind:gKind,from:'erase',veil:veil})].filter(Boolean)}
  if(CFG.demo){done([E('h3',{text:'Preview only. Nothing was sent.'}),E('p',{cls:'note',text:'On the real site this goes to Gary:'}),E('div',{cls:'out',text:n}),E('p',{cls:'ph',text:'Placeholder: once the IMEI service is switched on, the check runs next. Gary gets PASS, FIX FIRST, NOT ELIGIBLE or NEEDS YOU, with the reason. No label goes out without a PASS.'})].concat(wipe()));WinkSuperG.signature('close','Preview only. Nothing was sent.');return}
  next.disabled=true;
  veil.run(fetch(CFG.endpoint,{method:'POST',body:new URLSearchParams(d)}).then(function(r){return r.text()}),'Sending').then(function(x){if(x.trim().indexOf('sent')!==0)throw 0;
    done([E('h3',{text:'Sent to WiNK'}),E('p',{text:'Gary has your phone details and will reach you at '+V(em)+'.'})].concat(wipe()));WinkSuperG.signature('close','Sent to WiNK')})
   .catch(function(){done([E('h3',{text:'Send this by email'}),E('p',{text:'The form could not be reached. Send this to '+CFG.email+'.'}),E('div',{cls:'out',text:n}),E('a',{cls:'cta',style:'text-decoration:none',href:'mailto:'+CFG.email+'?subject='+encodeURIComponent(d.what)+'&body='+encodeURIComponent('Name: '+V(nm)+'\n'+n),text:'Open in email'})])})
   .then(function(){next.disabled=false})}
 show(0,true);
}
/* phones.html?guide=iphone|galaxy|android opens only the reset steps, for use on a second device */
function page(host){var k=(/[?&]guide=(iphone|galaxy|android)\b/.exec(location.search)||[])[1];if(!k)return mount(host);
 document.head.appendChild(E('style',{id:'wt-css',text:CSS}));var r=E('div',{cls:'wt'});host.appendChild(r);r.appendChild(WinkSuperG.guide({kind:k,from:'erase',veil:WinkSuperG.veil(r)}))}
window.WinkTrade={mount:mount,page:page,priceFor:priceFor,cfg:CFG};
})();
