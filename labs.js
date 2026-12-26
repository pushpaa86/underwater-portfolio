/* Interactive project labs: each project walks from raw data to insight, using the real files. */
(function(){
'use strict';
const L=window.LAB,PROJ=window.__PROJ;if(!L||!PROJ)return;
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
const mk=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
const fmt=n=>Number(n).toLocaleString('en-GB');
const esc=s=>String(s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
const raf=f=>requestAnimationFrame(()=>requestAnimationFrame(f));
const SVGNS='http://www.w3.org/2000/svg';
const sv=(t,a)=>{const e=document.createElementNS(SVGNS,t);for(const k in a)e.setAttribute(k,a[k]);return e};
function erfc(x){const z=Math.abs(x),t=1/(1+.5*z);const r=t*Math.exp(-z*z-1.26551223+t*(1.00002368+t*(.37409196+t*(.09678418+t*(-.18628806+t*(.27886807+t*(-1.13520398+t*(1.48851587+t*(-.82215223+t*.17087277)))))))));return x>=0?r:2-r}
const pTwo=z=>erfc(Math.abs(z)/Math.SQRT2);
function wilson(c,n){const p=c/n,z=1.96,d=1+z*z/n,m=(p+z*z/(2*n))/d,h=z*Math.sqrt(p*(1-p)/n+z*z/(4*n*n))/d;return[(m-h)*100,(m+h)*100]}
function ticks(a,b,n){const span=b-a||1,raw=span/n,p=Math.pow(10,Math.floor(Math.log10(raw))),f=raw/p,s=(f<1.5?1:f<3?2:f<7?5:10)*p;const o=[];for(let v=Math.ceil(a/s)*s;v<=b+s*.001;v+=s)o.push(+v.toFixed(10));return o}

/* ---------- small UI parts ---------- */
function tabs(labels,start,cb){const el=mk('div','ltabs');el.setAttribute('role','tablist');
 labels.forEach((l,i)=>{const b=mk('button',i===start?'on':'',esc(l));b.type='button';b.setAttribute('role','tab');b.onclick=()=>{[...el.children].forEach((x,j)=>x.classList.toggle('on',j===i));cb(i)};el.append(b)});return el}
function table(head,rows,o){o=o||{};const t=mk('table','lt');
 t.innerHTML='<thead><tr>'+head.map((h,i)=>`<th>${esc(h)}</th>`).join('')+'</tr></thead><tbody>'+rows.map((r,ri)=>`<tr style="animation-delay:${ri*.12}s" class="${o.newFrom!=null?'new':''}">`+r.map((c,i)=>`<td class="${o.newFrom!=null&&i>=o.newFrom?'nw':''}${o.hid&&o.hid.includes(i)?' hid':''}">${c==null?'—':esc(c)}</td>`).join('')+'</tr>').join('')+'</tbody>';
 const w=mk('div','scrollx');w.append(t);return w}
function code(txt,lang){const e=mk('pre','lcode');let h=esc(txt);
 if(lang==='py')h=h.replace(/(df\[[^\]]+\])/g,'<span class="f">$1</span>').replace(/(\.pct_change|\.cumprod|\.rolling|\.std|\.mean|\.cummax)/g,'<span class="k">$1</span>');
 else h=h.replace(/\b(SELECT|FROM|GROUP BY|ORDER BY|AS|DESC)\b/g,'<span class="k">$1</span>').replace(/\b(COUNT|SUM|AVG)\b/g,'<span class="f">$1</span>');
 e.innerHTML=h;return e}
const arrow=t=>mk('div','arrow',`<span>${t}</span>`);
const note=h=>mk('p','lnote',h);
const insight=h=>mk('div','lins',h);
function det(host,html){const d=mk('div','ldet',html||'Tap a bar for the numbers.');host.append(d);return h=>{d.innerHTML=h}}

/* horizontal bars: rows [{n,v,k,html,ci}] ; o{min,max,fmt,ref,cls,onSel} */
function hbars(host,rows,o){o=o||{};const box=mk('div','hb');
 const mn=o.min!=null?o.min:0,mx=o.max!=null?o.max:Math.max(...rows.map(r=>r.v))*1.05;const pc=v=>Math.max(0,Math.min(100,(v-mn)/(mx-mn)*100));
 rows.forEach((r,i)=>{const b=mk('button','r');b.type='button';
  b.innerHTML=`<span class="n" title="${esc(r.n)}">${esc(r.n)}</span><span class="tr"><span class="fl ${r.cls||o.cls||''}"></span>${r.ci?`<span class="ci" style="left:${pc(r.ci[0])}%;width:${pc(r.ci[1])-pc(r.ci[0])}%"></span>`:''}${o.ref!=null?`<span class="ref" style="left:${pc(o.ref)}%"></span>`:''}</span><span class="v">${o.fmt?o.fmt(r.v):r.v}</span>`;
  const fl=b.querySelector('.fl'),w=pc(r.v)+'%';fl.style.setProperty('--w',w);
  if(RM)fl.style.width=w;else setTimeout(()=>{fl.style.width=w},120+i*45);
  const sel=()=>{[...box.children].forEach(x=>x.classList.remove('sel'));b.classList.add('sel');o.onSel&&o.onSel(r,i)};
  b.onclick=sel;b.onmouseenter=()=>{if(matchMedia('(hover:hover)').matches)sel()};b.onfocus=sel;box.append(b)});
 host.append(box);return box}

/* stacked bars (two series) */
function sbars(host,rows,o){const box=mk('div','hb');const mx=Math.max(...rows.map(r=>r.a*(o.show!=='tv')+r.b*(o.show!=='mv')))*1.02||1;
 rows.forEach((r,i)=>{const a=o.show==='tv'?0:r.a,b=o.show==='mv'?0:r.b,t=a+b;
  const e=mk('button','r');e.type='button';
  e.innerHTML=`<span class="n" title="${esc(r.n)}">${esc(r.n)}</span><span class="tr"><span class="stk"><i style="flex:${a||.0001}"></i><i style="flex:${b||.0001}"></i></span></span><span class="v">${fmt(t)}</span>`;
  const s=e.querySelector('.stk'),w=(t/mx*100)+'%';if(RM)s.style.width=w;else setTimeout(()=>{s.style.width=w},100+i*40);
  const sel=()=>{[...box.children].forEach(x=>x.classList.remove('sel'));e.classList.add('sel');o.onSel&&o.onSel(r,t)};
  e.onclick=sel;e.onmouseenter=()=>{if(matchMedia('(hover:hover)').matches)sel()};e.onfocus=sel;box.append(e)});
 host.append(box)}

/* vertical bars: items [{l,v:[a,b],t}] ; supports negative single series */
function vbars(host,items,o){o=o||{};const W=700,H=o.h||210,ml=40,mr=8,mt=14,mb=28,n=items.length;
 const tot=i=>i.v.reduce((s,x)=>s+x,0);let hi=Math.max(0,...items.map(i=>o.stack?tot(i):Math.max(...i.v))),lo=Math.min(0,...items.map(i=>Math.min(...i.v)));
 const tk=ticks(lo,hi,4);hi=Math.max(hi,tk[tk.length-1]);const y=v=>mt+(hi-v)/(hi-lo)*(H-mt-mb);
 const svg=sv('svg',{viewBox:`0 0 ${W} ${H}`,role:'img','aria-label':o.label||'Bar chart'});
 tk.forEach(v=>{svg.append(sv('line',{x1:ml,x2:W-mr,y1:y(v),y2:y(v),class:'ax'}));const t=sv('text',{x:ml-6,y:y(v)+4,'text-anchor':'end'});t.textContent=o.yf?o.yf(v):v;svg.append(t)});
 const bw=(W-ml-mr)/n,cols=o.cols||['#7fe3ff','#ff9ec0'];
 items.forEach((it,i)=>{const g=sv('g',{tabindex:0,class:'vb'});let base=0;
  const x0=ml+i*bw+bw*.16,w=bw*.68;
  it.v.forEach((v,k)=>{const a=o.stack?base:0,b=o.stack?base+v:v,top=y(Math.max(a,b)),h2=Math.abs(y(a)-y(b));
   const r=sv('rect',{x:x0,y:top,width:w,height:Math.max(h2,1),rx:4,fill:v<0?'#ff9ec0':cols[k]||cols[0]});
   r.style.transformBox='fill-box';r.style.transformOrigin=v<0?'center top':'center bottom';
   if(!RM){r.style.transform='scaleY(0)';r.style.transition=`transform .8s cubic-bezier(.2,.8,.2,1) ${i*.05}s`;raf(()=>{r.style.transform='none'})}
   g.append(r);if(o.stack)base+=v});
  const lt=sv('text',{x:x0+w/2,y:H-8,'text-anchor':'middle'});lt.textContent=it.l;svg.append(lt);
  const hit=sv('rect',{x:ml+i*bw,y:mt,width:bw,height:H-mt-mb,fill:'transparent'});g.append(hit);
  const sel=()=>{o.onSel&&o.onSel(it,i);svg.querySelectorAll('.vb rect:not([fill=transparent])').forEach(r=>r.style.opacity=.55);g.querySelectorAll('rect:not([fill=transparent])').forEach(r=>r.style.opacity=1)};
  g.onclick=sel;g.onpointerenter=sel;g.onfocus=sel;svg.append(g)});
 const w=mk('div','ch');w.append(svg);host.append(w)}

/* line chart: o{x:[],series:[{n,c,d:[],area,dash,on}],yf,xl:fn,min,max,h,mark:{i,t},tip:fn(i)->html} */
function line(host,o){const wrap=mk('div');const S=o.series.map(s=>Object.assign({on:true},s));
 if(S.length>1||o.legend){const lg=mk('div','legend');S.forEach(s=>{const b=mk('button',s.on?'on':'',`<i style="background:${s.c}"></i>${esc(s.n)}`);b.type='button';b.onclick=()=>{s.on=!s.on;b.classList.toggle('on',s.on);draw(false)};lg.append(b)});wrap.append(lg)}
 const ch=mk('div','ch');wrap.append(ch);host.append(wrap);const W=700,H=o.h||250,ml=50,mr=10,mt=12,mb=26;
 function draw(anim){ch.innerHTML='';const vis=S.filter(s=>s.on);const vals=[];vis.forEach(s=>s.d.forEach(v=>{if(v!=null)vals.push(v)}));
  let lo=o.min!=null?o.min:Math.min(...vals),hi=o.max!=null?o.max:Math.max(...vals);if(lo===hi){lo-=1;hi+=1}const pad=(hi-lo)*.06;if(o.min==null)lo-=pad;if(o.max==null)hi+=pad;
  const n=o.x.length,x=i=>ml+(n<2?0:i/(n-1))*(W-ml-mr),y=v=>mt+(hi-v)/(hi-lo)*(H-mt-mb);
  const svg=sv('svg',{viewBox:`0 0 ${W} ${H}`,role:'img','aria-label':o.label||'Line chart'});
  ticks(lo,hi,4).forEach(v=>{svg.append(sv('line',{x1:ml,x2:W-mr,y1:y(v),y2:y(v),class:'ax'}));const t=sv('text',{x:ml-6,y:y(v)+4,'text-anchor':'end'});t.textContent=o.yf?o.yf(v):v;svg.append(t)});
  const nt=Math.min(6,n);for(let k=0;k<nt;k++){const i=Math.round(k/(nt-1||1)*(n-1)),t=sv('text',{x:x(i),y:H-6,'text-anchor':k===0?'start':k===nt-1?'end':'middle'});t.textContent=o.xl?o.xl(o.x[i],i):o.x[i];svg.append(t)}
  vis.forEach(s=>{let d='',pen=false,fx=null,lx=0;s.d.forEach((v,i)=>{if(v==null){pen=false;return}d+=(pen?'L':'M')+x(i).toFixed(1)+' '+y(v).toFixed(1);if(!pen)fx=fx??i;pen=true;lx=i});
   if(s.area){const a0=Math.max(lo,Math.min(hi,s.base!=null?s.base:lo));svg.append(sv('path',{d:d+`L${x(lx).toFixed(1)} ${y(a0)}L${x(fx).toFixed(1)} ${y(a0)}Z`,class:'ar',fill:s.c}))}
   const p=sv('path',{d,class:'ln'+(anim&&!RM?' draw':''),stroke:s.c,pathLength:1,style:'color:'+s.c+(s.dash?';stroke-dasharray:4 4':'')});if(s.dash)p.removeAttribute('pathLength');svg.append(p)});
  if(o.mark){const m=o.mark,mxp=x(m.i),myp=y(m.v);svg.append(sv('circle',{cx:mxp,cy:myp,r:5,class:'mk'}));const t=sv('text',{x:Math.min(W-90,Math.max(ml+10,mxp+8)),y:myp-9,class:'mkt'});t.textContent=m.t;svg.append(t)}
  const cx=sv('line',{y1:mt,y2:H-mb,class:'cx'});svg.append(cx);const dots=vis.map(s=>{const c=sv('circle',{r:4.5,class:'dt',fill:s.c});svg.append(c);return c});
  const tip=mk('div','tip');ch.append(svg,tip);
  const mv=e=>{const r=svg.getBoundingClientRect(),f=((e.clientX-r.left)/r.width*W-ml)/(W-ml-mr);const i=Math.max(0,Math.min(n-1,Math.round(f*(n-1))));
   cx.setAttribute('x1',x(i));cx.setAttribute('x2',x(i));vis.forEach((s,k)=>{const v=s.d[i];dots[k].style.opacity=v==null?0:1;if(v!=null){dots[k].setAttribute('cx',x(i));dots[k].setAttribute('cy',y(v))}});
   tip.innerHTML=o.tip?o.tip(i,vis):`<b>${esc(o.x[i])}</b>`+vis.map(s=>s.d[i]==null?'':`<br><span style="color:${s.c}">●</span> ${esc(s.n)}: ${o.yf?o.yf(s.d[i]):s.d[i]}`).join('');
   tip.style.left=Math.max(14,Math.min(86,x(i)/W*100))+'%';const vy=vis.map(s=>s.d[i]).filter(v=>v!=null);tip.style.top=((vy.length?y(Math.max(...vy)):mt)/H*100)+'%';ch.classList.add('hov')};
  svg.addEventListener('pointermove',mv);svg.addEventListener('pointerdown',mv);svg.addEventListener('pointerleave',()=>ch.classList.remove('hov'))}
 draw(true);return{redraw:()=>draw(false)}}

/* ---------- journey (stepper) ---------- */
function journey(host,stages){let cur=-1,timer=null,tok=0;
 const steps=mk('div','jr-steps'),prog=mk('div','jr-prog','<i></i>'),stage=mk('div','jr-stage'),ctl=mk('div','jr-ctl');
 const btns=stages.map((s,i)=>{const b=mk('button',null,`<b>STEP ${i+1}</b>${esc(s.t)}`);b.type='button';b.onclick=()=>{stop();go(i)};steps.append(b);return b});
 const back=mk('button','lbtn','← Back'),next=mk('button','lbtn','Next step →'),play=mk('button','lbtn gold','▶ Play the journey');[back,next,play].forEach(b=>b.type='button');
 ctl.append(back,next,play);
 function stop(){clearInterval(timer);timer=null;play.textContent='▶ Play the journey'}
 function go(i){tok++;cur=i;btns.forEach((b,j)=>{b.classList.toggle('on',j===i);b.classList.toggle('done',j<i)});prog.firstChild.style.width=((i+1)/stages.length*100)+'%';
  back.disabled=i===0;next.disabled=i===stages.length-1;stage.replaceChildren();stage.style.animation='none';void stage.offsetWidth;stage.style.animation='';
  const h=mk('div');if(stages[i].sub)h.append(note(stages[i].sub));stage.append(h);const my=tok;stages[i].draw(h,()=>my===tok)}
 back.onclick=()=>{stop();go(cur-1)};next.onclick=()=>{stop();go(cur+1)};
 play.onclick=()=>{if(timer){stop();return}play.textContent='❚❚ Pause';go(0);timer=setInterval(()=>{if(cur>=stages.length-1){stop();return}go(cur+1)},RM?3500:6500)};
 host.append(steps,prog,stage,ctl);go(0)}

/* ---------- project labs ---------- */
const J=L.jr;
const labs={};

labs.ecom=host=>{const E=L.ecom;const rate=r=>r[2]/r[1]*100;
 journey(host,[
 {t:'The question',sub:'Every analysis starts with a question. This one asks where conversion differs, and whether any gap is real.',draw:h=>{
   const f=mk('div','split');f.innerHTML=`<div><div class="big">89,032</div><span class="lnote">users, one row each</span></div><div><div class="big" style="color:var(--gold)">8,900</div><span class="lnote">converted (conversion = 1)</span></div><div><div class="big">16</div><span class="lnote">days, 1 to 16 Feb 2021</span></div>`;h.append(f);
   const hb=[{n:'All users',v:89032},{n:'Converted',v:8900,cls:'g'}];hbars(h,hb,{max:89032,fmt:fmt});
   h.append(note('Split by <b>traffic source</b>, <b>device</b>, <b>region</b>, <b>login status</b> and <b>returning vs new</b>.'))}},
 {t:'Query with SQL',sub:'The same table is grouped with SQL. Press run to see the query turn 89,032 rows into 24 groups.',draw:(h,alive)=>{
   h.append(code(J.ecom.sql,'sql'));const run=mk('button','lbtn gold','▶ Run query');run.type='button';const out=mk('div'),rc=mk('div','jr-ctl');rc.append(run);h.append(rc,out);
   const sorted=E.combo.map(r=>[r[0],r[1],r[2],r[3],(r[3]/r[2]*100).toFixed(2)+'%']).sort((a,b)=>parseFloat(b[4])-parseFloat(a[4]));
   run.onclick=()=>{run.disabled=true;out.replaceChildren(arrow('GROUP BY device_type, traffic_source → 24 rows'),table(['device_type','traffic_source','users','conversions','conversion_rate'],sorted.slice(0,8)),note('Top 8 of 24 groups by conversion rate. Full chart on the next step.'))}}},
 {t:'Compare & chart',sub:'Turn the grouped numbers into a picture. Bars show the rate, the white whisker is the 95% range, the gold line is the overall 9.996%.',draw:h=>{
   const sets=[['Device × source',E.combo.map(r=>[r[0]+' · '+r[1],r[2],r[3]]).sort((a,b)=>b[2]/b[1]-a[2]/a[1])],['Region',E.region],['New vs returning',E.ret],['Login',E.login]];
   const box=mk('div'),dl={};const draw=i=>{box.replaceChildren();const rows=sets[i][1].map(r=>({n:r[0],v:rate(r),ci:wilson(r[2],r[1]),k:r}));const hl=mk('div');
    hbars(box,rows,{min:8,max:12.5,ref:9.9964,fmt:v=>v.toFixed(2)+'%',onSel:r=>{dl.set(`<b>${esc(r.n)}</b>: ${fmt(r.k[1])} users, ${fmt(r.k[2])} converted, <b>${r.v.toFixed(2)}%</b> (95% range ${r.ci[0].toFixed(2)}–${r.ci[1].toFixed(2)}%)`)}});}
   h.append(tabs(sets.map(s=>s[0]),0,draw),box);dl.set=det(h);draw(0);
   h.append(note('The axis starts at 8%, so small gaps look bigger than they are. Wide whiskers mean few users in that group.'))}},
 {t:'Test & insight',sub:'Is the login gap real? A two-proportion z-test, calculated live from the counts.',draw:h=>{
   const [a,b]=E.login,p1=a[2]/a[1],p2=b[2]/b[1],pp=(a[2]+b[2])/(a[1]+b[1]);
   const z=m=>(p1-p2)/Math.sqrt(pp*(1-pp)*(1/(a[1]*m)+1/(b[1]*m)));
   const top=mk('div','split');top.innerHTML=`<div><div class="big">${(p1*100).toFixed(2)}%</div><span class="lnote">logged in (${fmt(a[2])} of ${fmt(a[1])})</span></div><div><div class="big">${(p2*100).toFixed(2)}%</div><span class="lnote">not logged in (${fmt(b[2])} of ${fmt(b[1])})</span></div><div><div class="big" id="ep" style="color:var(--gold)">p = ${pTwo(z(1)).toFixed(4)}</div><span class="lnote">z = ${z(1).toFixed(3)}</span></div>`;h.append(top);
   const v=mk('div');h.append(mk('p','lnote','Choose how strict to be (significance level):'));
   const verdict=a=>{const p=pTwo(z(1));v.innerHTML=`<span class="pill ${p<a?'ok':'no'}">${p<a?'Significant':'Not significant'} at ${(a*100)}%</span> <span class="lnote">p = ${p.toFixed(4)} ${p<a?'is below':'is not below'} ${a}</span>`};
   h.append(tabs(['1%','5%','10%'],1,i=>verdict([.01,.05,.1][i])),v);verdict(.05);
   const wi=mk('div');wi.innerHTML=`<p class="lnote" style="margin-top:16px"><b>What-if (arithmetic only, not a result):</b> if the same rates held with more users, p would be…</p><input class="rng" type="range" min="1" max="6" step="1" value="1" aria-label="Sample size multiplier"><div class="lnote" id="wo"></div>`;h.append(wi);
   const rg=wi.querySelector('input'),wo=wi.querySelector('#wo'),up=()=>{const m=+rg.value;wo.innerHTML=`${m}× the users (${fmt(Math.round((a[1]+b[1])*m))}): <b>p = ${pTwo(z(m)).toFixed(4)}</b>`};rg.oninput=up;up();
   const days=E.day;h.append(mk('p','lnote','<b>Daily conversion rate</b> across the 16 days:'));
   line(h,{x:days.map(d=>d[0]),series:[{n:'Conversion %',c:'#7fe3ff',d:days.map(d=>d[2]/d[1]*100)}],yf:v=>v.toFixed(1)+'%',h:190,min:8,max:11.5,tip:i=>`<b>${days[i][0]}</b><br>${fmt(days[i][1])} users<br>${fmt(days[i][2])} converted<br>${(days[i][2]/days[i][1]*100).toFixed(2)}%`,label:'Daily conversion rate'});
   h.append(insight('<b>Insight:</b> conversion sits close to 10% almost everywhere. The login gap (about 0.4 points) is suggestive, not significant at the 5% level, and there were no randomised groups, so this shows association, not cause. The sensible next step is a controlled test.'))}}
 ])};

labs.fin=host=>{const F=L.fin,n=F.d.length;
 journey(host,[
 {t:'Raw price file',sub:'The input is a daily price file from Yahoo Finance: Open, High, Low, Close, Adj Close and Volume.',draw:h=>{
   h.append(table(J.fin.h,J.fin.r.slice(0,3)));h.append(note(`<b>${fmt(n)}</b> trading days, ${F.d[0]} to ${F.d[n-1]}. Raw prices alone do not say whether the investment was good, risky or steady.`))}},
 {t:'Python adds features',sub:'The pipeline turns prices into returns, a running total, rolling volatility and moving averages. No manual steps.',draw:h=>{
   h.append(code("df['return'] = df[price_col].pct_change()\ndf['cumulative_return'] = (1 + df['return'].fillna(0)).cumprod()\ndf['rolling_vol_30d'] = df['return'].rolling(window=30).std() * np.sqrt(252)\ndf['SMA_50'] = df[price_col].rolling(window=50).mean()\ndf['SMA_200'] = df[price_col].rolling(window=200).mean()",'py'));
   h.append(arrow('5 new columns'));
   const idx=[1,40,60,260],r=F.p,rows=idx.map(i=>[F.d[i],F.p[i],F.p[i]/F.p[i-1]-1,F.c[i],F.v[i],F.s50[i],F.s200[i]].map((v,k)=>v==null?null:k===0?v:k===1?v.toFixed(2):k===2?(v*100).toFixed(2)+'%':k===3?v.toFixed(4):k===4?(v*100).toFixed(2)+'%':v.toFixed(0)));
   h.append(table(['Date','Adj Close','return','cumulative_return','rolling_vol_30d','SMA_50','SMA_200'],rows,{newFrom:2}));h.append(note('A dash means not enough days yet: 30 days are needed for volatility, 50 and 200 for the averages.'))}},
 {t:'Explore the charts',sub:'Hover or touch the chart. Pick a range, then switch between four views of the same data.',draw:h=>{
   const years=['All','2018','2019','2020','2021','2022','2023'];let yr=0,vw=0;const box=mk('div');
   const rng=()=>{if(!yr)return[0,n];const y=years[yr];let a=F.d.findIndex(d=>d.startsWith(y)),b=n;for(let i=a;i<n;i++)if(!F.d[i].startsWith(y)){b=i;break}return[a,b]};
   const sl=(a,[s,e])=>a.slice(s,e);
   const draw=()=>{box.replaceChildren();const R=rng(),x=sl(F.d,R);let cfg;
    if(vw===0)cfg={series:[{n:'Price',c:'#7fe3ff',d:sl(F.p,R)},{n:'50-day average',c:'#ffd166',d:sl(F.s50,R)},{n:'200-day average',c:'#ff9ec0',d:sl(F.s200,R),dash:1}],yf:v=>fmt(Math.round(v)),label:'Price with moving averages'};
    if(vw===1)cfg={series:[{n:'Growth of 1.00',c:'#7fe3ff',d:sl(F.c,R),area:1}],yf:v=>v.toFixed(2),label:'Cumulative return'};
    if(vw===2){const dd=sl(F.dd,R);let mi=0;dd.forEach((v,i)=>{if(v<dd[mi])mi=i});cfg={series:[{n:'Drawdown',c:'#ff9ec0',d:dd.map(v=>v*100),area:1,base:0}],yf:v=>v.toFixed(0)+'%',max:0,label:'Drawdown',mark:{i:mi,v:dd[mi]*100,t:'Worst: '+(dd[mi]*100).toFixed(1)+'% ('+x[mi]+')'}}}
    if(vw===3)cfg={series:[{n:'30-day volatility',c:'#ffd166',d:sl(F.v,R).map(v=>v==null?null:v*100),area:1}],yf:v=>v.toFixed(0)+'%',label:'Rolling volatility'};
    line(box,Object.assign({x,legend:false,xl:d=>d.slice(0,7)},cfg))};
   h.append(tabs(['Price & averages','Cumulative return','Drawdown','Volatility'],0,i=>{vw=i;draw()}),tabs(years,0,i=>{yr=i;draw()}),box);draw();
   h.append(note('<b>Drawdown</b> is how far the price sits below its previous peak. <b>Volatility</b> is how much daily returns swing, scaled to a year.'))}},
 {t:'KPIs & insight',sub:'The chart data boils down to four numbers. Tap one to see what it means.',draw:h=>{
   const K=[['7.2%','CAGR','Compound annual growth rate: the steady yearly rate that gives the same start-to-end growth.'],['21.43%','Annualised volatility','Standard deviation of daily returns scaled by √252 trading days: how bumpy the ride was.'],['0.43','Sharpe ratio','Return per unit of risk. Calculated with a risk-free rate of 0%, which is an assumption.'],['-37.1%','Maximum drawdown','The worst fall from a peak to a later low over the whole period.']];
   const g=mk('div','kpis'),d=mk('div','ldet',`<b>${K[0][1]}</b>: ${K[0][2]}`);K.forEach((k,i)=>{const b=mk('button','kpi'+(i?'':' on'),`<b data-v="${esc(k[0])}">${esc(k[0])}</b><span>${esc(k[1])}</span>`);b.type='button';b.onclick=()=>{[...g.children].forEach(c=>c.classList.remove('on'));b.classList.add('on');d.innerHTML=`<b>${k[1]}</b>: ${k[2]}`};g.append(b)});h.append(g,d);
   h.append(mk('p','lnote','<b>Return by calendar year</b> (2018 and 2023 are part-years):'));
   const yd=F.y,dd=mk('div');h.append(dd);const dl=det(h,'Hover or tap a bar.');
   vbars(dd,yd.map(y=>({l:y[0]+(y[3]<240?'*':''),v:[y[1]*100],t:`<b>${y[0]}</b>: return ${(y[1]*100).toFixed(1)}%, volatility ${(y[2]*100).toFixed(1)}%, ${y[3]} trading days`})),{yf:v=>v.toFixed(0)+'%',label:'Return by year',onSel:it=>dl(it.t)});
   const best=yd.reduce((a,b)=>b[1]>a[1]?b:a),worst=yd.reduce((a,b)=>b[1]<a[1]?b:a),vol=yd.reduce((a,b)=>b[2]>a[2]?b:a);
   h.append(insight(`<b>Insight:</b> the index grew ${'7.2%'} a year on average, but not smoothly: best year ${best[0]} (${(best[1]*100).toFixed(1)}%), worst ${worst[0]} (${(worst[1]*100).toFixed(1)}%), and the most volatile year was ${vol[0]} (${(vol[2]*100).toFixed(1)}%). The Sharpe ratio assumes a 0% risk-free rate.`))}}
 ])};

labs.bank=host=>{const B=L.bank,keys=Object.keys(B),tot=80000,ch=14400;
 journey(host,[
 {t:'Raw customer table',sub:'Each row is one synthetic bank customer with demographics, products, credit score and a churn status.',draw:h=>{
   h.append(table(J.bank.h,J.bank.r));h.append(note('<b>80,000</b> rows and 26 columns. The data is synthetic, so the figures describe a practice dataset, not a real bank.'))}},
 {t:'Define churn',sub:'After the records are prepared, each customer is either Active or Churned. Counting the churned ones gives the headline number.',draw:(h,alive)=>{
   const w=mk('div','split'),d=mk('div','dots');for(let i=0;i<100;i++)d.append(mk('i'));w.append(d);
   w.append(mk('div',null,`<div class="big" style="color:var(--gold)">18.0%</div><div class="lnote"><b>14,400</b> of <b>80,000</b> customers churned.<br>Each dot is 1 in every 100 customers.</div>`));h.append(w);
   [...d.children].slice(0,18).forEach((e,i)=>setTimeout(()=>alive()&&e.classList.add('x'),RM?0:300+i*90))}},
 {t:'Who churns?',sub:'Pick a way to split the customers. The gold line is the overall 18.0%.',draw:h=>{
   const box=mk('div'),dl={};const draw=i=>{box.replaceChildren();const o=B[keys[i]];let rows=o.r.map(r=>({n:r[0],v:r[2]/r[1]*100,k:r}));if(!o.o)rows.sort((a,b)=>b.v-a.v);
    hbars(box,rows,{min:0,max:Math.max(30,...rows.map(r=>r.v))*1.05,ref:18,fmt:v=>v.toFixed(1)+'%',onSel:r=>dl.set(`<b>${esc(r.n)}</b>: ${fmt(r.k[2])} of ${fmt(r.k[1])} customers churned (<b>${r.v.toFixed(1)}%</b>)`)})};
   h.append(tabs(keys,0,draw),box);dl.set=det(h);draw(0)}},
 {t:'Insight',sub:'The biggest gaps between groups, found by comparing the highest and lowest churn rate inside each split.',draw:h=>{
   const g=keys.map(k=>{const rs=B[k].r.filter(r=>r[1]>=1000).map(r=>({n:r[0],v:r[2]/r[1]*100,c:r[1]}));const hi=rs.reduce((a,b)=>b.v>a.v?b:a),lo=rs.reduce((a,b)=>b.v<a.v?b:a);return{k,hi,lo,gap:hi.v-lo.v}}).sort((a,b)=>b.gap-a.gap).slice(0,6);
   const rows=g.map(x=>({n:x.k,v:x.gap,k:x,cls:'g'}));const dl={};hbars(h,rows,{min:0,max:Math.max(...rows.map(r=>r.v))*1.05,fmt:v=>v.toFixed(0)+' pts',onSel:r=>dl.set(`<b>${esc(r.k.k)}</b>: highest churn <b>${esc(r.k.hi.n)}</b> at ${r.k.hi.v.toFixed(1)}%, lowest <b>${esc(r.k.lo.n)}</b> at ${r.k.lo.v.toFixed(1)}%.`)});dl.set=det(h,'Tap a bar to see the highest and lowest group.');
   h.append(insight('<b>Insight:</b> churn is not spread evenly. Customer segment, loyalty level, engagement and credit score separate customers most. These are associations in a synthetic dataset, so they show where to look, not what causes churn. Groups under 1,000 customers are left out.'))}}
 ])};

labs.nflx=host=>{const N=L.nf,rt=N.D.Rating.r,mv=rt.reduce((s,r)=>s+r[2],0),tv=rt.reduce((s,r)=>s+r[3],0);
 journey(host,[
 {t:'Raw titles file',sub:'The raw file lists every title with type, country, date added, release year, rating and duration.',draw:h=>{
   h.append(table(J.nf.h,J.nf.r));h.append(note('<b>8,807</b> rows in netflix_titles.csv. Duration is text such as "90 min" or "2 Seasons", and country can hold several names.'))}},
 {t:'Clean in Power Query',sub:'Each cleaning step is applied before any chart is made.',draw:(h,alive)=>{
   const S=['Removed null and duplicate values','Split duration into minutes (movies) and seasons (TV shows)','Standardised and renamed column names','Extracted the first listed country (country1) for grouping','Converted data types: numbers, text and dates'];
   const ul=mk('ul','chk');S.forEach(s=>ul.append(mk('li',null,esc(s))));h.append(ul);
   [...ul.children].forEach((li,i)=>setTimeout(()=>alive()&&li.classList.add('on'),RM?0:350+i*700));
   setTimeout(()=>{if(alive()){h.append(arrow('clean table'));const s=mk('div','split');s.innerHTML=`<div><div class="big">8,807</div><span class="lnote">titles ready for Power BI</span></div><div><div class="big" style="color:var(--aqua)">${fmt(mv)}</div><span class="lnote">movies</span></div><div><div class="big" style="color:#ff9ec0">${fmt(tv)}</div><span class="lnote">TV shows</span></div>`;h.append(s)}},RM?0:350+S.length*700)}},
 {t:'Explore the catalogue',sub:'Pick a view, then filter movies or TV shows. Blue is movies, pink is TV shows.',draw:h=>{
   const keys=Object.keys(N.D);let k=0,m='all';const box=mk('div'),dl={};
   const draw=()=>{box.replaceChildren();const rows=N.D[keys[k]].r.map(r=>({n:r[0],a:r[2],b:r[3]}));sbars(box,rows,{show:m==='all'?null:m,onSel:(r,t)=>dl.set(`<b>${esc(r.n)}</b>: ${fmt(r.a)} movies, ${fmt(r.b)} TV shows${keys[k]==='Genre'?'':` (${fmt(r.a+r.b)} titles)`}`)})};
   h.append(tabs(keys,0,i=>{k=i;draw()}),tabs(['All','Movies','TV shows'],0,i=>{m=['all','mv','tv'][i];draw()}),box);dl.set=det(h);draw();
   h.append(note('A title can list several genres, so genre counts add up to more than 8,807.'))}},
 {t:'Trends & insight',sub:'When was content added, how long are movies, and how many seasons do shows run?',draw:h=>{
   const set=[['Added by year',N.AY.map(r=>({l:r[0].replace('Up to ','≤'),v:[r[1],r[2]],t:`<b>${esc(r[0])}</b>: ${fmt(r[1])} movies, ${fmt(r[2])} TV shows`})),true],['Movie length (min)',N.H.map(r=>({l:r[0],v:[r[1]],t:`<b>${esc(r[0])} min</b>: ${fmt(r[1])} movies`})),false],['TV seasons',N.S.map(r=>({l:r[0],v:[r[1]],t:`<b>${esc(r[0])} season(s)</b>: ${fmt(r[1])} shows`})),false]];
   const box=mk('div'),dl={};const draw=i=>{box.replaceChildren();vbars(box,set[i][1],{stack:set[i][2],label:set[i][0],onSel:it=>dl.set(it.t)})};
   h.append(tabs(set.map(s=>s[0]),0,draw),box);dl.set=det(h,'Hover or tap a bar.');draw(0);
   const peak=N.AY.reduce((a,b)=>b[1]+b[2]>a[1]+a[2]?b:a),one=N.S[0][1],ts=N.S.reduce((s,r)=>s+r[1],0);
   h.append(insight(`<b>Insight:</b> most titles (${(mv/(mv+tv)*100).toFixed(0)}%) are movies. Additions peaked in ${peak[0]} with ${fmt(peak[1]+peak[2])} titles; 2021 is a part-year because the latest date added is 25 September 2021. ${(one/ts*100).toFixed(0)}% of TV shows have just one season.`))}}
 ])};

/* rule-based review scorer, ported from calculate_sentiment_score.py */
const LEX={ps:['amazing','excellent','love','masterpiece','incredible','fantastic','awesome','brilliant'],pm:['good','fun','enjoyable','nice','cool','decent','smooth'],nm:['boring','laggy','buggy','slow','average','ok','annoying'],ns:['hate','terrible','awful','trash','worst','broken','crash','disgusting'],pe:['😍','🔥','😊','👍','🎉'],ne:['😡','😭','👎','💀','🤬']};
function score(t){if(!t.trim())return{s:5,w:[]};let s=5;const w=[];(t.toLowerCase().match(/\w+/g)||[]).forEach(x=>{if(LEX.ps.includes(x)){s+=2;w.push([x,'+2'])}else if(LEX.pm.includes(x)){s+=1;w.push([x,'+1'])}else if(LEX.nm.includes(x)){s-=1;w.push([x,'−1'])}else if(LEX.ns.includes(x)){s-=2;w.push([x,'−2'])}});
 s+=Math.min((t.split('!').length-1)*.1,1);s-=Math.min((t.split('?').length-1)*.1,1);[...t].forEach(c=>{if(LEX.pe.includes(c)){s+=1;w.push([c,'+1'])}else if(LEX.ne.includes(c)){s-=1;w.push([c,'−1'])}});return{s:Math.round(Math.max(1,Math.min(10,s))*100)/100,w}}

labs.diss=host=>{const D=L.diss,fc=D.fc;
 journey(host,[
 {t:'Raw reviews',sub:'Player reviews were scraped from Steam and Google Play. Review text is not shown here; the columns the analysis keeps are.',draw:h=>{
   const s=mk('div','split');s.innerHTML='<div><div class="big">1,038,270</div><span class="lnote">player reviews scraped and cleaned</span></div>';h.append(s);
   h.append(table(['review','game_name','Sentiment_Score'],J.diss.rows.map(r=>['(review text not shown)',r[0],r[1]]),{hid:[0]}));
   h.append(note('Rows above come after the next step: a sentiment score is added to every review.'))}},
 {t:'Clean & score',sub:'61 review files were checked and 50 games kept. Each review then gets a 1 to 10 score from simple rules. Try the scorer.',draw:(h,alive)=>{
   hbars(h,[{n:'Files checked',v:61},{n:'Games kept',v:50,cls:'g'}],{max:61,fmt:v=>v});
   const t=mk('div');t.innerHTML=`<p class="lnote" style="margin-top:16px"><b>Try the scoring rules.</b> Start at 5, then strong words ±2, mild words ±1, emojis ±1, exclamation marks up to +1, question marks up to −1.</p><input id="rv" class="rng" style="padding:10px 14px;border-radius:12px;border:1px solid var(--line);background:rgba(0,12,34,.5);color:#fff;font:600 14px var(--sans)" type="text" value="Amazing game, love the combat 🔥 but a bit laggy!" aria-label="Type a sample review"><div id="rs" style="margin-top:12px"></div>`;h.append(t);
   const inp=t.querySelector('#rv'),out=t.querySelector('#rs'),up=()=>{const r=score(inp.value);out.innerHTML=`<div class="split"><div class="big" style="color:var(--gold)">${r.s.toFixed(2)}</div><div class="lnote">${r.w.length?r.w.map(x=>`<span class="pill ${x[1][0]==='+'?'ok':'no'}" style="margin:2px">${esc(x[0])} ${x[1]}</span>`).join(''):'No scoring words found: base score 5.'}</div></div>`};inp.oninput=up;up()}},
 {t:'Monthly sentiment',sub:'Scores are averaged by month for each game. Pick a game to see how player sentiment moved.',draw:h=>{
   const names=Object.keys(D.sent).sort((a,b)=>a.localeCompare(b,'en',{sensitivity:'base'})),sel=mk('select');sel.setAttribute('aria-label','Choose a game');sel.style.cssText='padding:9px 14px;border-radius:12px;border:1px solid var(--line);background:rgba(0,12,34,.6);color:#fff;font:700 14px var(--sans);margin:0 0 12px';
   names.forEach(n=>sel.append(new Option(n.replace(/\b\w/g,c=>c.toUpperCase()),n)));const box=mk('div');h.append(sel,box);
   const draw=()=>{box.replaceChildren();const s=D.sent[sel.value],m=Object.keys(s).sort();line(box,{x:m,series:[{n:'Average sentiment',c:'#7fe3ff',d:m.map(k=>s[k]),area:1}],yf:v=>v.toFixed(1),xl:d=>d.slice(2),min:1,max:10,label:'Monthly sentiment, '+sel.value,tip:i=>`<b>${m[i]}</b><br>Sentiment ${s[m[i]]}`})};sel.onchange=draw;draw();
   h.append(note('Shown for games with at least 12 months of dated reviews between 2023 and 2025. Some games had one sentiment value for all 36 months, and some review dates were unreadable, so they are left out.'))}},
 {t:'Forecast the next months',sub:'Three simple models were compared on the same months. Pick a game, toggle the models, and compare the error (RMSE: lower is better).',draw:h=>{
   const games=Object.keys(fc);let gi=0;const box=mk('div'),bars=mk('div');
   const draw=i=>{gi=i;box.replaceChildren();bars.replaceChildren();const g=fc[games[i]],ser=[{n:'Actual',c:'#ffffff',d:g.a},{n:'AR(1)',c:'#ff9ec0',d:g.ar},{n:'Holt',c:'#ffd166',d:g.h}];if(g.arx.some(v=>v!=null))ser.splice(2,0,{n:'ARX (with sentiment)',c:'#7fe3ff',d:g.arx});
    line(box,{x:g.m,series:ser,yf:v=>v.toFixed(1),xl:d=>d.slice(2),label:'Forecast comparison, '+games[i],tip:j=>`<b>${g.m[j]}</b>`+ser.map(s=>s.d[j]==null?'':`<br><span style="color:${s.c}">●</span> ${s.n}: ${s.d[j].toFixed(2)}`).join('')});
    const r=D.rmse.find(x=>x[0].toLowerCase()===games[i].toLowerCase());const rows=[['AR(1)',r[1]],['ARX',r[2]],['Holt',r[3]]].filter(x=>x[1]!=null).map(x=>({n:x[0],v:x[1],cls:x[0]==='Holt'?'g':'',k:x}));const mn=Math.min(...rows.map(x=>x.v));
    bars.append(mk('p','lnote',`<b>RMSE for ${esc(games[i])}</b> (lower is better):`));hbars(bars,rows,{max:Math.max(...rows.map(x=>x.v))*1.08,fmt:v=>v.toFixed(3)});bars.append(note(`Lowest error: <b>${rows.find(x=>x.v===mn).n}</b>.`))};
   h.append(tabs(games,0,draw),box,note('Vertical axis: monthly active users in millions, from the project\'s game metadata, which is partly illustrative.'),bars);draw(0);
   const win=D.rmse.filter(r=>r[3]<=Math.min(...[r[1],r[2]].filter(v=>v!=null))).length;
   h.append(insight(`<b>Insight:</b> Holt had the lowest error in <b>${win} of ${D.rmse.length}</b> games. ARX, the model that adds sentiment, was tested on one game only (Minecraft) and did not beat the simpler AR(1) there. The next step shows why.`))}},
 {t:'Why ARX is inconclusive',sub:'ARX only helps if sentiment moves together with users. These checks, run on all games, show how much signal there is.',draw:h=>{
   const C=D.corr,nm=s=>s.replace(/\b\w/g,c=>c.toUpperCase()).replace(/\bCs2\b/,'CS2').replace(/\bEa\b/,'EA').replace(/\bGta\b/,'GTA');
   const sg=C.same.filter(r=>r[2]<.05),lg=C.lag.filter(r=>r[2]<.05);
   const k=mk('div','kpis');[[C.flat.length+' of '+C.total,'games with flat sentiment: one value for all 36 months'],[sg.length+' of '+C.same.length,'games where same-month sentiment and users are significantly related'],[lg.length+' of '+C.lag.length,"games where last month's sentiment predicts users"]].forEach((x,i)=>{const b=mk('div','kpi'+(i?'':' on'),`<b>${x[0]}</b><span>${x[1]}</span>`);k.append(b)});h.append(k);
   h.append(mk('p','lnote','<b>Spread of correlations</b> (r) between monthly sentiment and users. Each bar counts games; tap one to list them.'));
   const box=mk('div'),dl={};let cur=0;const sets=[['Same month',C.same],["Last month's sentiment",C.lag]];
   const draw=i=>{cur=i;box.replaceChildren();const data=sets[i][1],bins=[];for(let b=-5;b<4;b++)bins.push({lo:b/10,hi:(b+1)/10,g:[]});
    data.forEach(r=>{const j=Math.min(8,Math.max(0,Math.floor(r[1]*10)+5));bins[j].g.push(r)});
    vbars(box,bins.map(b=>({l:(b.lo>0?'+':'')+b.lo.toFixed(1),v:[b.g.length],t:`<b>r from ${b.lo.toFixed(1)} to ${b.hi.toFixed(1)}</b>: ${b.g.length} game${b.g.length===1?'':'s'}`+(b.g.length?`<br>${b.g.sort((x,y)=>x[1]-y[1]).map(r=>nm(r[0])+' ('+r[1].toFixed(2)+(r[2]<.05?', significant':'')+')').join(', ')}`:'')})),{label:'Distribution of correlations',h:190,yf:v=>Math.round(v),onSel:it=>dl.set(it.t)})};
   h.append(tabs(sets.map(s=>s[0]),0,draw),box);dl.set=det(h,'Tap a bar to see which games fall in it.');draw(0);
   h.append(insight(`<b>Insight:</b> ${C.flat.length} of ${C.total} games have no real sentiment variation, so ARX cannot be run on them. Among the games that do, the relationship is close to zero, and the ${sg.length} significant ones (${sg.map(r=>nm(r[0])+' '+(r[1]>0?'+':'')+r[1].toFixed(2)).join(' and ')}) point in opposite directions, about what chance alone would give across ${C.same.length} tests. So ARX was inconclusive because the data carries little signal, not because the method failed. Testing it properly needs reliable monthly sentiment and user figures.`))}}
 ])};

function shop(host,c){
 journey(host,[
 {t:'The idea',sub:c.idea,draw:h=>{
   const chips=mk('div','chips2');const out=mk('div','ldet','Tap a '+c.cn+' to explore.');
   c.cats.forEach((x,i)=>{const b=mk('button',null,esc(x[0]));b.type='button';b.style.setProperty('--d',(i*.4)+'s');b.onclick=()=>{[...chips.children].forEach(y=>y.classList.remove('on'));b.classList.add('on');out.innerHTML=x[1]};chips.append(b)});h.append(chips,out);
   if(c.box){const bx=mk('div');bx.style.marginTop='16px';bx.innerHTML=`<div class="box" id="bx"><div class="bd"></div><div class="rb"></div><div class="lid"></div><span class="sp">✨</span><span class="sp">🎁</span></div><div class="ltabs" style="justify-content:center;margin-top:10px"></div><p class="lnote" style="text-align:center" id="bt"></p>`;h.append(bx);
    const box=bx.querySelector('#bx'),bt=bx.querySelector('#bt'),tb=bx.querySelector('.ltabs');let cur=0;
    const upd=()=>{box.style.setProperty('--c',c.box[cur][2]);bt.innerHTML=`<b>${c.box[cur][0]}</b> box, ${c.box[cur][1]}. What is inside stays a surprise.`};
    c.box.forEach((x,i)=>{const b=mk('button',i?'':'on',x[0]+' · '+x[1]);b.type='button';b.onclick=()=>{[...tb.children].forEach(y=>y.classList.remove('on'));b.classList.add('on');cur=i;box.classList.remove('open');upd()};tb.append(b)});
    const op=mk('button','lbtn gold','Open the box');op.type='button';op.onclick=()=>{box.classList.toggle('open');op.textContent=box.classList.contains('open')?'Close the box':'Open the box'};tb.after(op);op.style.cssText='display:block;margin:6px auto 0';upd()}}},
 {t:'Prompts',sub:'ChatGPT helped with the prompts and the homepage reference images. The ideas are mine.',draw:h=>h.append(flow(c.p))},
 {t:'Code',sub:'Claude wrote the code from those ideas.',draw:h=>h.append(flow(c.k))},
 {t:'Live site',sub:c.live,draw:h=>{const a=mk('a','lbtn gold',`Visit ${c.host} ↗`);a.href=c.url;a.target='_blank';a.rel='noopener noreferrer';a.style.display='inline-block';h.append(a);if(c.extra)h.append(insight(c.extra));h.append(note('Developed as a project. No sales or traffic figures are claimed.'))}}
 ])}
function flow(items){const f=mk('div','flow'),d=mk('div','ldet','Tap a card.');items.forEach((x,i)=>{const b=mk('button',i?'':'on',`<b>${esc(x[0])}</b>${esc(x[1])}`);b.type='button';b.onclick=()=>{[...f.children].forEach(y=>y.classList.remove('on'));b.classList.add('on');d.innerHTML=x[2]};f.append(b)});d.innerHTML=items[0][2];const w=mk('div');w.append(f,d);return w}

labs.lucky=host=>shop(host,{idea:'Mystery gift boxes for kids, ladies and men, plus gifts. The product range and website structure are mine.',cn:'category',cats:[['Kids','A Lucky Scoop box for kids.'],['Ladies','A Lucky Scoop box for ladies.'],['Men','A Lucky Scoop box for men.'],['Gifts','Gift boxes and gift ideas.']],
 box:[['Mini','£35','#ff9ec0'],['Medium','£60','#ffd166'],['Large','£85','#7fe3ff']],
 p:[['Prompts','Written with ChatGPT','ChatGPT helped write the prompts for the website.'],['References','Homepage images','ChatGPT helped create reference images for the homepage look.']],
 k:[['Homepage','Set up with Claude','Claude wrote the code for the homepage setup.'],['Structure','My design','The structure and product range were chosen by me.']],
 live:'The store runs on Shopify.',url:'https://paluckyscoop.co.uk/',host:'paluckyscoop.co.uk'});
labs.nat=host=>shop(host,{idea:'Traditional Indian foods, delivering across India. The product range and website structure are mine.',cn:'product type',cats:[['Ghee','Homemade buffalo ghee.'],['Spices','Spice powders and masalas.'],['Leaf powders','Herbal and leaf powders such as moringa.'],['Oils','Cooking oils.'],['Pastes','Pastes and cooking ingredients.'],['Sweets','Sweets, snacks and laddoos.']],
 p:[['Prompts','Written with ChatGPT','ChatGPT helped write the prompts for the website.'],['References','Homepage images','ChatGPT helped create reference images for the homepage look.']],
 k:[['Homepage','Set up with Claude','Claude wrote the code for the homepage setup.'],['Chatbot','Built with Claude','Claude wrote the code for the chatbot.'],['Maddy','Live on the store','Maddy is an animated shopping assistant. She chats, shows product cards with size pickers, answers delivery questions honestly and carries items to the cart.']],
 live:'The store runs on Shopify and delivers across India.',url:'https://panaturalsonline.com/',host:'panaturalsonline.com',extra:'<b>Live now:</b> Maddy, an animated shopping assistant, chats with customers and carries items to the cart.'});

/* ---------- hook into the detail view ---------- */
const body=document.getElementById('dbody');if(!body)return;
function inject(){if(body.querySelector('.lab'))return;const t=body.querySelector('#dtitle');if(!t)return;
 const key=Object.keys(PROJ).find(k=>PROJ[k].title===t.textContent);if(!key||!labs[key])return;
 const tiles=body.querySelector('.tiles');if(!tiles)return;
 const lab=mk('section','lab');lab.setAttribute('aria-label','Interactive output');lab.innerHTML='<h3>From raw data to insight</h3><p class="lsub">Tap the steps or press play. Everything here is drawn from the real project files.</p>';
 if(key==='lucky'||key==='nat')lab.firstChild.textContent='From idea to live store';
 tiles.after(lab);
 if(key==='ecom'||key==='bank'){body.querySelectorAll('.dgrid .viz').forEach(v=>{const s=v.closest('.dsec');if(s)s.remove()})}
 try{labs[key](lab)}catch(e){console.warn('lab failed',key,e);lab.remove()}}
new MutationObserver(inject).observe(body,{childList:true});inject();
})();
