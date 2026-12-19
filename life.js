/* =====================================================================
   LIVING OCEAN ENGINE
   - fauna: fish, schools, clownfish, turtle, rays, gulls, jellyfish, octopus
   - flora: seaweed, kelp, anemones (CSS sway)
   - waves + glints on surface scenes
   - particle canvas: seabed bubbles, diver bubbles, plankton glow, splashes
   - character rig (GSAP): legs / arm / hair / splash move independently
   - GSAP ScrollTrigger: depth parallax per layer, surface brightening
   Everything is separate components that share one ticker.
   ===================================================================== */
(()=>{
'use strict';
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0],clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,k)=>a+(b-a)*k;
const D=window.__dv||(window.__dv={x:0,y:0,w:300,flip:1,pose:'surface',act:0,f:0,depth:0,vel:0,locked:false});
const G=window.gsap;if(G&&window.ScrollTrigger)G.registerPlugin(ScrollTrigger);
let mob=innerWidth<820;
const N=n=>mob?Math.max(1,Math.round(n*.55)):n;

/* ---------------- shared SVG defs ---------------- */
document.body.insertAdjacentHTML('afterbegin',`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<linearGradient id="wvf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".62"/><stop offset=".45" stop-color="#d8f6ff" stop-opacity=".22"/><stop offset="1" stop-color="#9fe4ff" stop-opacity="0"/></linearGradient>
<radialGradient id="jgA" cx=".4" cy=".25" r=".85"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".4" stop-color="#d9b4ff" stop-opacity=".75"/><stop offset="1" stop-color="#7a4cff" stop-opacity=".35"/></radialGradient>
<radialGradient id="jgB" cx=".4" cy=".25" r=".85"><stop offset="0" stop-color="#eaffff" stop-opacity=".95"/><stop offset=".4" stop-color="#8ff0ff" stop-opacity=".7"/><stop offset="1" stop-color="#1b9bd8" stop-opacity=".3"/></radialGradient>
<radialGradient id="jgC" cx=".4" cy=".25" r=".85"><stop offset="0" stop-color="#fff0fa" stop-opacity=".95"/><stop offset=".4" stop-color="#ff9fe0" stop-opacity=".7"/><stop offset="1" stop-color="#c2379b" stop-opacity=".3"/></radialGradient>
<radialGradient id="og2" cx=".4" cy=".3"><stop offset="0" stop-color="#ffc2e0"/><stop offset="1" stop-color="#d4579f"/></radialGradient>
<linearGradient id="kg" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#0f7a64"/><stop offset="1" stop-color="#5df0c0"/></linearGradient>
<linearGradient id="sg" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#1f8f4e"/><stop offset="1" stop-color="#8be26a"/></linearGradient>
<linearGradient id="sg2" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#127a6e"/><stop offset="1" stop-color="#56e0c4"/></linearGradient>
</defs></svg>`);

