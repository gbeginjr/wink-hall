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
  '#cine video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:opacity .55s}'+
  '#cine .hs{position:absolute;pointer-events:none}'+
  '#cine .zone{position:absolute;pointer-events:auto;background:transparent;border:0;border-radius:10px;cursor:pointer;transition:box-shadow .3s,background .3s}'+
  '#cine .zone:hover,#cine .zone:focus-visible{box-shadow:inset 0 0 0 1px rgba(255,210,160,.35);background:rgba(255,190,130,.05)}'+
  '#cine .zone span{position:absolute;left:50%;bottom:14px;transform:translateX(-50%);white-space:nowrap;font:600 11px/1 system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#f3dcc0;background:rgba(10,7,5,.62);border:1px solid rgba(255,220,180,.2);padding:7px 11px;border-radius:999px;opacity:.72;transition:opacity .3s;backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)}'+
  '#cine .zone:hover span,#cine .zone:focus-visible span{opacity:1}'+
  '#cine.moving .hs,#cine.moving .where{opacity:0;pointer-events:none}'+
  '#cine .arw{position:absolute;top:50%;transform:translateY(-50%);width:46px;height:46px;border-radius:50%;border:1px solid rgba(255,220,180,.25);background:rgba(10,7,5,.45);color:#f3dcc0;font-size:20px;cursor:pointer;backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);z-index:3}'+
  '#cine .arw.l{left:16px}#cine .arw.r{right:16px}'+
  '#cine .where{position:absolute;left:50%;top:18px;transform:translateX(-50%);font:600 11px/1 system-ui,sans-serif;letter-spacing:.24em;text-transform:uppercase;color:rgba(243,220,192,.7);transition:opacity .3s}'+
  '#cine .skipm{position:absolute;right:16px;bottom:96px;z-index:4;display:none}#cine.moving .skipm{display:block}'+
  '#cine .picker{position:absolute;z-index:5;display:none;flex-direction:column;gap:6px;padding:10px;border-radius:12px;background:rgba(10,7,5,.82);border:1px solid rgba(255,220,180,.22);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);min-width:200px}'+
  '#cine .picker.on{display:flex}#cine .picker p{margin:0 0 2px;font:600 10px/1 system-ui,sans-serif;letter-spacing:.22em;text-transform:uppercase;color:rgba(243,220,192,.6)}'+
  '#cine .picker button{text-align:left;background:rgba(40,24,12,.55);border:1px solid rgba(255,220,180,.18);border-radius:8px;color:#f3dcc0;padding:9px 12px;cursor:pointer;font:700 14px/1.15 system-ui,sans-serif;letter-spacing:.04em}'+
  '#cine .picker button small{display:block;font-weight:500;font-size:11px;opacity:.65;letter-spacing:.02em}'+
  '#cine .picker button:hover{border-color:#e0a86e}';
 var gl=D.getElementById('gl');
 var box=el('div');box.id='cine';gl.parentNode.insertBefore(box,gl.nextSibling);
 function mkV(){var v=el('video',null,box);v.muted=true;v.playsInline=true;v.setAttribute('playsinline','');v.preload='auto';v.style.opacity=0;return v}
 var vA=mkV(),vB=mkV(),vC=mkV(),VS=[vA,vB,vC],front=vA;
 var hs=el('div','hs',box),where=el('div','where',box),picker=el('div','picker',box);
 var L=el('button','arw l',box),R=el('button','arw r',box);L.type=R.type='button';L.innerHTML='&#8249;';R.innerHTML='&#8250;';L.setAttribute('aria-label','Previous spot');R.setAttribute('aria-label','Next spot');
 var skipB=el('button','tbtn skipm',box);skipB.type='button';skipB.textContent='Skip';
 /* animations toggle, next to the sound button */
 var tools=D.querySelector('.tools'),animB=D.createElement('button');animB.className='tbtn';animB.type='button';
 function paintAnim(){animB.textContent=animOn()?'Animations on':'Animations off';animB.setAttribute('aria-pressed',animOn()?'true':'false')}
 animB.onclick=function(){try{localStorage.setItem(ANIM_KEY,animOn()?'off':'on')}catch(e){}paintAnim();if(!animOn())skip()};
 paintAnim();if(tools)tools.insertBefore(animB,tools.firstChild);

 var cur=cfg.start&&spots[cfg.start]?cfg.start:order[0],busy=false,skipFlag=false,skipNow=null;
 function show(v,mode){VS.forEach(function(x){x.style.transition=mode==='cut'?'none':(mode==='quick'?'opacity .3s':'');if(x!==v)x.style.opacity=0});v.style.opacity=1;var old=front;front=v;
  if(old!==v)setTimeout(function(){if(old!==front)try{old.pause()}catch(e){}},700)}
 function other(not){return VS.filter(function(x){return x!==front&&x!==not})[0]}
 function load(v,s,loop){return new Promise(function(res){v.loop=!!loop;if(v.getAttribute('src')!==s){v.src=s}try{v.currentTime=0}catch(e){}
  var go=function(){v.removeEventListener('canplay',go);var p=v.play();if(p&&p.catch)p.catch(function(){});res()};if(v.readyState>=3)go();else v.addEventListener('canplay',go)})}
 function setSpot(k){cur=k;where.textContent=spots[k].label||'';layoutHS();prefetchNear()}
 function prefetchNear(){var seen={};Object.keys(moves).forEach(function(m){if(m.indexOf(cur+'>')===0)seen[src(moves[m])]=1});
  var i=order.indexOf(cur);[order[(i+1)%order.length],order[(i-1+order.length)%order.length]].forEach(function(k){seen[src(spots[k])]=1});
  Object.keys(seen).forEach(function(u){if(!u||D.querySelector('link[href="'+u+'"]'))return;var l=D.createElement('link');l.rel='prefetch';l.href=u;D.head.appendChild(l)})}
 /* shortest chain of move clips from a to b */
 function path(a,b){if(a===b)return[];var q=[[a]],seen={};seen[a]=1;while(q.length){var p=q.shift(),n=p[p.length-1];
  for(var m in moves){var s=m.split('>');if(s[0]!==n||seen[s[1]])continue;var np=p.concat(s[1]);if(s[1]===b)return np.slice(1);seen[s[1]]=1;q.push(np)}}return null}
 function skip(){if(busy&&skipNow){skipFlag=true;skipNow()}}
 skipB.onclick=skip;
 function cutTo(k){var n=other();return load(n,src(spots[k]),true).then(function(){show(n,animOn()?'':'cut');setSpot(k)})}
 function playMove(a,b){var mv=moves[a+'>'+b];var m=other(),n=other(m);
  n.loop=true;if(n.getAttribute('src')!==src(spots[b])){n.src=src(spots[b]);n.load()}
  return load(m,src(mv),false).then(function(){show(m,'quick');return new Promise(function(res){var done=false;function fin(){if(done)return;done=true;skipNow=null;res()}
   skipNow=fin;m.onended=fin;m.ontimeupdate=function(){if(m.duration&&m.currentTime>m.duration-.12)fin()}})})
   .then(function(){if(skipFlag)return;try{n.currentTime=0}catch(e){}var pl=n.play();if(pl&&pl.catch)pl.catch(function(){});show(n,'quick');cur=b})}
 function goSpot(k){if(busy||k===cur||!spots[k])return Promise.resolve();hidePicker();
  var p=animOn()?path(cur,k):null;
  if(!p){busy=true;return cutTo(k).then(function(){busy=false})}
  busy=true;skipFlag=false;box.classList.add('moving');where.textContent='';var chain=Promise.resolve(),from=cur;
  p.forEach(function(to){var a=from;chain=chain.then(function(){if(skipFlag)return;return playMove(a,to)});from=to});
  return chain.then(function(){box.classList.remove('moving');if(skipFlag||cur!==k){return cutTo(k)}setSpot(k)}).then(function(){busy=false})}
 function step(d){var i=order.indexOf(cur);goSpot(order[(i+d+order.length)%order.length])}
 L.onclick=function(){step(-1)};R.onclick=function(){step(1)};

 /* clickable parts of the picture, in % of the plate frame, mapped through object-fit:cover */
 function rooms(){return (W.__wink&&W.__wink.rooms)||{}}
 function layoutHS(){hs.innerHTML='';var s=spots[cur];if(!s)return;var v=front;var vw=v.videoWidth||16,vh=v.videoHeight||9;
  var sc=Math.max(innerWidth/vw,innerHeight/vh),w=vw*sc,h=vh*sc;hs.style.left=(innerWidth-w)/2+'px';hs.style.top=(innerHeight-h)/2+'px';hs.style.width=w+'px';hs.style.height=h+'px';
  var list=(portrait()&&s.zonesP)||s.zones||[];
  list.forEach(function(z){var b=el('button','zone',hs);b.type='button';b.style.left=z.x+'%';b.style.top=z.y+'%';b.style.width=z.w+'%';b.style.height=z.h+'%';
   var t=el('span',null,b);t.textContent=z.label;b.setAttribute('aria-label',z.label);
   b.onclick=function(e){act(z,e)}})}
 function act(z,e){var api=W.__wink&&W.__wink.api;var g=z.go;
  if(spots[g]){goSpot(g);return}
  if(/^wall:/.test(g)){showPicker(g.slice(5),z.label,e);return}
  if(!api)return;if(g==='bar')api.goBar();else if(rooms()[g])api.goRoom(g)}
 function showPicker(side,label,e){var R=rooms(),keys=Object.keys(R).filter(function(k){return R[k].wall===side});picker.innerHTML='';var h=el('p',null,picker);h.textContent=label;
  keys.forEach(function(k){var b=el('button',null,picker);b.type='button';b.textContent=R[k].name;var sm=el('small',null,b);sm.textContent=R[k].tag;b.onclick=function(){hidePicker();W.__wink.api.goRoom(k)}});
  picker.classList.add('on');var x=Math.min(e.clientX,innerWidth-picker.offsetWidth-12),y=Math.min(e.clientY,innerHeight-picker.offsetHeight-110);picker.style.left=Math.max(12,x)+'px';picker.style.top=Math.max(60,y)+'px'}
 function hidePicker(){picker.classList.remove('on')}
 box.addEventListener('click',function(e){if(!e.target.closest('.picker')&&!e.target.closest('.zone'))hidePicker()});

 /* hide the plates while a room is open; bring them back on leaving */
 var wasRoom=false;setInterval(function(){var S=W.__wink&&W.__wink.S;if(!S)return;var inRoom=S.mode==='room';
  if(inRoom&&!wasRoom){box.classList.add('off');hidePicker();try{front.pause()}catch(e){}}
  if(!inRoom&&wasRoom){box.classList.remove('off');var b=other();load(b,src(spots[cur]),true).then(function(){show(b);layoutHS()})}
  wasRoom=inRoom},120);
 /* swipe and keys */
 var sx=null;box.addEventListener('pointerdown',function(e){sx=e.clientX});box.addEventListener('pointerup',function(e){if(sx!=null&&Math.abs(e.clientX-sx)>60)step(e.clientX<sx?1:-1);sx=null});
 addEventListener('keydown',function(e){if(box.classList.contains('off'))return;if(e.key==='ArrowRight')step(1);if(e.key==='ArrowLeft')step(-1);if(e.key==='Escape'){skip();hidePicker()}});
 var lastP=portrait();addEventListener('resize',function(){if(portrait()!==lastP){lastP=portrait();load(front,src(spots[cur]),true)}layoutHS()});
 D.body.classList.add('cinema');var hint=D.getElementById('hint');if(hint)hint.textContent=portrait()?'Tap the room to move · swipe for the next spot':'Click the room to move · arrows for the next spot';
 if(spots[cur].poster){box.style.background='#000 url('+spots[cur].poster+') center/cover no-repeat'}
 load(vA,src(spots[cur]),true).then(function(){show(vA,'cut');setSpot(cur)});
 VS.forEach(function(v){v.addEventListener('loadedmetadata',function(){if(v===front)layoutHS()})});
}
})();
