(function(){
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
const mem=window.__MEM;const panel=document.getElementById('jt'),path=document.getElementById('jtpath'),shell=document.getElementById('jtshell');
if(!mem||!panel||!path||!shell)return;
const M=[...mem.M].reverse(),P=mem.P,N=M.length;
const BW=12.5,AR=1.45,BH=BW*AR;let idx=-1,cards,dotsEl,prv,nxt,bubs=[];
const pts=M.map((m,i)=>({l:3.5+i*(93-BW)/(N-1),t:(100-BH)*(1-i/(N-1))}));
const ctr=pts.map(p=>[p.l+BW/2,p.t+BH/2]);
let d='M'+ctr[0][0]+' '+ctr[0][1];
for(let i=1;i<N;i++){const[a,b]=ctr[i-1],[c,e]=ctr[i],dx=(c-a)*.55;d+=' C'+(a+dx)+' '+b+' '+(c-dx)+' '+e+' '+c+' '+e}
const lines=path.querySelectorAll('path');lines[0].setAttribute('d',d);lines[1].setAttribute('d',d);lines[0].setAttribute('pathLength','1');lines[1].setAttribute('pathLength','1');
M.forEach((m,i)=>{const b=document.createElement('button');b.type='button';b.className='jb';b.style.cssText='left:'+pts[i].l+'%;top:'+pts[i].t+'%;--i:'+i;b.setAttribute('aria-label',m.y+': '+m.t);
 b.innerHTML='<span class="rock"></span><span class="orb"><svg viewBox="0 0 64 64" aria-hidden="true">'+P[m.ic]+'</svg><b>'+m.y+'</b></span>';
 b.addEventListener('click',()=>sel(i,true));path.appendChild(b);bubs.push(b)});
shell.innerHTML='<button class="nv p" type="button" aria-label="Earlier memory">‹</button><div class="jt-cards"></div><button class="nv n" type="button" aria-label="Later memory">›</button><div class="jt-dots"></div>';
cards=shell.querySelector('.jt-cards');dotsEl=shell.querySelector('.jt-dots');prv=shell.querySelector('.p');nxt=shell.querySelector('.n');
M.forEach((m,i)=>{const x=document.createElement('button');x.type='button';x.setAttribute('aria-label','Go to '+m.y);x.addEventListener('click',()=>sel(i,true));dotsEl.appendChild(x)});
prv.addEventListener('click',()=>sel(idx-1,true));nxt.addEventListener('click',()=>sel(idx+1,true));
function intro(){const c=document.createElement('div');c.className='jc';c.innerHTML='<span class="yp rvx" style="--k:0">2014 → 2026</span><div class="row rvx" style="--k:1"><h4>Pick a bubble</h4></div><p class="rvx" style="--k:2">Tap a year to see what happened. Each memory opens when you click it, and the glowing path follows you up the reef.</p><div class="chips rvx" style="--k:3"><span class="hl">Begin at 2014 →</span></div>';c.querySelector('.chips span').style.cursor='pointer';c.querySelector('.chips span').addEventListener('click',()=>sel(0,true));return c}
function card(i){const m=M[i],c=document.createElement('div');c.className='jc';
 const ch=m.c.map(x=>Array.isArray(x)?'<span class="hl">'+x[0]+'</span>':'<span>'+x+'</span>').join('');
 c.innerHTML='<span class="yp rvx" style="--k:0">'+m.y+'</span><div class="row rvx" style="--k:1"><svg class="ic" viewBox="0 0 64 64" aria-hidden="true">'+P[m.ic].replace(/<(path|circle|rect)/g,'<$1 pathLength="1"')+'</svg><div><h4>'+m.t+'</h4><span class="tg">'+m.tag+'</span></div></div><p class="rvx" style="--k:2">'+m.d+'</p><div class="chips rvx" style="--k:3">'+ch+'</div>';return c}
function swap(el,dir){const old=cards.lastElementChild;cards.appendChild(el);
 if(reduce){if(old)old.remove();return}
 if(old)old.animate([{opacity:1,transform:'none',filter:'blur(0)'},{opacity:0,transform:'translateX('+(-dir*40)+'px) scale(.94)',filter:'blur(8px)'}],{duration:380,easing:'ease-in',fill:'forwards'}).onfinish=()=>old.remove();
 el.animate([{opacity:0,transform:'translateX('+(dir*50)+'px) scale(.94)',filter:'blur(8px)'},{opacity:1,transform:'none',filter:'blur(0)'}],{duration:620,easing:'cubic-bezier(.2,.85,.2,1)'})}
function pop(b){if(reduce)return;const r=b.getBoundingClientRect(),pr=panel.getBoundingClientRect();for(let k=0;k<10;k++){const s=5+Math.random()*10,e=document.createElement('span');e.className='jbub';e.style.cssText='left:'+(r.left-pr.left+r.width/2-s/2)+'px;top:'+(r.top-pr.top+r.height/2-s/2)+'px;width:'+s+'px;height:'+s+'px';panel.appendChild(e);const a=Math.random()*Math.PI*2,dist=40+Math.random()*60;e.animate([{transform:'translate(0,0) scale(.4)',opacity:1},{transform:'translate('+Math.cos(a)*dist+'px,'+(Math.sin(a)*dist-40)+'px) scale(1)',opacity:0}],{duration:800+Math.random()*500,easing:'cubic-bezier(.2,.7,.3,1)'}).onfinish=()=>e.remove()}}
function sel(n,user){if(n<0||n>=N||n===idx)return;const dir=n>idx?1:-1;idx=n;
 swap(card(n),dir);
 bubs.forEach((b,i)=>{b.classList.toggle('seen',i<=n);b.classList.remove('cur');if(i===n){void b.offsetWidth;b.classList.add('cur');b.setAttribute('aria-current','true')}else b.removeAttribute('aria-current')});
 [...dotsEl.children].forEach((x,i)=>x.classList.toggle('on',i===n));
 lines[1].style.strokeDashoffset=String(1-n/(N-1));
 prv.disabled=n===0;nxt.disabled=n===N-1;
 pop(bubs[n]);
 if(user){const w=path.parentElement;if(w.scrollWidth>w.clientWidth+4){const b=bubs[n];w.scrollTo({left:b.offsetLeft-(w.clientWidth-b.offsetWidth)/2,behavior:reduce?'auto':'smooth'})}}}
cards.appendChild(intro());prv.disabled=true;
if('IntersectionObserver' in window){new IntersectionObserver(en=>en.forEach(x=>{if(x.isIntersecting){panel.classList.remove('off');panel.classList.add('on')}else if(panel.classList.contains('on')){panel.classList.remove('on');panel.classList.add('off')}}),{threshold:.18}).observe(panel)}else panel.classList.add('on');
panel.querySelectorAll('.jtb').forEach((a,i)=>a.style.setProperty('--i',i+9));
})();