/* ---------------- creature artwork (all SVG, facing right) ---------------- */
let uid=0;
const W=(vb,inner)=>`<svg viewBox="${vb}" aria-hidden="true">${inner}</svg>`;
const eye=(x,y,r=2.4)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x+.6}" cy="${y}" r="${r*.5}" fill="#0b1b33"/>`;
const ART={
 tang:(a,b)=>W('0 0 60 30',`<g class="bd"><g class="tl"><path d="M12 15L0 3Q4 15 0 27Z" fill="${b}"/></g><path d="M6 15C14 2 40 1 54 12Q59 15 54 18C40 29 14 28 6 15Z" fill="${a}"/><g class="fn"><path d="M18 6Q30-3 42 6Z" fill="${b}"/><path d="M22 24Q30 31 40 24Z" fill="${b}" opacity=".8"/></g><path d="M25 4Q22 15 25 26" stroke="#07204a" stroke-width="2.2" fill="none" opacity=".45"/><path d="M12 12Q30 8 44 11" stroke="#fff" stroke-width="1.2" fill="none" opacity=".35"/>${eye(47,12)}</g>`),
 angel:(a,b)=>W('0 0 60 46',`<g class="bd"><g class="tl"><path d="M14 23L1 9Q6 23 1 37Z" fill="${b}"/></g><g class="fn"><path d="M22 12Q28-6 42 10Z" fill="${b}"/><path d="M22 34Q28 52 42 36Z" fill="${b}"/></g><path d="M8 23C16 6 42 6 53 20Q57 23 53 26C42 40 16 40 8 23Z" fill="${a}"/><path d="M28 8Q24 23 28 38M38 9Q35 23 38 37" stroke="#08234f" stroke-width="2" fill="none" opacity=".4"/>${eye(46,19)}</g>`),
 clown:()=>{const id='c'+(uid++);return W('0 0 60 30',`<defs><clipPath id="${id}"><path d="M6 15C14 2 40 1 54 12Q59 15 54 18C40 29 14 28 6 15Z"/></clipPath></defs><g class="bd"><g class="tl"><path d="M12 15L0 4Q4 15 0 26Z" fill="#ff7a1a" stroke="#1a0d05" stroke-width="1.3"/></g><path d="M6 15C14 2 40 1 54 12Q59 15 54 18C40 29 14 28 6 15Z" fill="#ff7a1a"/><g clip-path="url(#${id})"><path d="M14 0h4v30h-4z" fill="#fff" stroke="#1a0d05" stroke-width="1"/><path d="M28 0h5v30h-5z" fill="#fff" stroke="#1a0d05" stroke-width="1"/><path d="M42 0h4v30h-4z" fill="#fff" stroke="#1a0d05" stroke-width="1"/></g><g class="fn"><path d="M18 5Q30-3 42 5Z" fill="#ff7a1a" stroke="#1a0d05" stroke-width="1.1"/></g>${eye(49,12,2.3)}</g>`)},
 fry:(a,b)=>W('0 0 30 14',`<g class="bd"><g class="tl"><path d="M6 7L0 1Q2 7 0 13Z" fill="${b}"/></g><path d="M4 7C8 1 20 0 27 5Q29 7 27 9C20 14 8 13 4 7Z" fill="${a}"/><circle cx="23" cy="5.6" r="1.2" fill="#0b1b33"/></g>`),
 glow:()=>W('0 0 56 26',`<g class="bd"><g class="tl"><path d="M11 13L0 3Q4 13 0 23Z" fill="#7cffe8"/></g><path d="M6 13C13 1 38 0 51 10Q55 13 51 16C38 26 13 25 6 13Z" fill="#46e3f0" fill-opacity=".85"/><circle class="sp" cx="20" cy="12" r="1.7" fill="#fff"/><circle class="sp" cx="29" cy="9" r="1.3" fill="#fff" style="animation-delay:-.6s"/><circle class="sp" cx="33" cy="16" r="1.5" fill="#fff" style="animation-delay:-1.1s"/><circle cx="44" cy="11" r="2.1" fill="#fff"/><circle cx="44.6" cy="11" r="1" fill="#06304a"/></g>`),
 sil:()=>W('0 0 60 30',`<g class="bd"><g class="tl"><path d="M12 15L0 3Q4 15 0 27Z" fill="#03183a"/></g><path d="M6 15C14 2 40 1 54 12Q59 15 54 18C40 29 14 28 6 15Z" fill="#03183a"/><path d="M18 6Q30-3 42 6Z" fill="#03183a"/></g>`),
 turtle:()=>W('0 0 150 96',`<g class="rf"><path d="M36 58C24 64 12 74 8 84C22 82 36 74 48 64Z" fill="#4fa07a"/></g><g class="ff2"><path d="M88 52C96 66 108 76 122 80C118 68 108 58 100 50Z" fill="#3f8d69"/></g><g class="hd"><ellipse cx="130" cy="46" rx="17" ry="11" fill="#86c99a"/><circle cx="136" cy="43" r="2.6" fill="#fff"/><circle cx="137" cy="43" r="1.3" fill="#10301f"/><path d="M142 50Q146 52 148 50" stroke="#2c6f4d" stroke-width="1.6" fill="none"/></g><path d="M24 56C26 24 62 12 90 16C112 20 126 40 120 58C100 66 46 68 24 56Z" fill="#2e8b67"/><path d="M34 56C36 32 64 22 88 25C106 29 114 42 110 56C92 61 52 62 34 56Z" fill="#3aa57b"/><path d="M46 56L52 34L72 28L90 32L100 50M52 34L60 56M72 28L74 52M90 32L84 56M74 52L60 56M74 52L84 56" stroke="#1d6a4e" stroke-width="2" fill="none" opacity=".8"/><g class="ff"><path d="M86 58C92 74 106 86 128 90C122 74 112 62 102 54Z" fill="#7ccaa0"/></g>`),
 ray:()=>W('0 0 210 110',`<g class="ray"><path class="tailr" d="M70 55Q30 58 0 54" stroke="#0a2c5c" stroke-width="2.4" fill="none"/><g class="wg"><path d="M158 51C136 22 96 4 52 2C72 22 92 38 116 50Z" fill="#0b3266"/></g><g class="wg b"><path d="M158 59C136 88 96 106 52 108C72 88 92 72 116 60Z" fill="#0b3266"/></g><path d="M206 55C180 46 136 44 96 48L66 55L96 62C136 66 180 64 206 55Z" fill="#124482"/><path d="M180 52Q150 49 110 52" stroke="#6fb4ee" stroke-width="1.4" fill="none" opacity=".5"/></g>`),
 gull:()=>W('0 0 60 30',`<g class="gull"><path class="w1" d="M31 17Q16 2 1 10Q16 11 31 21Z" fill="#fff"/><path class="w2" d="M29 17Q44 2 59 10Q44 11 29 21Z" fill="#f2fbff"/><ellipse cx="30" cy="19" rx="9" ry="3.6" fill="#fff"/><circle cx="38" cy="17.5" r="2.6" fill="#fff"/><path d="M40 17.5L44 18.6L40 19.3Z" fill="#ffb347"/></g>`),
 jelly:(g,tn)=>W('0 0 80 150',`<g class="ten"><path d="M24 58Q18 90 26 110T22 146M34 60Q30 100 38 122T34 148M46 60Q50 100 42 124T48 148M56 58Q64 92 54 112T58 146" stroke="${tn}" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".7"/><path d="M30 56Q24 76 32 92T28 114M50 56Q56 76 48 92T52 114" stroke="#fff" stroke-width="4.5" fill="none" stroke-linecap="round" opacity=".32"/></g><g class="bell"><path d="M6 58C4 20 28 6 40 6C54 6 76 20 74 58C70 64 62 56 54 62C48 66 44 58 40 62C36 58 32 66 26 62C18 56 10 64 6 58Z" fill="url(#${g})"/><ellipse cx="40" cy="36" rx="16" ry="14" fill="#fff" opacity=".18"/><path d="M18 40Q22 22 38 16" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".6"/></g>`),
 octo:()=>{let t='';const bases=[[44,78,-28],[52,82,-14],[60,84,-4],[70,86,0],[80,84,4],[88,82,14],[96,78,28],[66,84,0]];
  bases.forEach((b,i)=>{const dx=b[2];t+=`<g class="tn" style="--od:${(-i*.27).toFixed(2)}s;--ot:${(1.8+i*.17).toFixed(2)}s"><path d="M${b[0]} ${b[1]}C${b[0]+dx*.6} ${b[1]+22} ${b[0]+dx*1.4} ${b[1]+34} ${b[0]+dx*1.1} ${b[1]+58}" stroke="#d4579f" stroke-width="10" stroke-linecap="round" fill="none"/><path d="M${b[0]} ${b[1]+4}C${b[0]+dx*.6} ${b[1]+24} ${b[0]+dx*1.4} ${b[1]+36} ${b[0]+dx*1.1} ${b[1]+56}" stroke="#ffb3da" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="1 7" fill="none" opacity=".8"/></g>`});
  return W('0 0 140 150',t+`<g class="mantle"><ellipse cx="70" cy="46" rx="36" ry="40" fill="url(#og2)"/><ellipse cx="58" cy="28" rx="14" ry="9" fill="#fff" opacity=".3"/><g class="eye"><ellipse cx="55" cy="58" rx="8" ry="9" fill="#fff"/><circle cx="57" cy="59" r="4.2" fill="#2b1233"/></g><g class="eye"><ellipse cx="85" cy="58" rx="8" ry="9" fill="#fff"/><circle cx="87" cy="59" r="4.2" fill="#2b1233"/></g><path d="M60 74Q70 82 80 74" stroke="#7a2a5e" stroke-width="2.6" fill="none" stroke-linecap="round"/><circle cx="46" cy="70" r="5" fill="#ff8ab8" opacity=".5"/><circle cx="94" cy="70" r="5" fill="#ff8ab8" opacity=".5"/></g>`)},
 chipBar:()=>W('0 0 70 54',`<rect x="2" y="2" width="66" height="50" rx="9" fill="rgba(140,230,255,.16)" stroke="rgba(200,246,255,.75)" stroke-width="1.5"/><rect x="12" y="28" width="9" height="16" rx="2" fill="#aef0ff"/><rect x="26" y="18" width="9" height="26" rx="2" fill="#7fe0ff"/><rect x="40" y="24" width="9" height="20" rx="2" fill="#aef0ff"/><rect x="54" y="12" width="7" height="32" rx="2" fill="#d6fbff"/>`),
 chipLine:()=>W('0 0 70 54',`<rect x="2" y="2" width="66" height="50" rx="9" fill="rgba(140,230,255,.16)" stroke="rgba(200,246,255,.75)" stroke-width="1.5"/><path d="M10 40L22 28L33 34L46 18L60 12" stroke="#d6fbff" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="46" cy="18" r="3.4" fill="#fff"/><circle cx="60" cy="12" r="3.4" fill="#fff"/>`),
 chipDonut:()=>W('0 0 54 54',`<rect x="2" y="2" width="50" height="50" rx="9" fill="rgba(140,230,255,.16)" stroke="rgba(200,246,255,.75)" stroke-width="1.5"/><circle cx="27" cy="27" r="12" fill="none" stroke="#7fe0ff" stroke-width="7"/><path d="M27 15A12 12 0 0 1 38 22" stroke="#fff" stroke-width="7" fill="none"/>`),
 chipDots:()=>W('0 0 70 54',`<rect x="2" y="2" width="66" height="50" rx="9" fill="rgba(140,230,255,.16)" stroke="rgba(200,246,255,.75)" stroke-width="1.5"/><g fill="#d6fbff"><circle cx="16" cy="36" r="3"/><circle cx="26" cy="28" r="3"/><circle cx="33" cy="33" r="3"/><circle cx="42" cy="21" r="3"/><circle cx="52" cy="24" r="3"/><circle cx="58" cy="14" r="3"/></g>`)
};
const PAL=[['#2f9bff','#ffd23f'],['#ffd23f','#ff8a1f'],['#ff6fa0','#ffd1e1'],['#3fe0c1','#1b7f9c'],['#a07bff','#ffd23f'],['#ff8a3d','#ffe0a8'],['#4bd0ff','#ff6fa0']];
const SZ={tang:[54,27],angel:[46,36],clown:[46,23],fry:[26,12],glow:[50,23],sil:[56,28],turtle:[170,108],ray:[210,110],gull:[70,35],jelly:[64,120],octo:[130,140],chipBar:[70,54],chipLine:[70,54],chipDonut:[54,54],chipDots:[70,54]};
function fishPick(){const k=pick(['tang','tang','angel','clown','tang']);const p=pick(PAL);return[k,ART[k](p[0],p[1])]}

