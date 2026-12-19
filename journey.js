(function(){
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
const mem=window.__MEM,art=document.getElementById('jt'),stage=document.getElementById('jtstage'),shell=document.getElementById('jtshell');
if(!mem||!art||!stage||!shell)return;
const M=[...mem.M].reverse(),P=mem.P,N=M.length;
const S=[[19.2,70.1,10.2],[31.0,60.2,9.6],[39.9,47.6,9.4],[44.4,32.4,9.8],[53.1,20.4,9.8],[63.7,9.6,10.2]];
const GR=[0,1,2,3,4,4,5,5,5];let first=[];GR.forEach((g,i)=>{if(first[g]==null)first[g]=i});
let idx=-1,cards,dotsEl,prv,nxt,hs=[];
S.forEach((s,g)=>{const b=document.createElement('button');b.type='button';b.className='hs';b.style.cssText='--x:'+s[0]+';--y:'+s[1]+';--d:'+s[2]+';--i:'+g;
 const lab=M[first[g]].y+(g===4?' and 2022':g===5?', 2024 and 2025':'');b.setAttribute('aria-label','Open '+lab);b.innerHTML='<span class="in"></span>';
 b.addEventListener('click',()=>sel(first[g],true));stage.appendChild(b);hs.push(b)});
stage.querySelectorAll('.hl').forEach((a,i)=>{a.style.setProperty('--i',i+6);a.insertAdjacentHTML('afterbegin','<span class="in"></span>')});
shell.innerHTML='<button class="nv p" type="button" aria-label="Earlier memory">‹</button><div class="jt-cards" aria-live="polite"></div><button class="nv n" type="button" aria-label="Later memory">›</button><div class="jt-dots"></div>';
cards=shell.querySelector('.jt-cards');dotsEl=shell.querySelector('.jt-dots');prv=shell.querySelector('.p');nxt=shell.querySelector('.n');
M.forEach((m,i)=>{const x=document.createElement('button');x.type='button';x.setAttribute('aria-label','Go to '+m.y);x.addEventListener('click',()=>sel(i,true));dotsEl.appendChild(x)});
prv.addEventListener('click',()=>sel(idx-1,true));nxt.addEventListener('click',()=>sel(idx+1,true));
function intro(){const c=document.createElement('div');c.className='jc';c.innerHTML='<span class="yp rvx" style="--k:0">2014 → 2026</span><div class="row rvx" style="--k:1"><h4>Pick a bubble</h4></div><p class="rvx" style="--k:2">Tap a year on the stairs to see what happened. Each memory opens when you click it.</p><div class="chips rvx" style="--k:3"><span class="hl2" style="cursor:pointer">Begin at 2014 →</span></div>';c.querySelector('.chips span').addEventListener('click',()=>sel(0,true));return c}
function card(i){const m=M[i],c=document.createElement('div');c.className='jc';
 const ch=m.c.map(x=>Array.isArray(x)?'<span class="hl2">'+x[0]+'</span>':'<span>'+x+'</span>').join('');
 c.innerHTML='<span class="yp rvx" style="--k:0">'+m.y+'</span><div class="row rvx" style="--k:1"><svg class="ic" viewBox="0 0 64 64" aria-hidden="true">'+P[m.ic].replace(/<(path|circle|rect)/g,'<$1 pathLength="1"')+'</svg><div><h4>'+m.t+'</h4><span class="tg">'+m.tag+'</span></div></div><p class="rvx" style="--k:2">'+m.d+'</p><div class="chips rvx" style="--k:3">'+ch+'</div>';return c}
function swap(el,dir){const old=cards.lastElementChild;cards.appendChild(el);
 if(reduce){if(old)old.remove();return}
 if(old)old.animate([{opacity:1,transform:'none',filter:'blur(0)'},{opacity:0,transform:'translateX('+(-dir*40)+'px) scale(.94)',filter:'blur(8px)'}],{duration:380,easing:'ease-in',fill:'forwards'}).onfinish=()=>old.remove();
 el.animate([{opacity:0,transform:'translateX('+(dir*50)+'px) scale(.94)',filter:'blur(8px)'},{opacity:1,transform:'none',filter:'blur(0)'}],{duration:620,easing:'cubic-bezier(.2,.85,.2,1)'})}
function pop(b){if(reduce)return;const r=b.getBoundingClientRect(),pr=stage.getBoundingClientRect();for(let k=0;k<12;k++){const s=6+Math.random()*12,e=document.createElement('span');e.className='jbub';e.style.cssText='left:'+(r.left-pr.left+r.width/2-s/2)+'px;top:'+(r.top-pr.top+r.height/2-s/2)+'px;width:'+s+'px;height:'+s+'px';stage.appendChild(e);const a=Math.random()*Math.PI*2,dist=50+Math.random()*80;e.animate([{transform:'translate(0,0) scale(.4)',opacity:1},{transform:'translate('+Math.cos(a)*dist+'px,'+(Math.sin(a)*dist-50)+'px) scale(1)',opacity:0}],{duration:800+Math.random()*600,easing:'cubic-bezier(.2,.7,.3,1)'}).onfinish=()=>e.remove()}}
function sel(n,user){if(n<0||n>=N||n===idx)return;const dir=n>idx?1:-1,g=GR[n],prevG=idx<0?-1:GR[idx];idx=n;
 swap(card(n),dir);
 hs.forEach((b,i)=>{b.classList.toggle('seen',i<=g);b.classList.remove('cur');if(i===g){void b.offsetWidth;b.classList.add('cur');b.setAttribute('aria-current','true')}else b.removeAttribute('aria-current')});
 [...dotsEl.children].forEach((x,i)=>x.classList.toggle('on',i===n));
 prv.disabled=n===0;nxt.disabled=n===N-1;
 if(g!==prevG)pop(hs[g]);
 if(user){const w=stage.parentElement;if(w.scrollWidth>w.clientWidth+4){const b=hs[g];w.scrollTo({left:b.offsetLeft-w.clientWidth/2,behavior:reduce?'auto':'smooth'})}}}
cards.appendChild(intro());prv.disabled=true;
if('IntersectionObserver' in window){new IntersectionObserver(en=>en.forEach(x=>{if(x.isIntersecting){art.classList.remove('off');art.classList.add('on');document.body.classList.add('jt-on')}else{document.body.classList.remove('jt-on');if(art.classList.contains('on')){art.classList.remove('on');art.classList.add('off')}}}),{threshold:.2}).observe(art)}else art.classList.add('on');
})();
