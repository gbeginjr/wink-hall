/* WiNK Hall: cinema mode.
   When plates/plates.json lists video plates (Google Flow or Unreal renders), the hall is shown as
   looping film plates with live hotspots on top. The rooms (panels, screening room, sky room) stay as they are.
   With no plates.json, nothing here runs and the 3D hall is used. */
(function(){
'use strict';
var W=window, D=document;
function el(t,c,p){var e=D.createElement(t);if(c)e.className=c;if(p)p.appendChild(e);return e}
function portrait(){return innerWidth/innerHeight<1}
function src(o){return o&&(portrait()&&o.p?o.p:o.l)}

fetch('plates/plates.json',{cache:'no-cache'}).then(function(r){if(!r.ok)throw 0;return r.json()}).then(start).catch(function(){});

function start(cfg){
 var spots=cfg.spots||{},order=cfg.order||Object.keys(spots),moves=cfg.moves||{};
 if(!order.length)return;
 var css=el('style',null,D.head);css.textContent=
  '#cine{position:absolute;inset:0;z-index:2;background:#000;overflow:hidden;transition:opacity .5s}'+
  '#cine.off{opacity:0;pointer-events:none}'+
  '#cine video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:opacity .55s}'+
  '#cine .hs{position:absolute;pointer-events:none}'+
  '#cine .hs button{position:absolute;pointer-events:auto;background:transparent;border:0;border-radius:6px;cursor:pointer;transition:box-shadow .3s,background .3s}'+
  '#cine .hs button:hover,#cine .hs button:focus-visible{box-shadow:0 0 0 1px rgba(255,210,160,.55),0 0 40px rgba(255,170,100,.25);background:rgba(255,190,130,.06)}'+
  '#cine .hs button span{position:absolute;left:50%;bottom:calc(100% + 8px);transform:translateX(-50%);white-space:nowrap;font:600 12px/1 system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#f3dcc0;background:rgba(10,7,5,.7);padding:6px 10px;border-radius:999px;opacity:0;transition:opacity .3s}'+
  '#cine .hs button:hover span,#cine .hs button:focus-visible span{opacity:1}'+
  '#cine .arw{position:absolute;top:50%;transform:translateY(-50%);width:46px;height:46px;border-radius:50%;border:1px solid rgba(255,220,180,.25);background:rgba(10,7,5,.45);color:#f3dcc0;font-size:20px;cursor:pointer;backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)}'+
  '#cine .arw.l{left:16px}#cine .arw.r{right:16px}'+
  '#cine .where{position:absolute;left:50%;top:18px;transform:translateX(-50%);font:600 11px/1 system-ui,sans-serif;letter-spacing:.24em;text-transform:uppercase;color:rgba(243,220,192,.7)}';
 var gl=D.getElementById('gl');
 var box=el('div');box.id='cine';gl.parentNode.insertBefore(box,gl.nextSibling);
 var vA=mkV(),vB=mkV(),front=vA;
 var hs=el('div','hs',box);
 var where=el('div','where',box);
 var L=el('button','arw l',box),R=el('button','arw r',box);L.type=R.type='button';L.innerHTML='&#8249;';R.innerHTML='&#8250;';L.setAttribute('aria-label','Previous spot');R.setAttribute('aria-label','Next spot');
 var cur=cfg.start&&spots[cfg.start]?cfg.start:order[0],busy=false;
 function mkV(){var v=el('video',null,box);v.muted=true;v.playsInline=true;v.setAttribute('playsinline','');v.preload='auto';v.style.opacity=0;return v}
 function show(v){v.style.opacity=1;(v===vA?vB:vA).style.opacity=0;front=v}
 function load(v,s,loop){return new Promise(function(res){v.loop=!!loop;if(v.getAttribute('src')!==s){v.src=s}v.currentTime=0;var go=function(){v.removeEventListener('canplay',go);var p=v.play();if(p&&p.catch)p.catch(function(){});res()};if(v.readyState>=3)go();else v.addEventListener('canplay',go)})}
 function other(){return front===vA?vB:vA}
 function setSpot(k){cur=k;var s=spots[k];where.textContent=s.label||'';layoutHS();prefetchNear()}
 function prefetchNear(){var i=order.indexOf(cur);[order[(i+1)%order.length],order[(i-1+order.length)%order.length]].forEach(function(k){var u=src(spots[k]);if(D.querySelector('link[href="'+u+'"]'))return;var l=D.createElement('link');l.rel='prefetch';l.as='video';l.href=u;D.head.appendChild(l)})}
 function goSpot(k){if(busy||k===cur||!spots[k])return Promise.resolve();busy=true;hs.innerHTML='';
  var mv=moves[cur+'>'+k],b=other(),p;
  if(mv){p=load(b,src(mv),false).then(function(){show(b);return new Promise(function(r){b.onended=r})})}else p=Promise.resolve();
  return p.then(function(){var n=other();return load(n,src(spots[k]),true).then(function(){show(n)})}).then(function(){setSpot(k);busy=false})}
 function step(d){var i=order.indexOf(cur);goSpot(order[(i+d+order.length)%order.length])}
 L.onclick=function(){step(-1)};R.onclick=function(){step(1)};
 /* hotspots are given in % of the plate frame; map them through object-fit:cover */
 function layoutHS(){hs.innerHTML='';var s=spots[cur];if(!s)return;var v=front;var vw=v.videoWidth||(portrait()?9:16),vh=v.videoHeight||(portrait()?16:9);
  var sc=Math.max(innerWidth/vw,innerHeight/vh),w=vw*sc,h=vh*sc;hs.style.left=(innerWidth-w)/2+'px';hs.style.top=(innerHeight-h)/2+'px';hs.style.width=w+'px';hs.style.height=h+'px';
  var list=(portrait()&&s.doorsP)||s.doors||[];
  list.forEach(function(d){var b=el('button',null,hs);b.type='button';b.style.left=d.x+'%';b.style.top=d.y+'%';b.style.width=d.w+'%';b.style.height=d.h+'%';
   var name=d.label||(W.__wink&&d.k&&W.__wink.rooms&&W.__wink.rooms[d.k]?W.__wink.rooms[d.k].name:d.k);var t=el('span',null,b);t.textContent=name;b.setAttribute('aria-label',name);
   b.onclick=function(){enter(d)}})}
 function enter(d){if(busy)return;var api=W.__wink&&W.__wink.api;if(!api)return;
  var mv=d.clip&&moves[d.clip],p=Promise.resolve();
  if(mv){busy=true;var b=other();p=load(b,src(mv),false).then(function(){show(b);return new Promise(function(r){b.onended=r})})}
  p.then(function(){busy=false;if(d.k==='bar')api.goBar();else if(d.k==='spot')goSpot(d.to);else api.goRoom(d.k)})}
 /* hide the plates while a room is open; bring them back on leaving */
 var wasRoom=false;setInterval(function(){var S=W.__wink&&W.__wink.S;if(!S)return;var inRoom=S.mode==='room';
  if(inRoom&&!wasRoom){box.classList.add('off');front.pause()}
  if(!inRoom&&wasRoom){box.classList.remove('off');var b=other();load(b,src(spots[cur]),true).then(function(){show(b);layoutHS()})}
  wasRoom=inRoom},120);
 /* swipe and keys */
 var sx=null;box.addEventListener('pointerdown',function(e){sx=e.clientX});box.addEventListener('pointerup',function(e){if(sx!=null&&Math.abs(e.clientX-sx)>60)step(e.clientX<sx?1:-1);sx=null});
 addEventListener('keydown',function(e){if(box.classList.contains('off'))return;if(e.key==='ArrowRight')step(1);if(e.key==='ArrowLeft')step(-1)});
 var lastP=portrait();addEventListener('resize',function(){if(portrait()!==lastP){lastP=portrait();load(front,src(spots[cur]),true)}layoutHS()});
 D.body.classList.add('cinema');var hint=D.getElementById('hint');if(hint)hint.textContent=portrait()?'Swipe to move · pick a room below':'Arrows or swipe to move · pick a room below';
 if(spots[cur].poster){box.style.background='#000 url('+spots[cur].poster+') center/cover no-repeat'}
 load(vA,src(spots[cur]),true).then(function(){show(vA);setSpot(cur)});
 vA.addEventListener('loadedmetadata',layoutHS);vB.addEventListener('loadedmetadata',layoutHS);
}
})();