/* ---------------- scenes + layers ---------------- */
const scenes=$$('.scene'),S=scenes.map(el=>{
 const life=document.createElement('div');life.className='life';life.setAttribute('aria-hidden','true');
 const lyr={};['back','mid','front'].forEach(n=>{const d=document.createElement('div');d.className='lyr '+n;life.appendChild(d);lyr[n]=d});
 el.prepend(life);return{el,life,lyr,W:innerWidth,H:700,vis:false,top:0}});
function placeWaves(){[0,6].forEach(i=>{const s=S[i],sl=$('.slot',s.el);if(!sl)return;const a=sl.getBoundingClientRect(),b=s.el.getBoundingClientRect();
  s.el.style.setProperty('--wl',Math.round(a.bottom-b.top-a.height*.12-2)+'px')})}
function measure(){mob=innerWidth<820;S.forEach(s=>{s.W=s.el.clientWidth;s.H=s.el.offsetHeight});if(typeof placeWaves==='function'&&S[0].life)placeWaves()}
measure();
const LAYER={back:{sc:.62,sp:.5},mid:{sc:1,sp:1},front:{sc:1.5,sp:1.5}};
const M=()=>mob?.8:1;
function node(sc,layer,html,w,h,cls){const d=document.createElement('div');d.className='ag '+(cls||'');d.style.width=w+'px';d.style.height=h+'px';d.innerHTML=html;S[sc].lyr[layer].appendChild(d);return d}
const AG=[];     /* every moving thing */

/* a lone creature that swims left<->right, changes depth, turns or re-enters */
function solo(o){
 const L=LAYER[o.layer||'mid'],sc=S[o.sc],k=o.kind,[bw,bh]=SZ[k];
 const size=(o.size||1)*L.sc*M(),w=bw*size,h=bh*size;
 const a={t:'solo',sc:o.sc,layer:o.layer||'mid',w,h,size:1,dir:o.dir||(Math.random()<.5?1:-1),sp:(o.sp||rnd(34,70))*L.sp*M(),
  x:o.x!=null?o.x:rnd(.05,.95)*sc.W,ylo:o.ylo??.15,yhi:o.yhi??.85,ph:rnd(0,6.28),bf:rnd(1.1,2.4),amp:o.amp??rnd(3,9),
  wrap:o.wrap!=null?o.wrap:Math.random()<.5,turn:rnd(.9,1.7),ty:0,tyT:0,vx:0,vy:0,turnT:rnd(12,40),slope:o.slope??1,cap:o.cap};
 a.y=rnd(a.ylo,a.yhi)*sc.H;a.ty=a.y;a.vx=a.dir*a.sp;
 const tw=rnd(.3,.6);
 a.el=node(o.sc,a.layer,o.html||ART[k](...pick(PAL)),w,h,(o.cls||'')+' '+(k==='turtle'?'turtle':''));
 a.el.style.setProperty('--tw',tw.toFixed(2)+'s');a.el.style.setProperty('--td',(-rnd(0,1)).toFixed(2)+'s');
 AG.push(a);return a}
function stepSolo(a,dt,t,s){
 const m=a.w*.7+30,sp=a.sp*(1+.14*Math.sin(a.ph*.37+t*.21));
 a.ph+=dt*a.bf;
 a.vx+=(a.dir*sp-a.vx)*Math.min(1,dt*a.turn);                     /* smooth turn through zero */
 a.tyT-=dt;if(a.tyT<=0){a.ty=rnd(a.ylo,a.yhi)*s.H;a.tyT=rnd(5,12)}
 const want=clamp((a.ty-a.y)*.18,-sp*.4*a.slope,sp*.4*a.slope);
 a.vy+=(want-a.vy)*Math.min(1,dt*.9);
 a.x+=a.vx*dt;a.y+=(a.vy+Math.sin(a.ph)*a.amp)*dt;
 a.turnT-=dt;if(a.turnT<=0&&!a.wrap){a.dir*=-1;a.turnT=rnd(14,40)}
 if(a.dir>0&&a.x>s.W+m){if(a.wrap){a.x=-m;a.y=rnd(a.ylo,a.yhi)*s.H;a.ty=a.y}else a.dir=-1}
 else if(a.dir<0&&a.x<-m){if(a.wrap){a.x=s.W+m;a.y=rnd(a.ylo,a.yhi)*s.H;a.ty=a.y}else a.dir=1}
 draw(a,a.x,a.y,a.vx/sp,Math.atan2(a.vy,Math.abs(a.vx)+8)*57.3*(a.vx>=0?1:-1)*.9)}
function draw(a,x,y,sx,ang,extra){
 sx=clamp(sx,-1,1);if(Math.abs(sx)<.06)sx=.06*(sx<0?-1:1);
 a.el.style.transform=`translate3d(${(x-a.w/2).toFixed(1)}px,${(y-a.h/2).toFixed(1)}px,0) rotate(${ang.toFixed(1)}deg) scale(${sx.toFixed(3)},1)${extra||''}`}

/* a school: leader on a path, members follow with their own lag, wobble and speed */
function school(o){
 const L=LAYER[o.layer||'mid'],sc=S[o.sc],n=N(o.n),pal=o.pal||pick(PAL),dir=o.dir||(Math.random()<.5?1:-1);
 const size=(o.size||1)*L.sc*M(),[bw,bh]=SZ[o.kind||'fry'];
 const lead={t:'lead',dir,sp:(o.sp||rnd(48,78))*L.sp*M(),x:rnd(.1,.9)*sc.W,ylo:o.ylo??.2,yhi:o.yhi??.8,ph:rnd(0,6.28),vx:0,vy:0,ty:0,tyT:0,turn:1.1,wrap:o.wrap!=null?o.wrap:Math.random()<.6,turnT:rnd(20,45)};
 lead.y=rnd(lead.ylo,lead.yhi)*sc.H;lead.ty=lead.y;lead.vx=dir*lead.sp;
 const spread=(o.spread||90)*size/.62*(mob?.7:1)*(o.layer==='back'?.8:1);
 lead.mem=[];lead.sc=o.sc;lead.s=sc;lead.spread=spread;
 for(let i=0;i<n;i++){
  const w=bw*size*rnd(.85,1.15),h=bh*size*(w/(bw*size)),p=o.pal2?pick(o.pal2):pal;
  const m={t:'mem',w,h,ox:rnd(-.15,1)*spread,oy:rnd(-1,1)*spread*.42,ph:rnd(0,6.28),f:rnd(1.4,3.4),w2:rnd(.6,1.4),x:lead.x,y:lead.y,px:lead.x,mvx:0,sc:o.sc};
  m.el=node(o.sc,o.layer||'mid',(o.kind==='glow'?ART.glow():ART[o.kind||'fry'](p[0],p[1])),w,h,o.cls||'');
  m.el.style.setProperty('--tw',rnd(.26,.5).toFixed(2)+'s');m.el.style.setProperty('--td',(-rnd(0,1)).toFixed(2)+'s');
  m.x=lead.x-dir*m.ox;m.px=m.x;m.y=lead.y+m.oy;lead.mem.push(m)}
 AG.push(lead);return lead}
