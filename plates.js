/* WiNK Hall: cinema mode.
   When plates/plates.json lists video plates (Google Flow renders), the hall is shown as looping film
   plates. Clicking a part of the picture glides you there with a move clip (chained through other spots
   when there is no direct one). The rooms themselves (panels, screening room, sky room) are unchanged.
   With no plates.json, nothing here runs and the 3D hall is used. */
(function(){
'use strict';
var W=window, D=document;
function el(t,c,p){var e=D.createElement(t);if(c)e.className=c;if(p)p.appendChild(e);return e}
function portrait(){return innerWidth/innerHeight<1}
function src(o){return o&&(portrait()&&o.p?o.p:o.l)}
var ANIM_KEY='winkAnimations';
function animOn(){try{return localStorage.getItem(ANIM_KEY)!=='off'}catch(e){return true}}

fetch('plates/plates.json',{cache:'no-cache'}).then(function(r){if(!r.ok)throw 0;return r.json()}).then(start).catch(function(){});

function start(cfg){
 var spots=cfg.spots||{},order=cfg.order||Object.keys(spots),moves=cfg.moves||{};
 if(!order.length)return;
 var css=el('style',null,D.head);css.textContent=
  '#cine{position:absolute;inset:0;z-index:2;background:#000;overflow:hidden;transition:opacity .5s}'+
  '#cine.off{opacity:0;pointer-events:none}'+
  '#cine .cam{position:absolute;inset:0;will-change:transform}#cine .stage{position:absolute;top:0;left:0;touch-action:none}'+
  '#cine .stage.glide{transition:transform .9s cubic-bezier(.22,.8,.24,1)}'+
  '#cine video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:opacity .35s}'+
  '#cine.drift .cam{animation:cdrift 16s ease-in-out infinite alternate}@keyframes cdrift{from{transform:scale(1)}to{transform:scale(1.045) translate(-.5%,-.4%)}}'+
  '#cine .smoke{position:absolute;inset:-20%;pointer-events:none;opacity:0;transition:opacity .8s;mix-blend-mode:screen;background:radial-gradient(40% 26% at 30% 74%,rgba(255,176,120,.13),transparent 70%),radial-gradient(46% 30% at 72% 62%,rgba(150,180,215,.09),transparent 70%)}'+
  '#cine.drift .smoke{opacity:1;animation:csmoke 19s ease-in-out infinite alternate}@keyframes csmoke{from{transform:translate(-7%,2%) scale(1)}to{transform:translate(8%,-3%) scale(1.15)}}'+
  '#cine .sweep{position:absolute;top:-10%;bottom:-10%;left:0;width:38%;pointer-events:none;opacity:0;mix-blend-mode:screen;background:linear-gradient(100deg,transparent,rgba(255,170,100,.24) 45%,rgba(255,225,190,.32) 52%,transparent)}'+
  '#cine .hs{position:absolute;pointer-events:none}'+
  '#cine .zone{position:absolute;pointer-events:auto;background:transparent;border:0;border-radius:6px;cursor:pointer;touch-action:none}'+
  '#cine .zone::before{content:"";position:absolute;inset:0;border-radius:inherit;border:2px solid rgba(255,179,107,.7);box-shadow:0 0 22px rgba(255,150,70,.45),inset 0 0 26px rgba(255,150,70,.22);opacity:.5;animation:zglow 2.6s ease-in-out infinite;transition:opacity .2s}'+
  '@keyframes zglow{0%,100%{opacity:.28}50%{opacity:.75}}'+
  '#cine .zone:hover::before,#cine .zone:focus-visible::before{animation:none;opacity:1;background:rgba(255,170,100,.09)}'+
  '#cine .zone.area::before{border-color:transparent;box-shadow:none}#cine .zone.area:hover::before,#cine .zone.area:focus-visible::before{border-color:rgba(255,179,107,.5);box-shadow:inset 0 0 40px rgba(255,150,70,.18)}'+
  '#cine .zone.soft::before{border-color:transparent;box-shadow:none}#cine .zone.soft:hover::before,#cine .zone.soft:focus-visible::before{background:none;box-shadow:0 0 60px rgba(255,150,70,.25)}'+
  '#cine .sign{position:absolute;left:50%;top:-10px;transform:translate(-50%,-100%);width:max-content;max-width:var(--sw,150px);text-align:center;font:800 17px/1.05 var(--display,system-ui);letter-spacing:.06em;text-transform:uppercase;color:#1a0f07;background:#ffb36b;padding:7px 11px 6px;border-radius:6px;box-shadow:0 0 24px rgba(255,150,70,.5),0 6px 18px #000a;transition:background .2s}'+
  '#cine .sign::after{content:"";position:absolute;left:50%;bottom:-6px;margin-left:-6px;border:6px solid transparent;border-bottom:0;border-top-color:#ffb36b}'+
  '#cine .sign.up::before{content:"";position:absolute;left:50%;top:100%;width:2px;margin-left:-1px;height:var(--up);background:linear-gradient(#ffb36b,rgba(255,179,107,.25))}'+
  '#cine .zone:hover .sign,#cine .zone:focus-visible .sign{background:#ffe0bd}'+
  '#cine .area .sign{top:50%;transform:translate(-50%,-50%);max-width:230px;color:#f1ead9;background:rgba(10,7,5,.78);border:1px solid #ffb36b;padding:11px 15px;font-size:21px}#cine .area .sign::after{display:none}#cine .area:hover .sign,#cine .area:focus-visible .sign{background:rgba(60,34,16,.92)}'+
  '#cine .sign small{display:block;margin-top:6px;font:500 12.5px/1.45 var(--body,system-ui);letter-spacing:.02em;text-transform:none;color:#d9c9b1}'+
  '#cine .hs{inset:0;transition:opacity .22s}#cine.moving .hs,#cine.moving .where{opacity:0;pointer-events:none}#cine.moving .zone{pointer-events:none}'+
  '#cine .arw{position:absolute;top:50%;transform:translateY(-50%);width:46px;height:46px;border-radius:50%;border:1px solid rgba(255,220,180,.25);background:rgba(10,7,5,.45);color:#f3dcc0;font-size:20px;cursor:pointer;backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);z-index:3}'+
  '#cine .arw.l{left:16px}#cine .arw.r{right:16px}'+
  '#cine .where{position:absolute;left:50%;top:18px;transform:translateX(-50%);font:600 11px/1 system-ui,sans-serif;letter-spacing:.24em;text-transform:uppercase;color:rgba(243,220,192,.7);transition:opacity .3s}'+
  
  '#cine .picker{position:absolute;z-index:5;display:none;flex-direction:column;gap:6px;padding:10px;border-radius:12px;background:rgba(10,7,5,.82);border:1px solid rgba(255,220,180,.22);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);min-width:200px}'+
  '#cine .picker.on{display:flex}#cine .picker p{margin:0 0 2px;font:600 10px/1 system-ui,sans-serif;letter-spacing:.22em;text-transform:uppercase;color:rgba(243,220,192,.6)}'+
  '#cine .picker button{text-align:left;background:rgba(40,24,12,.55);border:1px solid rgba(255,220,180,.18);border-radius:8px;color:#f3dcc0;padding:9px 12px;cursor:pointer;font:700 14px/1.15 system-ui,sans-serif;letter-spacing:.04em}'+
  '#cine .picker button small{display:block;font-weight:500;font-size:11px;opacity:.65;letter-spacing:.02em}'+
  '#cine .picker button:hover{border-color:#e0a86e}'+
  '.bcard{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%) rotate(-2deg);width:min(340px,86vw);padding:22px 24px;background:#f3ecdf;color:#1a1612;border-radius:4px;box-shadow:0 20px 60px #000c;font:14px Georgia,serif;display:none;flex-direction:column;gap:8px;z-index:9999}.bcard.on{display:flex}.bcard b{font-size:20px;letter-spacing:.08em}.bcard span{color:#5a4d3e}.bcard a{color:#7a3d12}.bcard .q{margin-top:6px;padding:8px;border:1px solid #1a1612;background:none;font:inherit;cursor:pointer}.bcard .x{position:absolute;right:8px;top:4px;border:0;background:none;font-size:22px;cursor:pointer}.hubmode .arw{display:none}'+
  '#cine .backb{position:absolute;left:16px;top:58px;z-index:4;display:none}#cine.away .backb{display:block}#cine.moving .backb{display:none}#cine .backb{border-color:#ffb36b;color:#ffb36b;font-weight:700;padding:10px 16px}'+
  'body.cinema #joy{display:none}body.cinema #flash{transition-duration:.2s}body.cinema #nav{gap:6px;align-items:flex-end}body.cinema .chip{padding:7px 11px}body.cinema .chip b{font-size:15px}'+
  '#nav .grp{display:flex;flex-direction:column;gap:5px;flex:none}#nav .grp+.grp{margin-left:10px}#nav .grp>i,#dir h3{font:600 11px/1 var(--body);letter-spacing:.16em;text-transform:uppercase;color:#ffc493;margin:0}#nav .grp>i{text-shadow:0 1px 4px #000,0 0 10px #000}#nav .grp>div{display:flex;gap:6px}'+
  '#here{display:none;position:absolute;left:0;right:0;bottom:calc(70px + env(safe-area-inset-bottom,0px));z-index:5;gap:8px;flex-wrap:wrap;padding:6px 14px;pointer-events:none}#here button{pointer-events:auto;flex:1 0 auto;min-height:48px;border-radius:10px;border:1px solid #ffb36b;background:rgba(30,18,10,.82);color:var(--cream);font:800 16px/1.05 var(--display);letter-spacing:.05em;text-transform:uppercase;padding:8px 13px}#here.many button{flex-basis:40%}'+
  '#whereto{display:none;position:absolute;left:14px;right:14px;bottom:max(12px,env(safe-area-inset-bottom,0px));z-index:5;min-height:52px;border:0;border-radius:12px;background:#ffb36b;color:#1a0f07;font:800 19px/1 var(--display);letter-spacing:.05em;text-transform:uppercase}'+
  '.tools #doorsB{background:#ffb36b;color:#1a0f07;border-color:#ffb36b;font-weight:700}'+
  '@media (max-width:760px),(max-height:480px){body.cinema #nav{display:none}body.cinema:not(.inroom) #whereto{display:block}body.cinema:not(.inroom) #here{display:flex}body.cinema #hint{display:none}body.cinema:not(.inroom) .tools #doorsB{display:none}#cine .where{display:none}body.cinema #cine .hub{top:108px;bottom:140px}body.cinema #cine .sign{font-size:15px}}'+
  'body.moving-cam #hint{opacity:0}'+
  'body.moving-cam #here{opacity:0;pointer-events:none}#here{transition:opacity .2s}'+
  '#dir{position:absolute;inset:0;z-index:15;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(5,3,2,.72);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);opacity:0;visibility:hidden;transition:opacity .18s,visibility .18s}#dir.on{opacity:1;visibility:visible}'+
  '#dir .in{width:min(880px,100%);max-height:100%;overflow:auto;touch-action:pan-y;transform:translateY(14px) scale(.98);transition:transform .25s cubic-bezier(.2,.8,.2,1);padding:4px}#dir.on .in{transform:none}'+
  '#dir header{display:flex;justify-content:space-between;align-items:center;gap:14px;margin-bottom:16px}#dir h2{margin:0;font:800 clamp(26px,4.4vw,42px)/1 var(--display);letter-spacing:.02em;text-transform:uppercase;text-wrap:balance}'+
  '#dir .cols{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}#dir .cols>div{display:flex;flex-direction:column;gap:7px}#dir h3{margin-bottom:3px}'+
  '#dir .d{min-height:54px;text-align:left;padding:9px 13px;border-radius:10px;border:1px solid var(--line);background:rgba(40,24,12,.7);color:var(--cream);font:800 19px/1.05 var(--display);letter-spacing:.05em;text-transform:uppercase}#dir .d small{display:block;margin-top:3px;font:500 12.5px/1.2 var(--body);letter-spacing:.02em;text-transform:none;color:var(--mute)}#dir .d:hover,#dir .d:focus-visible,#dir .d.on{border-color:#ffb36b;background:rgba(80,46,20,.8)}'+
  '#dir footer{display:flex;gap:8px;margin-top:16px;flex-wrap:wrap}'+
  '@media (max-width:760px){#dir{align-items:flex-end}#dir .cols{grid-template-columns:1fr 1fr;gap:12px}#dir .cols>.g-bar{order:3}#dir .d{font-size:17px;padding:8px 11px;min-height:50px}}'+
  '#cine .hub{position:absolute;right:16px;top:58px;bottom:96px;width:min(380px,calc(100% - 32px));z-index:5;display:none;overflow:auto;padding:18px 18px 14px;border-radius:14px;background:rgba(10,7,5,.84);border:1px solid rgba(255,220,180,.2);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);color:#f3dcc0;font:14px/1.45 system-ui,sans-serif}'+
  '#cine .hub.on{display:block}#cine .hub h2{margin:0 0 4px;font:800 22px/1.1 system-ui,sans-serif;letter-spacing:.04em;text-transform:uppercase}'+
  '#cine .hub h3{margin:16px 0 6px;font:600 10px/1 system-ui,sans-serif;letter-spacing:.24em;text-transform:uppercase;color:rgba(243,220,192,.6)}'+
  '#cine .hub .it{display:block;width:100%;text-align:left;margin:0 0 6px;padding:10px 12px;border-radius:9px;background:rgba(40,24,12,.5);border:1px solid rgba(255,220,180,.15);color:inherit;font:inherit;cursor:default}'+
  '#cine .hub button.it{cursor:pointer}#cine .hub button.it:hover{border-color:#e0a86e}#cine .hub .it b{display:block;font-size:14px}#cine .hub .it small{opacity:.7}'+
  '#cine .hub .ph{border-style:dashed;opacity:.75}#cine .hub .ph b:after{content:" (placeholder)";font-weight:400;opacity:.6;font-size:11px}'+
  '#cine .hub .x{position:absolute;right:10px;top:10px}'+
  '#cine .skipb{position:absolute;left:50%;bottom:104px;transform:translateX(-50%);z-index:6;display:none;min-height:44px;padding:10px 24px;border-color:#ffb36b;color:#ffb36b;background:rgba(10,7,5,.7);font-weight:700}#cine.moving .skipb{display:block}';
 var gl=D.getElementById('gl');
 var box=el('div');box.id='cine';gl.parentNode.insertBefore(box,gl.nextSibling);
 var cam=el('div','cam',box),stage=el('div','stage',cam);el('div','smoke',box);var sweep=el('div','sweep',box);
 function mkV(){var v=el('video',null,stage);v.muted=true;v.playsInline=true;v.setAttribute('playsinline','');v.preload='auto';v.style.opacity=0;return v}
 var vA=mkV(),vB=mkV(),vC=mkV(),VS=[vA,vB,vC],front=vA;
 var hs=el('div','hs',stage),where=el('div','where',box),picker=el('div','picker',box);
 var L=el('button','arw l',box),R=el('button','arw r',box);L.type=R.type='button';L.innerHTML='&#8249;';R.innerHTML='&#8250;';L.setAttribute('aria-label','Previous spot');R.setAttribute('aria-label','Next spot');
 var hubK=cfg.hub&&spots[cfg.hub]?cfg.hub:null;if(hubK)box.classList.add('hubmode');
 var backB=el('button','tbtn backb',box);backB.type='button';backB.innerHTML='&larr; Back to the entrance';backB.onclick=function(){goSpot(hubK||order[0])};
 var hubP=el('div','hub',box);
 var skipB=el('button','tbtn skipb',box);skipB.type='button';skipB.textContent='Skip';
 /* animations toggle, next to the sound button */
 var tools=D.querySelector('.tools'),animB=D.createElement('button');animB.className='tbtn';animB.type='button';
 function paintAnim(){animB.textContent=animOn()?'Animations on':'Animations off';animB.setAttribute('aria-pressed',animOn()?'true':'false')}
 animB.onclick=function(){try{localStorage.setItem(ANIM_KEY,animOn()?'off':'on')}catch(e){}paintAnim();if(!animOn())skip()};
 paintAnim();

 var cur=cfg.start&&spots[cfg.start]?cfg.start:order[0],busy=false,skipFlag=false,missed=false,skipNow=null;
 function show(v,mode){VS.forEach(function(x){x.style.transition=mode==='cut'?'none':(mode==='quick'?'opacity .16s':'');if(x!==v)x.style.opacity=0});v.style.opacity=1;var old=front;front=v;
  if(old!==v)setTimeout(function(){if(old!==front)try{old.pause()}catch(e){}},700)}
 function other(not){return VS.filter(function(x){return x!==front&&x!==not})[0]}
 /* resolves true once the clip can play, false if it errors or takes longer than ms (4 s) (offline, bad signal) */
 var blobs={};
 /* pull the short glides into memory so a click starts moving at once */
 function warm(u){if(!u||blobs[u]!==undefined)return Promise.resolve();blobs[u]=null;return fetch(u).then(function(r){if(!r.ok)throw 0;return r.blob()}).then(function(b){blobs[u]=URL.createObjectURL(b)}).catch(function(){delete blobs[u]})}
 function load(v,s,loop,ms){s=blobs[s]||s;return new Promise(function(res){v.loop=!!loop;v.playbackRate=1;if(v.getAttribute('src')!==s){v.src=s}try{v.currentTime=0}catch(e){}
  var done=false,t;function end(ok){if(done)return;done=true;clearTimeout(t);v.removeEventListener('canplay',go);v.removeEventListener('error',bad);res(ok)}
  function go(){var p=v.play();if(p&&p.catch)p.catch(function(){});end(true)}function bad(){end(false)}
  if(v.readyState>=3){go();return}v.addEventListener('canplay',go);v.addEventListener('error',bad);t=setTimeout(bad,ms||4000)})}
 var panelOpen=false;
 function setSpot(k){cur=k;where.textContent=spots[k].label||'';box.classList.toggle('away',!!hubK&&k!==hubK);box.classList.toggle('drift',!!spots[k].still&&animOn());focusPan(k);layoutHS();paintDir();prefetchNear();arrive(k)}
 function depart(){hubP.classList.remove('on');if(panelOpen){panelOpen=false;var a=W.__wink&&W.__wink.api;if(a&&a.hidePanel)a.hidePanel()}}
 function arrive(k){var s=spots[k],a=W.__wink&&W.__wink.api;if(s.panel==='hub')showHub();else if(s.panel&&a&&a.showPanel){a.showPanel(s.panel);panelOpen=true}}
 function showHub(){var H=cfg.hubContent||{};hubP.innerHTML='';var x=el('button','tbtn x',hubP);x.type='button';x.textContent='Close';x.onclick=function(){hubP.classList.remove('on')};
  var h=el('h2',null,hubP);h.textContent=H.title||'The Bar';
  (H.sections||[]).forEach(function(sec){var t=el('h3',null,hubP);t.textContent=sec.title;(sec.items||[]).forEach(function(it){var go=it.go;var b=el(go?'button':'div','it'+(it.placeholder?' ph':''),hubP);if(go)b.type='button';
   var bt=el('b',null,b);bt.textContent=it.title;if(it.text){var sm=el('small',null,b);sm.textContent=it.text}if(go)b.onclick=function(){act({go:go},{clientX:innerWidth/2,clientY:innerHeight/2})}})});
  hubP.classList.add('on')}
 function prefetchNear(){var near=[],rest=[];Object.keys(moves).forEach(function(m){(m.indexOf(cur+'>')===0?near:rest).push(src(moves[m]))});
  if(!animOn()||(navigator.connection&&navigator.connection.saveData))return;
  Promise.all(near.map(warm)).then(function(){return rest.reduce(function(p,u){return p.then(function(){return warm(u)})},Promise.resolve())})}
 /* shortest chain of move clips from a to b */
 function path(a,b){if(a===b)return[];var q=[[a]],seen={};seen[a]=1;while(q.length){var p=q.shift(),n=p[p.length-1];
  for(var m in moves){var s=m.split('>');if(s[0]!==n||seen[s[1]])continue;var np=p.concat(s[1]);if(s[1]===b)return np.slice(1);seen[s[1]]=1;q.push(np)}}return null}
 function skip(){if(busy&&skipNow){skipFlag=true;skipNow();return true}return false}
 /* a press anywhere (or Space, Enter, Escape) ends the walk and puts you there at once */
 box.addEventListener('pointerdown',function(e){if(skip()){e.preventDefault();e.stopPropagation()}},true);
 addEventListener('keydown',function(e){if(!e.repeat&&(e.key===' '||e.key==='Enter'||e.key==='Escape')&&skip()){e.preventDefault();e.stopImmediatePropagation()}},true);
 /* skipped: no more camera work, the picture of the spot shows now and its loop fades in */
 function jump(k){swapN++;poster(k);VS.forEach(function(x){x.style.transition='none';x.style.opacity=0;try{x.pause()}catch(e){}});cur=k;focusPan(k,true);setSpot(k);settle(k)}
 var calm=W.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
 function fx(e,k,o){if(calm||!animOn()||!e.animate)return Promise.resolve();return new Promise(function(r){var a=e.animate(k,o);a.onfinish=a.oncancel=r;setTimeout(r,(o.duration||0)+80)})}
 function snd(n,d){var a=W.__wink&&W.__wink.api;if(a&&a[n])a[n](d)}
 /* the landing: a small camera settle and a bar of stage light crossing the picture */
 function land(){fx(cam,[{transform:'scale(1.045)'},{transform:'scale(1)'}],{duration:480,easing:'cubic-bezier(.16,.9,.3,1)'});fx(sweep,[{transform:'translateX(-110%)',opacity:0},{opacity:1,offset:.35},{transform:'translateX(290%)',opacity:0}],{duration:620,easing:'ease-out'})}
 /* the destination loop takes over from the held last frame as soon as it can play */
 var swapN=0;
 function settle(k){var id=++swapN,n=other();load(n,src(spots[k]),true,20000).then(function(ok){if(id!==swapN||cur!==k)return;if(ok)show(n,'');else if(spots[k].poster)box.style.backgroundImage='url('+spots[k].poster+')'})}
 function poster(k){if(spots[k].poster)box.style.background='#000 url('+spots[k].poster+') center/cover no-repeat'}
 /* a whip pan: used when there is no glide or the walk would take several */
 function cutTo(k){var id=++swapN,d=order.indexOf(k)<order.indexOf(cur)?-1:1,n=other();snd('whoosh',.55);
  var out=fx(cam,[{transform:'none',filter:'blur(0)'},{transform:'translateX('+(-9*d)+'%) scale(1.22)',filter:'blur(14px)'}],{duration:190,easing:'ease-in',fill:'forwards'});
  return Promise.all([load(n,src(spots[k]),true,2500),out]).then(function(r){if(id!==swapN)return;if(r[0])show(n,'cut');else{poster(k);VS.forEach(function(x){x.style.opacity=0})}
   cur=k;focusPan(k,true);cam.getAnimations&&cam.getAnimations().forEach(function(a){if(a.playState==='finished')a.cancel()});
   fx(cam,[{transform:'translateX('+(9*d)+'%) scale(1.22)',filter:'blur(14px)'},{transform:'none',filter:'blur(0)'}],{duration:300,easing:'cubic-bezier(.16,.9,.3,1)'});setSpot(k)})}
 function playMove(a,b,rate){var mv=moves[a+'>'+b],m=other();swapN++;var esc=new Promise(function(r){skipNow=function(){r(false)}});
  return Promise.race([load(m,src(mv),false,1500),esc]).then(function(ok){if(!ok||skipFlag){missed=!skipFlag;skipFlag=true;skipNow=null;try{m.pause()}catch(e){}return}
   m.playbackRate=rate;snd('whoosh',(m.duration||2)/rate*.8);focusPan(b);show(m,'quick');
   return new Promise(function(res){var done=false;function fin(){if(done)return;done=true;clearTimeout(guard);skipNow=null;m.onended=m.onerror=null;res()}
   var guard=setTimeout(fin,((m.duration||2)/rate+1.2)*1000);skipNow=fin;m.onended=fin;m.onerror=fin}).then(function(){if(!skipFlag){cur=b;try{m.pause()}catch(e){}}})})}
 function moving(on){box.classList.toggle('moving',on);D.body.classList.toggle('moving-cam',on)}
 function goSpot(k){if(busy||k===cur||!spots[k])return Promise.resolve();hidePicker();closeDir();depart();
  var p=animOn()?path(cur,k):null,end=function(){busy=false;moving(false)};
  busy=true;skipFlag=false;moving(true);box.classList.remove('drift');
  if(!p||p.length>2)return cutTo(k).then(end);
  where.textContent='';var chain=Promise.resolve(),from=cur,rate=p.length>1?1.5:1;
  p.forEach(function(to){var a=from;chain=chain.then(function(){if(skipFlag)return;return playMove(a,to,rate)});from=to});
  return chain.then(function(){if(missed||(!skipFlag&&cur!==k)){missed=false;return cutTo(k)}if(skipFlag){jump(k);return}land();setSpot(k);settle(k)}).then(end)}
 function step(d){var i=order.indexOf(cur);goSpot(order[(i+d+order.length)%order.length])}
 L.onclick=function(){step(-1)};R.onclick=function(){step(1)};

 /* the picture always fills the height; where it is wider than the screen (phones) it can be dragged sideways */
 var SW=0,SH=0,SY=0,pan=0,focusX=50;
 function setPan(x,glide){var lo=innerWidth-SW;pan=Math.max(lo,Math.min(0,x));stage.classList.toggle('glide',!!glide&&animOn());stage.style.transform='translate('+pan+'px,'+SY+'px)'}
 function focusPan(k,now){focusX=spots[k].focus==null?50:spots[k].focus;setPan(innerWidth/2-SW*focusX/100,!now)}
 function sizeStage(){var vw=front.videoWidth||16,vh=front.videoHeight||9,sc=Math.max(innerWidth/vw,innerHeight/vh);SW=vw*sc;SH=vh*sc;SY=(innerHeight-SH)/2;stage.style.width=SW+'px';stage.style.height=SH+'px'}
 var dg=null,dragged=false;
 stage.addEventListener('pointerdown',function(e){dragged=false;dg={x:e.clientX,p:pan,id:e.pointerId}});
 addEventListener('pointermove',function(e){if(!dg||e.pointerId!==dg.id||busy)return;var dx=e.clientX-dg.x;if(!dragged&&Math.abs(dx)<9)return;if(SW-innerWidth<12)return;dragged=true;setPan(dg.p+dx)});
 ['pointerup','pointercancel'].forEach(function(t){addEventListener(t,function(){dg=null})});
 stage.addEventListener('click',function(e){if(dragged){e.stopPropagation();e.preventDefault();dragged=false}},true);

 /* clickable parts of the picture, in % of the plate frame, mapped through object-fit:cover */
 function rooms(){return (W.__wink&&W.__wink.rooms)||{}}
 function doorsAt(k){return (spots[k]&&spots[k].zones||[]).filter(function(z){return rooms()[z.go]})}
 function zonesOf(s){return (portrait()&&s.zonesP)||s.zones||[]}
 var hereB=el('div',null,box.parentNode);hereB.id='here';
 function layoutHS(){hs.innerHTML='';hereB.innerHTML='';var s=spots[cur];if(!s)return;sizeStage();
  zonesOf(s).forEach(function(z){var list=spots[z.go]?doorsAt(z.go):[],b=el('button','zone'+(cur===hubK?' area':rooms()[z.go]?'':' soft'),hs);b.type='button';b.style.left=z.x+'%';b.style.top=z.y+'%';b.style.width=z.w+'%';b.style.height=z.h+'%';
   var t=el('span','sign',b);t.textContent=z.label;if(z.lift){var up=z.lift*SH/100*(portrait()?.45:1);t.style.top=(-10-up)+'px';t.classList.add('up');t.style.setProperty('--up',up+'px')}t.style.setProperty('--sw',Math.max(138,z.w*SW/100+26)+'px');if(list.length){var sm=el('small',null,t);list.forEach(function(d){el('div',null,sm).textContent=d.label})}
   b.setAttribute('aria-label',z.label+(list.length?': '+list.map(function(d){return d.label}).join(', '):''));
   b.onclick=function(e){act(z,e)};
   var q=el('button',null,hereB);q.type='button';q.textContent=z.label;q.onclick=function(e){act(z,e)}});hereB.classList.toggle('many',hereB.children.length>3)}
 /* push the camera through a door, then open the room behind it */
 function enterDoor(k,z,og,args){if(busy)return;busy=true;moving(true);snd('thunk');
  var x=z?(pan+(z.x+z.w/2)*SW/100):innerWidth/2,y=z?(SY+(z.y+z.h*.5)*SH/100):innerHeight/2;cam.style.transformOrigin=x+'px '+y+'px';
  if(z)setPan(innerWidth/2-SW*(z.x+z.w/2)/100,true);
  setTimeout(function(){og.apply(null,args)},calm||!animOn()?0:330);
  fx(cam,[{transform:'scale(1)',filter:'blur(0)'},{transform:'scale(2.5)',filter:'blur(3px)'}],{duration:620,easing:'cubic-bezier(.55,0,.9,.6)',fill:'forwards'}).then(function(){setTimeout(function(){busy=false;moving(false);cam.style.transformOrigin='';if(cam.getAnimations)cam.getAnimations().forEach(function(a){if(a.playState==='finished')a.cancel()})},260)})}
 function act(z,e){var api=W.__wink&&W.__wink.api;var g=z.go;
  if(spots[g]){goSpot(g);return}
  if(/^wall:/.test(g)){showPicker(g.slice(5),z.label,e);return}
  if(!api)return;if(g==='openpaper'){if(api.openPaper)api.openPaper();return}if(g==='hub'){showHub();return}if(g==='contact'){showCard();return}if(g==='bar')api.goBar();else if(rooms()[g])api.goRoom(g)}

 /* business card on the bar: real contact details only */
 var card=el('div','bcard',document.body);card.innerHTML='<button type="button" class="x" aria-label="Close">&times;</button><b>WiNK Industries</b><span>Westbrook, Maine</span><a href="mailto:winkindustries207@gmail.com">winkindustries207@gmail.com</a><button type="button" class="q">Request a quote</button>';
 card.querySelector('.x').onclick=function(e){e.stopPropagation();card.classList.remove('on')};
 card.querySelector('.q').onclick=function(e){e.stopPropagation();card.classList.remove('on');var a=W.__wink&&W.__wink.api;if(a)a.goRoom('studio')};
 function showCard(){card.classList.add('on')}
 function showPicker(side,label,e){var R=rooms(),keys=Object.keys(R).filter(function(k){return R[k].wall===side});picker.innerHTML='';var h=el('p',null,picker);h.textContent=label;
  keys.forEach(function(k){var b=el('button',null,picker);b.type='button';b.textContent=R[k].name;var sm=el('small',null,b);sm.textContent=R[k].tag;b.onclick=function(){hidePicker();W.__wink.api.goRoom(k)}});
  picker.classList.add('on');var x=Math.min(e.clientX,innerWidth-picker.offsetWidth-12),y=Math.min(e.clientY,innerHeight-picker.offsetHeight-110);picker.style.left=Math.max(12,x)+'px';picker.style.top=Math.max(60,y)+'px'}
 function hidePicker(){picker.classList.remove('on')}
 box.addEventListener('click',function(e){if(!e.target.closest('.picker')&&!e.target.closest('.zone'))hidePicker()});

 /* hide the plates while a room is open; bring them back on leaving (index.html calls this under the light flash) */
 var wasRoom=false;function syncRoom(){var S=W.__wink&&W.__wink.S;if(!S)return;var inRoom=S.mode==='room';if(inRoom===wasRoom)return;wasRoom=inRoom;
  box.style.transition='none';box.classList.toggle('off',inRoom);
  if(inRoom){hidePicker();hubP.classList.remove('on');VS.forEach(function(v){try{v.pause()}catch(e){}})}
  else{var pl=front.play();if(pl&&pl.catch)pl.catch(function(){});focusPan(cur,true);layoutHS();if(!front.loop)settle(cur);land();paintDir()}}
 setInterval(syncRoom,250);
 /* swipe and keys */
 var sx=null;box.addEventListener('pointerdown',function(e){sx=e.clientX});box.addEventListener('pointerup',function(e){if(!hubK&&sx!=null&&Math.abs(e.clientX-sx)>60)step(e.clientX<sx?1:-1);sx=null});
 addEventListener('keydown',function(e){if(dir.classList.contains('on')){if(e.key==='Escape')closeDir();return}if(e.winkDone||box.classList.contains('off'))return;if(!hubK&&e.key==='ArrowRight')step(1);if(!hubK&&e.key==='ArrowLeft')step(-1);if(e.key==='Escape'){skip();hidePicker();if(!busy&&hubK&&cur!==hubK&&!hubP.classList.contains('on'))goSpot(hubK);hubP.classList.remove('on')}});
 var lastP=portrait();addEventListener('resize',function(){if(portrait()!==lastP){lastP=portrait();load(front,src(spots[cur]),true)}layoutHS();focusPan(cur,true)});
 D.body.classList.add('cinema');var hint=D.getElementById('hint');if(hint)hint.textContent=hubK?(portrait()?'Tap a wall, the bar or a door':'Click a wall, the bar or a door'):(portrait()?'Tap the room to move · swipe for the next spot':'Click the room to move · arrows for the next spot');
 /* route the room buttons and links through the plates: rooms that live in a plate glide there */
 var routed=false,rt=setInterval(function(){var a=W.__wink&&W.__wink.api;if(!a||routed)return;routed=true;clearInterval(rt);var og=a.goRoom,ob=a.goBar;
  var spotFor=function(g){for(var k in spots){if(spots[k].room===g)return k}return null};
  var doorOf=function(g){for(var k in spots){var zs=spots[k].zones||[];for(var i=0;i<zs.length;i++)if(zs[i].go===g)return{k:k,z:zs[i]}}return null};
  /* any menu entry, from anywhere: glide to its wall, then go through its door */
  a.goRoom=function(k,f){closeDir();if(busy)return;var args=arguments;if(box.classList.contains('off')){var home=doorOf(k);
     if(spotFor(k)){a.leave();setTimeout(function(){a.goRoom(k)},380);return}
     if(home&&home.k!==cur){cur=home.k;var n=front;load(n,src(spots[cur]),true).then(function(){if(!wasRoom)layoutHS();else n.pause()});where.textContent=spots[cur].label||'';box.classList.toggle('away',cur!==hubK);poster(cur)}
     return og.apply(null,args)}
   var sp=spotFor(k);if(sp){if(cur===sp)arrive(sp);else goSpot(sp);return}
   var d=doorOf(k);depart();if(!d||d.k===cur){enterDoor(k,d&&d.z,og,args);return}
   goSpot(d.k).then(function(){setTimeout(function(){if(!busy&&cur===d.k)enterDoor(k,d.z,og,args)},260)})};
  a.goBar=function(){closeDir();var sp=spotFor('bar');if(!sp)return ob.apply(null,arguments);if(box.classList.contains('off')){a.leave();setTimeout(function(){a.goBar()},380);return}if(cur===sp)arrive(sp);else goSpot(sp)};
  a.home=function(){closeDir();if(box.classList.contains('off')){a.leave();setTimeout(a.home,380);return}goSpot(hubK||order[0])};
  var ol=a.leave;a.leave=function(){if(!box.classList.contains('off')&&panelOpen){var up=null;for(var m in moves){var s=m.split('>');if(s[0]===cur&&(!up||s[1]!==hubK))up=s[1]}goSpot(up||hubK||order[0]);return}ol.apply(null,arguments)};
  a.cineSync=syncRoom;layoutHS();buildDir()},50);
 /* the directory: every door in the building, one tap away, grouped by where it is */
 var dir=el('div',null,box.parentNode);dir.id='dir';dir.setAttribute('role','dialog');dir.setAttribute('aria-modal','true');dir.setAttribute('aria-label','Where do you want to go?');
 var wt=el('button',null,box.parentNode);wt.id='whereto';wt.type='button';wt.textContent='Where do you want to go?';wt.onclick=openDir;
 var doorsB=D.createElement('button');doorsB.id='doorsB';doorsB.className='tbtn';doorsB.type='button';doorsB.textContent='All doors';doorsB.onclick=openDir;if(tools)tools.insertBefore(doorsB,tools.firstChild);
 var opener=null;
 function openDir(){if(busy)return;opener=D.activeElement;paintDir();dir.classList.add('on');var f=dir.querySelector('.d');if(f)f.focus({preventScroll:true})}
 function closeDir(){if(!dir||!dir.classList.contains('on'))return;dir.classList.remove('on');if(opener&&opener.focus)opener.focus({preventScroll:true})}
 dir.addEventListener('click',function(e){if(e.target===dir||e.target.classList.contains('in'))closeDir()});
 function groups(){var used={},g=[],R=rooms();['left','bar','right'].forEach(function(s){if(!spots[s])return;var it=s==='bar'?[{go:'bar',label:'The Bar',tag:'The Garezette'}]:doorsAt(s).map(function(z){used[z.go]=1;return{go:z.go,label:z.label,tag:(R[z.go]||{}).tag}});g.push({t:s==='bar'?'The bar':s==='left'?'Left wall':'Right wall',it:it,s:s})});
  var bar=g.filter(function(x){return x.s==='bar'})[0]||g[0];if(bar)Object.keys(R).forEach(function(k){if(!used[k])bar.it.push({go:k,label:R[k].name,tag:R[k].tag})});return g}
 function buildDir(){var api=W.__wink.api,G=groups();dir.innerHTML='';var inn=el('div','in',dir),h=el('header',null,inn);el('h2',null,h).textContent='Where do you want to go?';var x=el('button','tbtn',h);x.type='button';x.textContent='Close';x.onclick=closeDir;
  var cols=el('div','cols',inn);G.forEach(function(g){var c=el('div','g-'+g.s,cols);el('h3',null,c).textContent=g.t;g.it.forEach(function(it){var b=el('button','d',c);b.type='button';b.dataset.go=it.go;b.appendChild(D.createTextNode(it.label));if(it.tag)el('small',null,b).textContent=it.tag;b.onclick=function(){closeDir();if(it.go==='bar')api.goBar();else api.goRoom(it.go)}})});
  var f=el('footer',null,inn),hm=el('button','tbtn',f);hm.type='button';hm.textContent='Back to the entrance';hm.onclick=function(){api.home()};f.appendChild(animB);
  /* the bottom bar, in the same three groups */
  var nav=D.getElementById('nav');if(nav){var chips={};[].slice.call(nav.querySelectorAll('.chip')).forEach(function(c){chips[c.dataset.room]=c});nav.innerHTML='';G.forEach(function(g){var w=el('div','grp',nav);el('i',null,w).textContent=g.t;var r=el('div',null,w);g.it.forEach(function(it){if(chips[it.go])r.appendChild(chips[it.go])})})}
  var br=D.getElementById('brand');if(br)br.addEventListener('click',function(e){e.stopImmediatePropagation();api.home()},true)}
 function paintDir(){var S=W.__wink&&W.__wink.S,rk=S&&S.mode==='room'?S.curKey:(spots[cur].room||null);[].slice.call(D.querySelectorAll('#dir .d')).forEach(function(b){b.classList.toggle('on',b.dataset.go===rk)});[].slice.call(D.querySelectorAll('.chip')).forEach(function(c){c.classList.toggle('on',c.dataset.room===rk)})}
 if(spots[cur].poster){box.style.background='#000 url('+spots[cur].poster+') center/cover no-repeat'}
 load(vA,src(spots[cur]),true).then(function(){show(vA,'cut');setSpot(cur);focusPan(cur,true)});
 VS.forEach(function(v){v.addEventListener('loadedmetadata',function(){if(v===front)layoutHS()})});
}
})();
