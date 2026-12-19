(function(){
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
const P={
cap:'<path d="M6 24L32 11l26 13-26 13z"/><path d="M16 30v13c6 6 26 6 32 0V30"/><path class="g" d="M58 24v16"/>',
cert:'<rect x="10" y="8" width="44" height="32" rx="3"/><path d="M18 18h28M18 26h18"/><path class="g" d="M24 40l-4 15 12-6 12 6-4-15"/>',
pin:'<path d="M32 58S14 40 14 27a18 18 0 0 1 36 0c0 13-18 31-18 31z"/><circle class="g" cx="32" cy="27" r="6.5"/>',
book:'<path d="M8 12h18a6 6 0 0 1 6 6v38a6 6 0 0 0-6-6H8z"/><path d="M56 12H38a6 6 0 0 0-6 6v38a6 6 0 0 1 6-6h18z"/><path class="g" d="M14 22h12M38 22h12"/>',
code:'<path d="M22 18L7 32l15 14"/><path d="M42 18l15 14-15 14"/><path class="g" d="M37 12L27 52"/>',
lap:'<rect x="12" y="12" width="40" height="29" rx="3"/><path d="M5 50h54"/><path class="g" d="M26 22l-5 5 5 5M38 22l5 5-5 5"/>',
bulb:'<path d="M32 6a17 17 0 0 0-9 31v8h18v-8A17 17 0 0 0 32 6z"/><path class="g" d="M25 52h14M28 58h8"/>',
cup:'<path d="M19 7h26v17a13 13 0 0 1-26 0z"/><path d="M19 12H8v6a9 9 0 0 0 11 8M45 12h11v6a9 9 0 0 1-11 8"/><path class="g" d="M32 37v11M22 57h20M26 48h12"/>',
bot:'<rect x="14" y="22" width="36" height="28" rx="4"/><path d="M32 22v-9M27 11h10M8 32v10M56 32v10"/><path class="g" d="M24 34h4M36 34h4M24 43h16"/>'};
const M=[
{y:2026,tag:'Oct 2026 · Graduated',t:'MSc finished',d:'MSc Data Science and Analytics, University of Hertfordshire. Commendation, with a dissertation grade of 76% (Distinction).',c:['Commendation',['Dissertation 76% (Distinction)',1]],ic:'cap'},
{y:2025,tag:'Forage',t:'Deloitte simulation',d:'Completed the Deloitte Data Analytics Job Simulation: practical tasks in data analysis and forensic technology.',c:[['Deloitte simulation',1],'Data analysis'],ic:'cert'},
{y:2024,tag:'Oct 2024',t:'Moved to London',d:'Started the MSc at the University of Hertfordshire and became Student Representative for the cohort.',c:[['Student Representative',1],'MSc begins'],ic:'pin'},
{y:2023,tag:'B.Tech complete',t:'Papers and degree',d:'Finished the B.Tech, co-authored two papers (thyroid analysis with neural networks, injection attacks in DBMS) and earned the Certified Cyber Warrior badge.',c:[['2 co-authored papers',1],'Certified Cyber Warrior','B.Tech done'],ic:'book'},
{y:2022,tag:'TKR College',t:'Mentor and Python',d:'Mentored first-year students and completed a 6-week Python training (final assessment 80%).',c:[['Python assessment 80%',1],'Student mentor'],ic:'code'},
{y:2021,tag:'Sep 2021',t:'First internship',d:'Web Development Intern at Tech Debug Technologies, Hyderabad, working with Python, MySQL and SQL.',c:['Python','MySQL','SQL'],ic:'lap'},
{y:2019,tag:'Aug 2019',t:'B.Tech begins',d:'Started Computer Science and Engineering at TKR College of Engineering. In 2020, took part in the national-level GENOS trivia quiz at JNTUH.',c:['Computer Science','GENOS quiz 2020'],ic:'bulb'},
{y:2016,tag:'Science and essays',t:'School wins',d:'1st place at school level in Chekumuki Science Samburalu, and an Honorable Mention at the All India Essay Writing Event.',c:[['1st place, science',1],'Honorable Mention, essays'],ic:'cup'},
{y:2014,tag:'Olympiads and robotics',t:'The beginning',d:'Took part in the SOF International Mathematics Olympiad, then a Robotics Level I programme in 2015.',c:['Maths Olympiad','Robotics Level I'],ic:'bot'}];
window.__MEM={M:M,P:P};
let lb,stage,od,rail,prev,next,count,idx=-1,busy=false,opener=null,cols=[],cur=null,built=false;
const $=(s,r)=>(r||document).querySelector(s);
function build(){
 lb=document.createElement('div');lb.id='lb';lb.setAttribute('role','dialog');lb.setAttribute('aria-modal','true');lb.setAttribute('aria-label','Look back through the years');lb.setAttribute('aria-hidden','true');
 lb.innerHTML='<div class="bg"></div><div class="rays"></div><button class="x" type="button"><svg width="12" height="12" viewBox="0 0 14 14" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M2 2l10 10M12 2L2 12"/></svg>Back to today</button><div class="yr" aria-hidden="true"></div><div class="stage" aria-live="polite"></div><nav class="rail" aria-label="Jump to a year"></nav><div class="ctl"><button class="btn2 prev" type="button">↑ Closer to today</button><span class="count"></span><button class="btn2 gold next" type="button">Further back ↓</button></div>';
 document.body.appendChild(lb);
 stage=$('.stage',lb);rail=$('.rail',lb);prev=$('.prev',lb);next=$('.next',lb);count=$('.count',lb);
 const yr=$('.yr',lb);'2026'.split('').forEach(()=>{const c=document.createElement('span');c.className='col';const i=document.createElement('span');i.className='in';i.innerHTML=[0,1,2,3,4,5,6,7,8,9].map(n=>'<i>'+n+'</i>').join('');c.appendChild(i);yr.appendChild(c);cols.push(i)});
 M.forEach((m,i)=>{const b=document.createElement('button');b.type='button';b.textContent=m.y;b.setAttribute('aria-label','Go to '+m.y+': '+m.t);b.addEventListener('click',()=>go(i));rail.appendChild(b)});
 $('.x',lb).addEventListener('click',close);
 prev.addEventListener('click',()=>go(idx-1));
 next.addEventListener('click',()=>{if(idx===M.length-1)returnToday();else go(idx+1)});
 addEventListener('keydown',e=>{if(!lb.classList.contains('open'))return;
  if(e.key==='Escape'){close();return}
  if(e.key==='ArrowDown'||e.key==='ArrowRight'||e.key==='PageDown'){e.preventDefault();step(1)}
  if(e.key==='ArrowUp'||e.key==='ArrowLeft'||e.key==='PageUp'){e.preventDefault();step(-1)}
  if(e.key==='Tab'){const f=[...lb.querySelectorAll('button:not(:disabled)')];const a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}});
 let wl=0;lb.addEventListener('wheel',e=>{e.preventDefault();const n=Date.now();if(n-wl<950||Math.abs(e.deltaY)<8)return;wl=n;step(e.deltaY>0?1:-1)},{passive:false});
 let ty=null;lb.addEventListener('touchstart',e=>{ty=e.touches[0].clientY},{passive:true});
 lb.addEventListener('touchend',e=>{if(ty==null)return;const d=ty-e.changedTouches[0].clientY;ty=null;if(Math.abs(d)>50)step(d>0?1:-1)},{passive:true});
 built=true}
function step(d){if(idx===-1&&d>0){go(0);return}go(Math.max(0,Math.min(M.length-1,idx+d)))}
function setYear(y){const s=String(y);cols.forEach((c,i)=>{c.style.transform='translateY('+(-(+s[i])*1.2)+'em)';c.style.transitionDelay=reduce?'0s':(i*70)+'ms'})}
function bubbles(n){if(reduce)return;const w=innerWidth,h=innerHeight;for(let i=0;i<n;i++){const s=6+Math.random()*22,b=document.createElement('span');b.className='bub';b.style.cssText='left:'+Math.random()*w+'px;width:'+s+'px;height:'+s+'px';lb.appendChild(b);
 const a=b.animate([{transform:'translate(0,0)',opacity:.9},{transform:'translate('+(Math.random()*60-30)+'px,'+(-h-60)+'px)',opacity:0}],{duration:1100+Math.random()*1300,delay:Math.random()*250,easing:'cubic-bezier(.3,.6,.4,1)'});a.onfinish=()=>b.remove()}}
function ring(x,y){if(reduce)return;const r=document.createElement('span');r.className='ring';r.style.cssText='left:'+(x-20)+'px;top:'+(y-20)+'px;width:40px;height:40px';lb.appendChild(r);const a=r.animate([{transform:'scale(.2)',opacity:.9},{transform:'scale(14)',opacity:0}],{duration:1000,easing:'ease-out'});a.onfinish=()=>r.remove()}
function cover(){const c=document.createElement('div');c.className='cover';c.innerHTML='<h2>Let’s go back in time.</h2><p>Scroll down the years, or press the button. Each memory appears when you ask for it.</p><button class="btn2 gold go" type="button">Go back in time ↓</button>';$('.go',c).addEventListener('click',()=>go(0));return c}
function card(i){const m=M[i],c=document.createElement('article');c.className='card';
 const chips=m.c.map(x=>Array.isArray(x)?'<span class="hl">'+x[0]+'</span>':'<span>'+x+'</span>').join('');
 c.innerHTML='<svg class="ic rv2" style="--i:0" viewBox="0 0 64 64" aria-hidden="true">'+P[m.ic].replace(/<(path|circle|rect)/g,'<$1 pathLength="1"')+'</svg><span class="tag rv2" style="--i:1">'+m.tag+'</span><h3 class="rv2" style="--i:2">'+m.t+'</h3><p class="rv2" style="--i:3">'+m.d+'</p><div class="chips rv2" style="--i:4">'+chips+'</div>';return c}
function anim(el,from,to,ms,fill){if(reduce)return el.animate([{opacity:from.opacity},{opacity:to.opacity}],{duration:200,fill:'forwards'});return el.animate([from,to],{duration:ms,easing:'cubic-bezier(.2,.85,.2,1)',fill:'forwards'})}
function go(n,silent){
 if(busy||n===idx||n<-1||n>=M.length)return;busy=true;
 const dir=n>idx?1:-1,old=cur,el=n===-1?cover():card(n);
 stage.appendChild(el);cur=el;
 const inFrom={opacity:0,transform:'translateY('+(dir*46)+'px) scale('+(dir>0?.86:1.12)+')',filter:'blur(10px)'},inTo={opacity:1,transform:'none',filter:'blur(0)'};
 const outTo={opacity:0,transform:'translateY('+(-dir*46)+'px) scale('+(dir>0?1.14:.88)+')',filter:'blur(10px)'};
 if(old){anim(old,{opacity:1,transform:'none',filter:'blur(0)'},outTo,650).onfinish=()=>old.remove()}
 anim(el,inFrom,inTo,850).onfinish=()=>{busy=false};
 requestAnimationFrame(()=>el.classList.add('in'));
 idx=n;const y=n===-1?2026:M[n].y;setYear(y);
 lb.style.setProperty('--h',205+Math.max(0,n)*6);
 $('.rays',lb).style.transform='translateY('+(Math.max(0,n)*-6)+'px) scale('+(1+Math.max(0,n)*.03)+')';
 [...rail.children].forEach((b,i)=>{b.classList.toggle('on',i===n);if(i===n)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current')});
 count.textContent=n===-1?'':(n+1)+' / '+M.length;
 prev.disabled=n<=-1||n===0&&false;prev.hidden=false;prev.disabled=n<=0;
 next.textContent=n===M.length-1?'Return to today ↑':(n===-1?'Go back in time ↓':'Further back ↓');
 bubbles(n===-1?0:14);ring(innerWidth*.62,innerHeight*.5)}
function returnToday(){if(busy)return;busy=true;setYear(2026);bubbles(18);setTimeout(()=>{busy=false;close()},1000)}
function open(from,ev){
 if(!built)build();if(lb.classList.contains('open'))return;
 opener=from||null;idx=-1;busy=false;cur=null;stage.innerHTML='';
 document.documentElement.style.overflow='hidden';
 const x=ev&&ev.clientX||innerWidth/2,y=ev&&ev.clientY||innerHeight/2;
 lb.classList.add('open');lb.setAttribute('aria-hidden','false');lb.style.setProperty('--h',205);
 setYear(2026);
 if(reduce)lb.animate([{opacity:0},{opacity:1}],{duration:200});
 else lb.animate([{clipPath:'circle(0px at '+x+'px '+y+'px)'},{clipPath:'circle(150% at '+x+'px '+y+'px)'}],{duration:900,easing:'cubic-bezier(.3,.7,.2,1)'});
 busy=false;
 const cv=cover();stage.appendChild(cv);cur=cv;requestAnimationFrame(()=>cv.classList.add('in'));
 anim(cv,{opacity:0,transform:'translateY(30px) scale(.92)',filter:'blur(8px)'},{opacity:1,transform:'none',filter:'blur(0)'},850);
 [...rail.children].forEach(b=>{b.classList.remove('on');b.removeAttribute('aria-current')});
 count.textContent='';prev.disabled=true;next.textContent='Go back in time ↓';
 next.onclick=null;
 bubbles(16);
 setTimeout(()=>$('.go',cv)&&$('.go',cv).focus({preventScroll:true}),450)}
function close(){
 if(!lb||!lb.classList.contains('open')||lb.dataset.closing)return;lb.dataset.closing='1';
 const r=$('.x',lb).getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;bubbles(10);
 const done=()=>{lb.classList.remove('open');lb.setAttribute('aria-hidden','true');delete lb.dataset.closing;document.documentElement.style.overflow='';stage.innerHTML='';if(opener)opener.focus({preventScroll:true})};
 if(reduce){lb.animate([{opacity:1},{opacity:0}],{duration:200}).onfinish=done}
 else lb.animate([{clipPath:'circle(150% at '+x+'px '+y+'px)'},{clipPath:'circle(0px at '+x+'px '+y+'px)'}],{duration:750,easing:'cubic-bezier(.6,0,.3,1)'}).onfinish=done}
document.addEventListener('click',e=>{const t=e.target.closest('[data-lb]');if(t){e.preventDefault();open(t,e)}});
window.__lookback={open,close};
})();