function stepSchool(l,dt,t,s){
 const m=l.spread+80,sp=l.sp*(1+.12*Math.sin(l.ph+t*.25));l.ph+=dt*.5;
 l.vx+=(l.dir*sp-l.vx)*Math.min(1,dt*l.turn);
 l.tyT-=dt;if(l.tyT<=0){l.ty=rnd(l.ylo,l.yhi)*s.H;l.tyT=rnd(5,10)}
 l.vy+=(clamp((l.ty-l.y)*.2,-sp*.35,sp*.35)-l.vy)*Math.min(1,dt*.9);
 const ox=l.x;l.x+=l.vx*dt;l.y+=l.vy*dt+Math.sin(t*.9+l.ph)*6*dt;
 l.turnT-=dt;if(l.turnT<=0&&!l.wrap){l.dir*=-1;l.turnT=rnd(20,45)}
 let sh=0;
 if(l.dir>0&&l.x>s.W+m){if(l.wrap){sh=-(l.x+m);l.x=-m;l.ty=l.y=rnd(l.ylo,l.yhi)*s.H}else l.dir=-1}
 else if(l.dir<0&&l.x<-m){if(l.wrap){sh=s.W+m-l.x;l.x=s.W+m;l.ty=l.y=rnd(l.ylo,l.yhi)*s.H}else l.dir=1}
 const ds=clamp(l.vx/sp,-1,1);
 for(const q of l.mem){
  if(sh){q.x+=sh;q.px+=sh}
  const tx=l.x-ds*q.ox+Math.sin(t*q.w2+q.ph)*9,ty=l.y+q.oy+Math.sin(t*q.f*.5+q.ph)*7;
  q.x+=(tx-q.x)*Math.min(1,dt*q.f);q.y+=(ty-q.y)*Math.min(1,dt*q.f);
  const v=(q.x-q.px)/Math.max(dt,.001);q.mvx=lerp(q.mvx,v,Math.min(1,dt*5));q.px=q.x;
  draw(q,q.x,q.y,q.mvx/(sp*.55),clamp((ty-q.y)*.4,-14,14)*(q.mvx>=0?1:-1))}}

/* clownfish & friends loitering around an anchor (anemone / coral) */
function loiter(o){
 const L=LAYER[o.layer||'mid'],a={t:'loi',sc:o.sc,ax:o.ax,ay:o.ay,rx:(o.rx||54)*M(),ry:(o.ry||22)*M(),f1:rnd(.35,.6),f2:rnd(.5,.9),ph:rnd(0,6.28),px:0,mvx:0,
  w:46*L.sc*M()*(o.size||1),h:23*L.sc*M()*(o.size||1),x:0,y:0};
 a.el=node(o.sc,o.layer||'mid',ART.clown(),a.w,a.h);a.el.style.setProperty('--tw','.3s');
 AG.push(a);return a}
function stepLoi(a,dt,t,s){
 const x=a.ax*s.W+Math.sin(t*a.f1+a.ph)*a.rx+Math.sin(t*a.f1*2.3)*a.rx*.25,y=a.ay*s.H+Math.sin(t*a.f2+a.ph*1.7)*a.ry;
 const v=(x-a.px)/Math.max(dt,.001);a.mvx=lerp(a.mvx,v,Math.min(1,dt*4));a.px=x;a.x=x;a.y=y;
 draw(a,x,y,a.mvx/(a.rx*a.f1*.7),Math.cos(t*a.f2+a.ph*1.7)*8*(a.mvx>=0?1:-1))}

/* things that drift on slow sine paths (jellyfish, data chips) */
function drift(o){
 const L=LAYER[o.layer||'mid'],[bw,bh]=SZ[o.kind],size=(o.size||1)*L.sc*M();
 const a={t:'drift',sc:o.sc,x0:o.x,y0:o.y,ax:o.ax||40,ay:o.ay||70,fx:rnd(.08,.16),fy:rnd(.16,.3),ph:rnd(0,6.28),w:bw*size,h:bh*size,rot:o.rot||4};
 a.el=node(o.sc,o.layer||'mid',o.html,a.w,a.h,o.cls);
 if(o.cls&&o.cls.includes('jf')){a.el.style.setProperty('--jp',rnd(2.4,3.6).toFixed(2)+'s');a.el.style.setProperty('--jd',(-rnd(0,3)).toFixed(2)+'s')}
 AG.push(a);return a}
function stepDrift(a,dt,t,s){
 const x=a.x0*s.W+Math.sin(t*a.fx+a.ph)*a.ax,y=a.y0*s.H+Math.sin(t*a.fy+a.ph*1.3)*a.ay+Math.sin(t*a.fy*2.1)*a.ay*.18;
 a.el.style.transform=`translate3d(${(x-a.w/2).toFixed(1)}px,${(y-a.h/2).toFixed(1)}px,0) rotate(${(Math.sin(t*a.fx*1.7+a.ph)*a.rot).toFixed(2)}deg)`}

/* the playful octopus: jets between waypoints, flips direction, and does a somersault */
function octopus(o){
 const sc=S[o.sc],size=(o.size||1)*M(),w=SZ.octo[0]*size*.9,h=SZ.octo[1]*size*.9;
 const a={t:'octo',sc:o.sc,w,h,x:sc.W*.3,y:sc.H*.62,tx:sc.W*.12,ty:sc.H*.5,vx:0,vy:0,rot:0,sx:1,jt:rnd(0,6),next:rnd(5,9),sp:0};
 a.el=node(o.sc,'mid',ART.octo(),w,h,'octo2');AG.push(a);return a}
function stepOcto(a,dt,t,s){
 a.jt+=dt;const jet=Math.max(0,Math.sin(a.jt*1.5));        /* pulses of thrust */
 const dx=a.tx-a.x,dy=a.ty-a.y,d=Math.hypot(dx,dy)||1;
 if(d<40){a.tx=(mob?rnd(.1,.85):rnd(.04,.42))*s.W;a.ty=rnd(.14,.86)*s.H}
 const want=(40+110*jet),ax=dx/d*want,ay=dy/d*want;
 a.vx+=(ax-a.vx)*Math.min(1,dt*1.6);a.vy+=(ay-a.vy)*Math.min(1,dt*1.6);
 a.x+=a.vx*dt;a.y+=a.vy*dt;
 a.sx=lerp(a.sx,a.vx>=0?1:-1,Math.min(1,dt*3));
 a.next-=dt;if(a.next<=0&&window.gsap&&!a.spin){a.next=rnd(8,13);a.spin=1;G.to(a,{rot:360,duration:1.4,ease:'power2.inOut',onComplete:()=>{a.rot=0;a.spin=0}})}
 const tilt=clamp(a.vx*.05,-12,12)+a.rot;
 a.el.style.transform=`translate3d(${(a.x-a.w/2).toFixed(1)}px,${(a.y-a.h/2).toFixed(1)}px,0) rotate(${tilt.toFixed(1)}deg) scale(${a.sx.toFixed(3)},${(1+jet*.05).toFixed(3)})`}

/* ---------------- flora ---------------- */
function plant(type,w,h,col){
 if(type==='weed'){let b='';const n=3+(Math.random()*2|0);for(let i=0;i<n;i++){const x=6+i*(w/n),hh=h*rnd(.7,1),k=rnd(8,16);
  b+=`<path class="blade" style="--bd:${rnd(3,5.5).toFixed(2)}s;--bl:${(-rnd(0,3)).toFixed(2)}s" d="M${x} ${h}C${x-k} ${h-hh*.28} ${x+k} ${h-hh*.52} ${x} ${h-hh*.72}C${x-k*.6} ${h-hh*.88} ${x+k*.5} ${h-hh*.95} ${x+2} ${h-hh}C${x+6} ${h-hh*.9} ${x+k+4} ${h-hh*.6} ${x+4} ${h-hh*.45}C${x-k*.4} ${h-hh*.25} ${x+k} ${h-hh*.1} ${x+5} ${h}Z" fill="url(#${col})"/>`}
  return `<svg class="sw" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" style="--sd:${rnd(4.5,7).toFixed(2)}s;--sl:${(-rnd(0,4)).toFixed(2)}s;--sa:${rnd(3,7).toFixed(1)}deg">${b}</svg>`}
 if(type==='kelp'){let b='';const n=2+(Math.random()*2|0);for(let i=0;i<n;i++){const x=10+i*(w/n),hh=h*rnd(.75,1);
  b+=`<path class="blade" style="--bd:${rnd(4,7).toFixed(2)}s;--bl:${(-rnd(0,3)).toFixed(2)}s" d="M${x} ${h}C${x-14} ${h-hh*.3} ${x+14} ${h-hh*.5} ${x} ${h-hh*.7}C${x-12} ${h-hh*.85} ${x+8} ${h-hh*.95} ${x+1} ${h-hh}C${x+10} ${h-hh*.9} ${x+18} ${h-hh*.6} ${x+6} ${h-hh*.45}C${x-8} ${h-hh*.25} ${x+10} ${h-hh*.1} ${x+6} ${h}Z" fill="url(#kg)"/><circle class="sp" cx="${x+1}" cy="${h-hh}" r="3.6" fill="#b8fff0" style="animation-delay:-${rnd(0,2).toFixed(1)}s"/>`}
  return `<svg class="sw" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" style="--sd:${rnd(5,8).toFixed(2)}s;--sl:${(-rnd(0,4)).toFixed(2)}s;--sa:${rnd(2,5).toFixed(1)}deg">${b}</svg>`}
 /* anemone */
 let t='';const n=17;for(let i=0;i<n;i++){const a=(-80+160*i/(n-1))*Math.PI/180,L=h*.5*rnd(.8,1.1),x0=w/2+Math.sin(a)*w*.18,y0=h*.62;
  const x1=w/2+Math.sin(a)*(w*.18+L*.9),y1=y0-Math.cos(a)*L;
  t+=`<g class="tent" style="--bd:${rnd(2,3.4).toFixed(2)}s;--bl:${(-rnd(0,3)).toFixed(2)}s"><path d="M${x0} ${y0}Q${(x0+x1)/2+rnd(-6,6)} ${(y0+y1)/2} ${x1} ${y1}" stroke="${col}" stroke-width="4.4" stroke-linecap="round" fill="none"/><circle cx="${x1}" cy="${y1}" r="3.6" fill="#ffe9f4"/></g>`}
 return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><path d="M${w*.34} ${h}Q${w*.3} ${h*.78} ${w*.38} ${h*.62}L${w*.62} ${h*.62}Q${w*.7} ${h*.78} ${w*.66} ${h}Z" fill="#9b3f78"/>${t}</svg>`}
function flora(i,items){
 const box=document.createElement('div');box.className='flora';box.setAttribute('aria-hidden','true');
 items.forEach(([type,x,w,h,col])=>{if(mob&&Math.random()<.35)return;const wrap=document.createElement('div');wrap.style.cssText=`position:absolute;bottom:-2px;left:${x}%;width:${w}px;height:${h}px;transform:translateX(-50%)`;
  wrap.innerHTML=plant(type,w,h,col);const sv=wrap.firstChild;sv.style.left='0';box.appendChild(wrap)});
 S[i].el.insertBefore(box,S[i].life.nextSibling)}

/* ---------------- waves + glints (surface scenes) ---------------- */
function waves(i,wl){
 const el=S[i].el;
 const path=(amp,ph)=>{let d=`M0 ${40+ph}`;for(let k=0;k<8;k++){d+=`Q${k*300+150} ${40+ph+(k%2?amp:-amp)} ${k*300+300} ${40+ph}`}return d+'V120H0Z'};
 const sky=document.createElement('div');sky.className='sky';
 const wv=document.createElement('div');wv.className='waves';
 wv.innerHTML=`<svg class="w1" viewBox="0 0 2400 120" preserveAspectRatio="none"><path d="${path(34,0)}" fill="url(#wvf)"/></svg><svg class="w2" viewBox="0 0 2400 120" preserveAspectRatio="none"><path d="${path(26,6)}" fill="url(#wvf)"/></svg><svg class="w3" viewBox="0 0 2400 120" preserveAspectRatio="none"><path d="${path(18,10)}" fill="url(#wvf)"/></svg>`;
 const gl=document.createElement('div');gl.className='glints';
 for(let k=0;k<(mob?9:18);k++){const g=document.createElement('i');g.style.cssText=`left:${rnd(2,96).toFixed(1)}%;top:${rnd(4,120).toFixed(0)}px;width:${rnd(20,70).toFixed(0)}px;--gd:${rnd(2,4.5).toFixed(2)}s;--gl:${(-rnd(0,4)).toFixed(2)}s`;gl.appendChild(g)}
 el.prepend(sky,wv,gl)}

/* ---------------- populate every scene ---------------- */
function populate(){
 const R=Math.random;
 /* 1 OCEAN SURFACE: waves, gulls, glints, a few small fish below the waterline */
 waves(0,'66%');
 for(let k=0;k<N(3);k++)solo({sc:0,layer:k?'back':'mid',kind:'gull',ylo:.03,yhi:.3,sp:rnd(34,58),wrap:true,slope:.4,amp:7,size:rnd(.8,1.2)});
 school({sc:0,layer:'mid',n:9,kind:'fry',pal:['#bfeaff','#7fd0ff'],ylo:.78,yhi:.92,sp:46,size:.9});
 solo({sc:0,layer:'back',kind:'tang',ylo:.8,yhi:.95,size:.9});
 /* 2 SHALLOW REEF: tropical schools, singles, clownfish around the coral, seaweed, seabed bubbles */
 flora(1,[['weed',6,46,200,'sg'],['weed',18,40,150,'sg2'],['weed',34,44,190,'sg'],['weed',54,40,140,'sg2'],['weed',71,46,210,'sg'],['weed',88,42,170,'sg2'],['weed',96,40,130,'sg']]);
 school({sc:1,layer:'mid',n:12,kind:'tang',pal:['#2f9bff','#ffd23f'],ylo:.18,yhi:.72,sp:62,size:1});
 school({sc:1,layer:'back',n:10,kind:'fry',pal:['#7be6ff','#3a9dff'],ylo:.2,yhi:.8,sp:50,size:1.1});
 [['angel',.3,.7],['tang',.2,.8],['clown',.4,.85]].forEach(([k,a,b],i)=>solo({sc:1,layer:'mid',kind:k,ylo:a,yhi:b,dir:i%2?-1:1}));
 solo({sc:1,layer:'back',kind:'angel',ylo:.25,yhi:.7,dir:-1});solo({sc:1,layer:'back',kind:'tang',ylo:.3,yhi:.75,dir:1});
 solo({sc:1,layer:'front',kind:'tang',ylo:.03,yhi:.09,sp:55,wrap:true,dir:1});solo({sc:1,layer:'front',kind:'angel',ylo:.93,yhi:.97,sp:48,wrap:true,dir:-1});
 loiter({sc:1,ax:.2,ay:.9,rx:60,ry:20});loiter({sc:1,ax:.76,ay:.91,rx:64,ry:22});
 /* 3 CORAL GARDEN: turtle, schools around the cards (behind glass), anemones + clownfish, a distant ray */
 flora(2,[['weed',4,42,170,'sg2'],['anem',16,110,100,'#ff7fb7'],['weed',31,40,150,'sg'],['weed',60,40,160,'sg2'],['anem',74,120,110,'#c58bff'],['weed',92,44,190,'sg'],['weed',98,36,130,'sg2']]);
 solo({sc:2,layer:'back',kind:'turtle',ylo:.18,yhi:.34,sp:24,dir:1,wrap:true,x:S[2].W*.15,slope:.5,amp:5,size:2.1,cls:''});
 solo({sc:2,layer:'back',kind:'ray',ylo:.5,yhi:.68,sp:18,dir:-1,wrap:true,slope:.3,amp:3,size:.8});
 school({sc:2,layer:'mid',n:13,kind:'tang',pal:['#ff8a3d','#ffe0a8'],ylo:.1,yhi:.9,sp:58,size:.95});
 school({sc:2,layer:'back',n:9,kind:'fry',pal:['#ffd23f','#ff9a2e'],ylo:.15,yhi:.85,sp:46,size:1.15});
 [['angel',.1,.9],['tang',.2,.8],['clown',.2,.9]].forEach(([k,a,b],i)=>solo({sc:2,layer:'mid',kind:k,ylo:a,yhi:b,dir:i%2?1:-1}));
 solo({sc:2,layer:'front',kind:'tang',ylo:.02,yhi:.07,sp:60,wrap:true,dir:-1});
 loiter({sc:2,ax:.145,ay:.91,rx:46,ry:18});loiter({sc:2,ax:.74,ay:.92,rx:48,ry:18});
 /* 4 DEEP OCEAN: glowing jellyfish, data viz chips, dark silhouettes */
 const jl=[['jgA',.07,.2,1.05,'#d9b4ff','mid'],['jgB',.88,.42,.8,'#8ff0ff','mid'],['jgC',.5,.12,.6,'#ffb3ea','back'],['jgB',.2,.72,.7,'#8ff0ff','back'],['jgA',.78,.8,.9,'#d9b4ff','mid']];
 jl.slice(0,N(5)).forEach(([g,x,y,s,tn,ly])=>drift({sc:3,layer:ly,kind:'jelly',x,y,ax:rnd(24,50),ay:rnd(50,90),size:s*1.25,html:ART.jelly(g,tn),cls:'jf',rot:5}));
 [['chipBar',.36,.1],['chipLine',.27,.66],['chipDonut',.07,.5],['chipDots',.17,.9]].slice(0,N(4)).forEach(([k,x,y],i)=>drift({sc:3,layer:'mid',kind:k,x,y,ax:30,ay:36,size:1.1,html:ART[k](),cls:'chip',rot:7}));
 for(let k=0;k<N(4);k++)solo({sc:3,layer:'back',kind:'sil',ylo:.1,yhi:.9,sp:rnd(22,36),size:rnd(.9,1.5),cls:'sil'});
 solo({sc:3,layer:'back',kind:'ray',ylo:.55,yhi:.75,sp:15,dir:1,wrap:true,size:.9,slope:.3,amp:3});
 /* 5 RESEARCH CAVE: glowing fish, kelp */
 flora(4,[['kelp',5,44,230,'kg'],['kelp',15,40,170,'kg'],['kelp',45,40,150,'kg'],['kelp',80,44,220,'kg'],['kelp',94,40,180,'kg']]);
 school({sc:4,layer:'mid',n:7,kind:'glow',cls:'glowfish',ylo:.15,yhi:.85,sp:44,size:1,spread:80});
 solo({sc:4,layer:'mid',kind:'glow',cls:'glowfish',ylo:.2,yhi:.8,sp:30,dir:1});solo({sc:4,layer:'back',kind:'glow',cls:'glowfish',ylo:.3,yhi:.9,sp:26,dir:-1,size:1.2});
 /* 6 CREATIVE LAGOON: colourful fish, a playful octopus */
 flora(5,[['weed',6,44,160,'sg'],['anem',24,100,96,'#ff9ccf'],['weed',46,40,140,'sg2'],['weed',66,44,170,'sg'],['anem',84,110,100,'#9be7ff'],['weed',97,38,150,'sg2']]);
 school({sc:5,layer:'mid',n:8,kind:'tang',pal:['#ff6fa0','#ffd1e1'],ylo:.1,yhi:.85,sp:54,size:.9});
 [['tang',.15,.9],['angel',.2,.85],['clown',.1,.9],['tang',.3,.8]].forEach(([k,a,b],i)=>solo({sc:5,layer:i<3?'mid':'back',kind:k,ylo:a,yhi:b,dir:i%2?-1:1}));
 solo({sc:5,layer:'front',kind:'angel',ylo:.03,yhi:.08,sp:52,wrap:true,dir:1});
 loiter({sc:5,ax:.25,ay:.92,rx:44,ry:16});
 octopus({sc:5,size:1.05});
 /* 7 CONTACT SURFACE: waves, gulls, glints, fry near the surface */
 waves(6,'30%');
 for(let k=0;k<N(2);k++)solo({sc:6,layer:k?'back':'mid',kind:'gull',ylo:.03,yhi:.2,sp:rnd(36,58),wrap:true,slope:.4,amp:6,size:rnd(.8,1.1)});
 school({sc:6,layer:'mid',n:8,kind:'fry',pal:['#d8f6ff','#9fe0ff'],ylo:.55,yhi:.9,sp:44,size:.95});
}
populate();placeWaves();

/* seabed bubble vents (x = fraction of scene width) */
const VENTS={1:[.12,.46,.83],2:[.18,.52,.88],4:[.07,.46,.9],5:[.25,.62,.9]};

/* ---------------- particle canvas ---------------- */
const cv=document.createElement('canvas');cv.id='fxl';document.body.insertBefore(cv,$('#diver'));
const cx=cv.getContext('2d');let CW=innerWidth,CH=innerHeight,DPR=1;
function sizeFx(){DPR=Math.min(devicePixelRatio||1,2);CW=innerWidth;CH=innerHeight;cv.width=CW*DPR;cv.height=CH*DPR;cx.setTransform(DPR,0,0,DPR,0,0)}sizeFx();
function glowSprite(col){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,col+'1)');r.addColorStop(.25,col+'.55)');r.addColorStop(1,col+'0)');g.fillStyle=r;g.fillRect(0,0,64,64);return c}
const GS=[glowSprite('rgba(120,255,235,'),glowSprite('rgba(150,200,255,'),glowSprite('rgba(255,160,235,')];
const P=[];const MAXP=mob?170:300;
const Y0=()=>window.scrollY||document.documentElement.scrollTop||0;
function bubble(x,yw,r,vy,life){if(P.length<MAXP)P.push({t:'b',x,y:yw,vx:rnd(-5,5),vy:-vy,r,ph:rnd(0,6.28),life,max:life})}
function drop(x,yw,vx,vy){if(P.length<MAXP+60)P.push({t:'d',x,y:yw,vx,vy,r:rnd(1.2,3),life:rnd(.7,1.3),max:1.2})}
function splash(x,yw,n,power){for(let i=0;i<n;i++){const a=rnd(-Math.PI*.95,-Math.PI*.05),v=rnd(80,power||340);drop(x+rnd(-30,30),yw,Math.cos(a)*v*.8,Math.sin(a)*v)}
 for(let i=0;i<Math.round(n/2);i++)bubble(x+rnd(-50,50),yw+rnd(0,50),rnd(1.5,5),rnd(40,100),rnd(2,4))}
window.__life={splash,bubble};
const motes=[];for(let i=0;i<(mob?18:42);i++)motes.push({x:rnd(0,CW),y:rnd(0,CH),r:rnd(.6,1.8),vx:rnd(-6,6),vy:rnd(-5,3),z:rnd(.3,1),ph:rnd(0,6.28)});
let vTimer=[0,0,0,0,0,0,0],dTimer=0,gTimer=0,sTimer=0;
function stepFx(dt,t){
 const sy=Y0();cx.clearRect(0,0,CW,CH);
 /* seabed vents */
 S.forEach((s,i)=>{if(!s.vis||!VENTS[i])return;const r=s.el.getBoundingClientRect();vTimer[i]-=dt;
  if(vTimer[i]<=0){vTimer[i]=rnd(.22,.5);const xs=VENTS[i];bubble(r.left+pick(xs)*s.W+rnd(-12,12),sy+r.bottom-30,rnd(1.4,4.8),rnd(34,70),rnd(4,6.5))}});
 /* the diver's breath */
 dTimer-=dt;
 if(D.pose==='swim'&&dTimer<=0&&!D.locked){dTimer=rnd(.16,.34)/(1+Math.min(Math.abs(D.vel)*.05,1.6));const rig=$('#diver .rig.sw');
  if(rig){const b=rig.getBoundingClientRect(),dir=D.flip>=0?1:-1;if(b.width>20)bubble(b.left+b.width*(.5+dir*.4),sy+b.top+b.height*.4,rnd(1.2,3.6),rnd(36,70),rnd(2,3.4))}}
 sTimer-=dt;
 if(D.pose==='surface'&&sTimer<=0&&!D.locked){sTimer=rnd(.5,1.1);const rig=$('#diver .rig.surf');
  if(rig){const b=rig.getBoundingClientRect();if(b.width>20)for(let k=0;k<3;k++)drop(b.left+b.width*rnd(.15,.85),sy+b.top+b.height*.86,rnd(-30,30),-rnd(90,190))}}
 /* bioluminescent plankton, denser with depth */
 gTimer-=dt;const want=clamp((D.depth-10)*2.4,0,(mob?36:70)*(document.documentElement.classList.contains('lite')?.45:1));
 let gc=0;for(const p of P)if(p.t==='g')gc++;
 if(gc<want&&gTimer<=0){gTimer=.12;P.push({t:'g',x:rnd(0,CW),y:sy+rnd(0,CH),vx:rnd(-9,9),vy:rnd(-12,4),r:rnd(3,8),ph:rnd(0,6.28),life:rnd(8,14),max:12,c:(Math.random()*3)|0})}
 /* motes (dust in the light) */
 cx.fillStyle='rgba(235,250,255,.38)';
 for(const m of motes){m.x+=(m.vx+Math.sin(t*.5+m.ph)*4)*dt*m.z;m.y+=(m.vy-D.vel*14*m.z)*dt*m.z;if(m.x<-5)m.x=CW+5;if(m.x>CW+5)m.x=-5;if(m.y<-5)m.y=CH+5;if(m.y>CH+5)m.y=-5;
  cx.globalAlpha=.22+.2*m.z;cx.beginPath();cx.arc(m.x,m.y,m.r*m.z+.3,0,6.283);cx.fill()}
 cx.globalAlpha=1;
 for(let i=P.length-1;i>=0;i--){const p=P[i];p.life-=dt;const ys=p.y-sy;
  if(p.life<=0||ys<-60||ys>CH+120){P.splice(i,1);continue}
  if(p.t==='b'){p.ph+=dt*2.2;p.x+=(p.vx+Math.sin(p.ph)*9)*dt;p.y+=p.vy*dt;p.r+=dt*.25;
   const a=Math.min(1,p.life*1.5,(p.max-p.life)*4);cx.globalAlpha=a*.9;cx.strokeStyle='rgba(225,248,255,.85)';cx.fillStyle='rgba(255,255,255,.1)';cx.lineWidth=1.2;
   cx.beginPath();cx.arc(p.x,ys,p.r,0,6.283);cx.fill();cx.stroke();cx.fillStyle='rgba(255,255,255,.8)';cx.beginPath();cx.arc(p.x-p.r*.3,ys-p.r*.3,Math.max(.6,p.r*.22),0,6.283);cx.fill()}
  else if(p.t==='d'){p.vy+=620*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;cx.globalAlpha=clamp(p.life*1.6,0,1);cx.fillStyle='#eafaff';cx.beginPath();cx.arc(p.x,ys,p.r,0,6.283);cx.fill()}
  else{p.ph+=dt*1.7;p.x+=p.vx*dt;p.y+=p.vy*dt;const a=clamp(Math.min(p.life,p.max-p.life)*.8,0,1)*(.45+.55*Math.sin(p.ph));
   cx.globalCompositeOperation='lighter';cx.globalAlpha=a;const s=p.r*5;cx.drawImage(GS[p.c],p.x-s/2,ys-s/2,s,s);cx.globalCompositeOperation='source-over'}}
 cx.globalAlpha=1}

/* ---------------- character rig (GSAP) ---------------- */
const RIG={};
function buildRig(){
 if(!G)return;
 const sw=$('#diver .rig.sw'),sf=$('#diver .rig.surf');if(!sw||!sf)return;
 const L=(r,k)=>$(`[data-l=${k}]`,r),all=[];
 const ye=(t,v,o)=>{const x=G.fromTo(t,v[0],Object.assign({},v[1],{repeat:-1,yoyo:true,ease:'sine.inOut'},o||{}));all.push(x);return x};
 G.set(L(sw,'legs'),{transformOrigin:'49.4% 66.3%'});G.set(L(sw,'arm'),{transformOrigin:'71.2% 77.6%'});G.set(L(sw,'hair'),{transformOrigin:'82.8% 20.4%'});G.set(L(sw,'body'),{transformOrigin:'60% 50%'});
 ye(L(sw,'legs'),[{rotation:-9},{rotation:11,duration:.55}]);
 RIG.makeArm=()=>{RIG.arm=ye(L(sw,'arm'),[{rotation:-12},{rotation:16,duration:.85}]);RIG.arm.progress(.35)};RIG.makeArm();
 ye(L(sw,'hair'),[{rotation:-3,skewY:-2},{rotation:4,skewY:2,duration:1.15}]);
 ye(L(sw,'body'),[{skewY:-1.2,rotation:-.8},{skewY:1.2,rotation:.8,duration:.55}]);
 ye(sw,[{rotation:-2.2,yPercent:-2.5},{rotation:2.4,yPercent:2.5,duration:1.25}]);
 G.set(L(sf,'hair'),{transformOrigin:'47.5% 31.7%'});G.set(L(sf,'splash'),{transformOrigin:'50% 100%'});
 ye(L(sf,'hair'),[{rotation:-3.5,skewY:-2.5},{rotation:4.2,skewY:2.5,duration:1.7}]);
 ye(L(sf,'splash'),[{scaleY:.93,scaleX:.985},{scaleY:1.07,scaleX:1.03,duration:1.05}]);
 ye(sf,[{rotation:-1.1,yPercent:-1.6},{rotation:1.1,yPercent:1.6,duration:1.9}]);
 const dv=$('#diver img.pose[data-s=dive]');if(dv)ye(dv,[{y:-4,rotation:-1.5},{y:4,rotation:1.5,duration:.7}]);
 RIG.all=all;
 RIG.point=()=>{const arm=L(sw,'arm');if(!arm||RIG.busy)return;RIG.busy=1;RIG.arm.kill();
  G.timeline({onComplete:()=>{RIG.busy=0;RIG.makeArm()}}).to(arm,{rotation:-125,duration:.5,ease:'power2.out'}).to(arm,{rotation:-110,duration:.9,ease:'sine.inOut',yoyo:true,repeat:1}).to(arm,{rotation:0,duration:.5,ease:'power2.inOut'})}}
buildRig();

/* ---------------- guide: speech bubble + card cues ---------------- */
const say=document.createElement('div');say.id='say';say.setAttribute('aria-hidden','true');document.body.appendChild(say);
const MSG=['Hi! Welcome to my ocean. Dive in and explore.','These are the tools I use every day.','Tap a pearl to open a project.','My MSc dissertation lives down here.','My degrees and papers are glowing in the cave.','Two websites I developed. Have a look!','Thanks for diving in. Let\u2019s connect!'];
let sayT=0,sayHide=0;
function showSay(i,delay){clearTimeout(sayT);clearTimeout(sayHide);say.classList.remove('on');sayT=setTimeout(()=>{say.textContent=MSG[i];say.classList.add('on');sayHide=setTimeout(()=>say.classList.remove('on'),5200)},delay||700)}
function cue(list){list.forEach((el,i)=>setTimeout(()=>{el.classList.remove('cue');void el.offsetWidth;el.classList.add('cue');setTimeout(()=>el.classList.remove('cue'),1600)},i*280))}
const cueSets={2:()=>$$('#pgrid .pearl'),5:()=>$$('#sgrid .pearl'),4:()=>$$('.edu li'),1:()=>$$('.bub')};
let cueTimer=0;
$$('.edu li').forEach((li,i)=>{if(/Co-author/i.test(li.textContent)){li.classList.add('pubglow');li.style.setProperty('--pg',(i*-.8)+'s')}});
let prevAct=-1,introSeen=false;
function onAct(a){
 const fresh=prevAct===-1;prevAct=a;
 if(a===0&&fresh&&!reduce){return}               /* intro message waits for her arrival */
 showSay(a,fresh?300:650);
 clearInterval(cueTimer);
 if(cueSets[a]){setTimeout(()=>{if(D.act===a)cue(cueSets[a]())},1100);cueTimer=setInterval(()=>{if(D.act===a&&!D.locked)cue(cueSets[a]())},8500)}
 if(a===2||a===5)setTimeout(()=>{if(D.act===a&&RIG.point)RIG.point()},1500);
 if(a===6)setTimeout(()=>{const b=$('#diver').getBoundingClientRect();splash(b.left+b.width*.5,Y0()+b.top+b.height*.5,50,380)},500)}
function placeSay(){
 if(!say.classList.contains('on'))return;
 const bw=say.offsetWidth,bh=say.offsetHeight;
 let cxm=D.x+D.w*.5,top=D.act===4?D.y+D.w*.62:D.y-bh-8,sx=cxm-bw*.35;
 if(top<80&&D.act!==4){top=D.y+D.w*.08;sx=D.x+D.w*.9}      /* no headroom: speak from beside her */
 if(innerWidth<820){sx=(innerWidth-bw)/2-10;top=innerHeight-bh-18}
 const x=clamp(sx,10,innerWidth-bw-(innerWidth>820?56:44)),y=clamp(top,76,innerHeight-bh-10);
 say.style.transform=`translate3d(${x.toFixed(0)}px,${y.toFixed(0)}px,0)`}

/* ---------------- brightening toward the surface + parallax depth (ScrollTrigger) ---------------- */
const bright=document.createElement('div');bright.id='bright';document.body.insertBefore(bright,$('#diver'));
if(G&&window.ScrollTrigger){
 S.forEach((s,i)=>{
  const mk=(el,from,to)=>G.fromTo(el,{y:from},{y:to,ease:'none',scrollTrigger:{trigger:s.el,start:'top bottom',end:'bottom top',scrub:true,invalidateOnRefresh:true}});
  const k=mob?.6:1;mk(s.lyr.back,-70*k,70*k);mk(s.lyr.mid,-16*k,16*k);mk(s.lyr.front,110*k,-110*k)});
 ScrollTrigger.create({trigger:'#s7',start:'top 85%',end:'top 5%',scrub:true,onUpdate:self=>{bright.classList.toggle('on',self.progress>.01);bright.style.opacity=(self.progress*.9).toFixed(3)}});
}

/* ---------------- the one ticker ---------------- */
let T=0,last=performance.now(),slow=0,fcount=0,lite=false,acc=0,fn=0;
const HQ=/[?&]hq=1/.test(location.search);
/* lite mode: if the device averages under ~20fps for a few seconds, drop the costliest effects (never on a fast machine) */
function governor(raw){if(HQ||lite)return;fcount++;slow+=raw;if(fcount>=60){const avg=slow/fcount;fcount=0;slow=0;if(avg>45){lite=true;document.documentElement.classList.add('lite');for(let i=P.length-1;i>=0;i--)if(P[i].t==='g'&&i%2)P.splice(i,1);motes.length=Math.min(motes.length,14)}}}
function tick(){
 const now=performance.now(),raw=now-last;let dt=Math.min(.05,raw/1000);last=now;if(document.hidden)return;if(T>1.2)governor(raw);
 if(D.locked)return;
 T+=dt;
 for(const s of S){const r=s.el.getBoundingClientRect(),v=r.bottom>-250&&r.top<innerHeight+250;if(v!==s.vis){s.vis=v;s.el.classList.toggle('off',!v)}}
 acc+=dt;
 if(!lite||(fn++&1)){const d2=acc;acc=0;
 for(const a of AG){const s=S[a.sc];if(!s.vis)continue;
  if(a.t==='solo')stepSolo(a,d2,T,s);else if(a.t==='lead')stepSchool(a,d2,T,s);else if(a.t==='loi')stepLoi(a,d2,T,s);else if(a.t==='drift')stepDrift(a,d2,T,s);else if(a.t==='octo')stepOcto(a,d2,T,s)}}
 stepFx(dt,T);
 if(D.act!==prevAct)onAct(D.act);
 if(D.introDone&&!introSeen){introSeen=true;showSay(0,200);splash(D.x+D.w*.5,Y0()+D.y+D.w*.5,34,320)}
 if(RIG.all){const ts=clamp(1+Math.abs(D.vel)*.06,1,2.4);RIG.ts=lerp(RIG.ts||1,ts,.1);RIG.all.forEach(x=>x.timeScale(RIG.ts))}
 placeSay()}
if(!reduce){G?G.ticker.add(tick):(function l(){tick();requestAnimationFrame(l)})()}
else{ /* reduced motion: one still frame, no loops */
 for(let i=0;i<S.length;i++)S[i].vis=true;
 const dt=.016;for(const a of AG){const s=S[a.sc];if(a.t==='solo')stepSolo(a,dt,0,s);else if(a.t==='lead')stepSchool(a,dt,0,s);else if(a.t==='loi')stepLoi(a,dt,0,s);else if(a.t==='drift')stepDrift(a,dt,0,s);else if(a.t==='octo')stepOcto(a,dt,0,s)}
 addEventListener('scroll',()=>{if(D.act!==prevAct){prevAct=D.act;showSay(D.act,200)}},{passive:true});
}
addEventListener('resize',()=>{measure();sizeFx();if(window.ScrollTrigger)ScrollTrigger.refresh()});
addEventListener('load',()=>{measure();if(window.ScrollTrigger)ScrollTrigger.refresh()});
window.__fauna={AG,S,P,RIG};
})();
