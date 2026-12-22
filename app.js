
const BANKS={"piano": ["A0", "A1", "A2", "A3", "A4", "A5", "A6", "A7", "C1", "C2", "C3", "C4", "C5", "C6", "C7", "C8", "D#1", "D#2", "D#3", "D#4", "D#5", "D#6", "D#7", "F#1", "F#2", "F#3", "F#4", "F#5", "F#6", "F#7"], "violon": ["A3", "A4", "A5", "A6", "C3", "C4", "C5", "C6", "C7", "D#3", "D#4", "D#5", "D#6", "F#3", "F#4", "F#5", "F#6"]};
const $=s=>document.querySelector(s),nc=$('#n'),kc=$('#k'),N=nc.getContext('2d'),K=kc.getContext('2d');
const NAMES=['do','do♯','ré','ré♯','mi','fa','fa♯','sol','sol♯','la','la♯','si'];
const BASE=['#2f80ed','#f2994a','#f2c94c','#eb6aa8','#27ae60','#e74c3c','#9b59b6'],NAT=[0,0,1,1,2,3,3,4,4,5,5,6];
const isB=m=>[1,3,6,8,10].includes(m%12);
function dark(h,k){const v=parseInt(h.slice(1),16);return'#'+[v>>16&255,v>>8&255,v&255].map(c=>Math.round(c*(1-k)).toString(16).padStart(2,'0')).join('')}
let useCol=true,spd=1,man={};const defPal=()=>Array.from({length:12},(_,pc)=>isB(pc)?dark(BASE[NAT[pc]],.3):BASE[NAT[pc]]);let pal=defPal();
const col=m=>useCol?pal[m%12]:isB(m)?'#6e737b':'#9aa0a8';
const ink=m=>{const v=parseInt(col(m).slice(1),16);return(.299*(v>>16)+.587*(v>>8&255)+.114*(v&255))>150?'#1b1b1b':'#fff'};
const LO=21,HI=108,wi={};let nw=0;for(let m=LO;m<=HI;m++){if(isB(m))wi[m]=nw-1;else wi[m]=nw++}
let dpr=devicePixelRatio||1,w=300,hN=300,KH=110,W=36,first=wi[48],t0=0,PPB=56,bpm=90,notes=[],sel=null,playing=null,stops=[],C={};const pressed=new Map();
const kx=m=>{if(isB(m)){const c=(wi[m]+1-first)*W;return[c-.3*W,c+.3*W]}return[(wi[m]-first)*W,(wi[m]+1-first)*W]};
function at(x,blk=true){if(blk)for(let m=LO;m<=HI;m++)if(isB(m)){const[a,b]=kx(m);if(x>=a&&x<=b)return m}
for(let m=LO;m<=HI;m++)if(!isB(m)){const[a,b]=kx(m);if(x>=a&&x<b)return m}return null}
const Y=b=>hN-(b-t0)*PPB,T=y=>t0+(hN-y)/PPB;
let sub=1;const md=()=>Math.min(.25,1/sub);
const snap=b=>{const r=Math.round(b*sub)/sub;return Math.abs(b-r)<.12/sub?r:Math.max(0,b)};
/* son */
const ac=new(window.AudioContext||window.webkitAudioContext)(),S=[];let ready=false;
const BK={piano:[],violon:[]},LD={};let snd='piano';
function loadBank(n){return LD[n]||(LD[n]=(async()=>{const pc={C:0,'C#':1,D:2,'D#':3,E:4,F:5,'F#':6,G:7,'G#':8,A:9,'A#':10,B:11};
for(const nm of BANKS[n]){const r=await fetch(n+'_'+nm.replace('#','s')+'.ogg');const buf=await ac.decodeAudioData(await r.arrayBuffer()),mm=nm.match(/^([A-G]#?)(\d)$/);BK[n].push({m:12*(+mm[2]+1)+pc[mm[1]],buf})}})())}
function useSound(n){snd=BANKS[n]?n:'piano';ready=BK[snd].length>0;document.querySelectorAll('.sq').forEach(b=>b.classList.toggle('on',b.dataset.s===snd));
if(!ready){$('#st').textContent='Chargement du son…';loadBank(snd).then(()=>{if(BK[snd].length){ready=true;$('#st').textContent=''}}).catch(()=>{$('#st').textContent='Son indisponible'})}}
function tone(m,dur,when){if(!ready)return()=>{};when=when??ac.currentTime;const s=BK[snd].reduce((a,b)=>Math.abs(b.m-m)<Math.abs(a.m-m)?b:a);
const src=ac.createBufferSource(),g=ac.createGain();src.buffer=s.buf;src.playbackRate.value=2**((m-s.m)/12);
g.gain.setValueAtTime(0,when);g.gain.linearRampToValueAtTime(.85,when+.004);src.connect(g).connect(ac.destination);src.start(when);
const stop=()=>{try{const t=Math.max(ac.currentTime,when);g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(g.gain.value,t);g.gain.linearRampToValueAtTime(0,t+.25);src.stop(t+.3)}catch(e){}};
if(dur){const e=when+dur;g.gain.setValueAtTime(.85,e);g.gain.linearRampToValueAtTime(0,e+.2);src.stop(e+.25)}return stop}
const wake=()=>{if(ac.state!=='running')ac.resume()};
/* dessin */
function css(){const s=getComputedStyle(document.documentElement);['--grid','--wk','--bk','--line','--fg'].forEach(v=>C[v]=s.getPropertyValue(v).trim())}
function drawK(){K.clearRect(0,0,w,KH);const bh=KH*.6;
for(let m=LO;m<=HI;m++){if(isB(m))continue;const[a,b]=kx(m);if(b<0||a>w)continue;
K.fillStyle=pressed.has(m)?col(m):C['--wk'];K.fillRect(a,0,b-a,KH);K.strokeStyle=C['--line'];K.strokeRect(a+.5,.5,b-a-1,KH-1);
K.fillStyle=col(m);K.fillRect(a+2,KH-8,b-a-4,6);
if($('#nm').checked&&W>26){K.fillStyle='#23221f';K.font='11px system-ui';K.textAlign='center';K.fillText(NAMES[m%12],(a+b)/2,KH-16)}}
for(let m=LO;m<=HI;m++){if(!isB(m))continue;const[a,b]=kx(m);if(b<0||a>w)continue;
K.fillStyle=pressed.has(m)?col(m):C['--bk'];K.fillRect(a,0,b-a,bh);K.fillStyle=col(m);K.fillRect(a+2,bh-6,b-a-4,4)}}
function drawN(){N.clearRect(0,0,w,hN);N.lineWidth=1;N.strokeStyle=C['--grid'];
for(let m=LO;m<=HI;m++)if(!isB(m)){const x=Math.round(kx(m)[0])+.5;if(x>0&&x<w){N.beginPath();N.moveTo(x,0);N.lineTo(x,hN);N.stroke()}}
for(let k=Math.ceil(t0*sub);Y(k/sub)>=0;k++){const y=Math.round(Y(k/sub))+.5;N.globalAlpha=k%sub?.5:1;N.beginPath();N.moveTo(0,y);N.lineTo(w,y);N.stroke()}N.globalAlpha=1;
for(const n of notes){const[a,b]=kx(n.m);if(b<0||a>w)continue;const y1=Y(n.s+n.d),y2=Y(n.s);if(y2<0||y1>hN)continue;
N.fillStyle=col(n.m);N.beginPath();N.roundRect(a+1.5,y1,b-a-3,y2-y1,5);N.fill();
if($('#nn').checked&&y2-y1>16&&b-a>=18){N.fillStyle=ink(n.m);N.font='11px system-ui';N.textAlign='center';N.fillText(NAMES[n.m%12],(a+b)/2,y2-5)}
if(ms.has(n)){N.strokeStyle=C['--fg'];N.lineWidth=3;N.stroke();N.lineWidth=1}if(n===sel){const cx=(a+b)/2;
for(const y of[y1,y2]){const L=Math.max(7.5,(b-a)*.15);N.strokeStyle='#e6e6ea';N.lineWidth=4.5;N.lineCap='round';N.beginPath();N.moveTo(cx-L,y);N.lineTo(cx+L,y);N.stroke();N.lineCap='butt';N.lineWidth=1}}}
if(playing&&playing.b!=null){const y=Y(playing.b);N.strokeStyle=C['--fg'];N.lineWidth=2;N.beginPath();N.moveTo(0,y);N.lineTo(w,y);N.stroke();N.lineWidth=1}
if(!notes.length){N.fillStyle=C['--fg'];N.globalAlpha=.55;N.font='14px system-ui';N.textAlign='center';N.fillText('Touchez ici pour poser une note',w/2,hN/2);N.fillText('Glissez pour défiler · appui long pour supprimer',w/2,hN/2+22);N.globalAlpha=1}}
const draw=()=>{drawN();drawK()};
function layout(){css();kc.style.height=KH+'px';w=nc.clientWidth;hN=nc.clientHeight;
nc.width=w*dpr;nc.height=hN*dpr;kc.width=w*dpr;kc.height=KH*dpr;N.setTransform(dpr,0,0,dpr,0,0);K.setTransform(dpr,0,0,dpr,0,0);clampV();draw()}
function khf(){return Math.round(160-90*(W-w/21)/(w/5-w/21))}
function clampV(){W=Math.max(w/21,Math.min(w/5,W));first=Math.max(0,Math.min(nw-w/W,first))}
addEventListener('resize',layout);matchMedia('(prefers-color-scheme:dark)').addEventListener('change',layout);
/* zone des notes */
const pos=(e,c)=>{const r=c.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}};
function hit(p){for(let i=notes.length-1;i>=0;i--){const n=notes[i],[a,b]=kx(n.m);if(p.x>=a&&p.x<=b&&p.y>=Y(n.s+n.d)&&p.y<=Y(n.s))return n}return null}
const ms=new Set();const fixSel=()=>{sel=ms.size===1?[...ms][0]:null};function clr(){sel=null;ms.clear()}
let g=null;
nc.addEventListener('pointerdown',e=>{wake();nc.setPointerCapture(e.pointerId);const p=pos(e,nc);g={x:p.x,y:p.y,ly:p.y,mode:'tap',n:null,moved:false};
if(sel){const[a,b]=kx(sel.m),y1=Y(sel.s+sel.d),y2=Y(sel.s),r=Math.max(8,Math.min(16,(y2-y1)*.3)),ok=Math.abs(p.x-(a+b)/2)<(b-a)/2+8;if(ok&&Math.abs(p.y-y1)<r)g.mode='top';else if(ok&&Math.abs(p.y-y2)<r)g.mode='bot'}
if(g.mode==='tap'){g.n=hit(p);if(g.n){g.s0=g.n.s;g.s0m=new Map([...ms].map(n=>[n,n.s]))}if(g.n)g.timer=setTimeout(()=>{if(!g.moved){notes=notes.filter(q=>q!==g.n);ms.delete(g.n);fixSel();g.done=true;navigator.vibrate&&navigator.vibrate(30);draw()}},800)}});
nc.addEventListener('pointermove',e=>{if(!g||g.done)return;const p=pos(e,nc);
if(g.mode==='top'){sel.d=Math.max(md(),snap(T(p.y))-sel.s);draw()}
else if(g.mode==='bot'){const end=sel.s+sel.d,s=Math.max(0,Math.min(snap(T(p.y)),end-md()));sel.d=end-s;sel.s=s;draw()}
else{if(!g.moved&&Math.hypot(p.x-g.x,p.y-g.y)>10){g.moved=true;clearTimeout(g.timer)}if(g.moved){if(g.n&&ms.has(g.n)){let dl=snap(Math.max(0,g.s0+(g.y-p.y)/PPB))-g.s0;dl=Math.max(dl,-Math.min(...g.s0m.values()));g.s0m.forEach((s,n)=>n.s=s+dl)}else t0=Math.max(0,t0+(p.y-g.ly)/PPB);draw()}}g.ly=p.y});
nc.addEventListener('pointerup',e=>{if(!g)return;clearTimeout(g.timer);
if(!g.done&&!g.moved&&g.mode==='tap'){const p=pos(e,nc);
if(g.n){if(ms.size>1&&ms.has(g.n))ms.delete(g.n);else ms.add(g.n);fixSel();if($('#ss').checked&&ms.has(g.n))tone(g.n.m,.7)}else if(ms.size)clr();
else{const m=at(p.x);if(m){notes.push({m,s:Math.max(0,Math.floor(T(p.y)*sub)/sub),d:1/sub});if($('#sn').checked)tone(m,.7)}}draw()}g=null});
nc.addEventListener('pointercancel',()=>{if(g)clearTimeout(g.timer);g=null});
/* clavier */
const kp=new Map();let pd=0;
const rel=id=>{const q=kp.get(id);if(q&&q.m!=null){q.stop&&q.stop();pressed.delete(q.m);q.m=null}};
kc.addEventListener('pointerdown',e=>{wake();kc.setPointerCapture(e.pointerId);const p=pos(e,kc),m=at(p.x,p.y<KH*.6),q={lx:p.x,sx:p.x,x:p.x,y:p.y,m,pan:false};kp.set(e.pointerId,q);
if(kp.size===1&&m!=null){pressed.set(m,1);q.stop=tone(m);draw()}else{[...kp.keys()].forEach(rel);pd=0;draw()}});
kc.addEventListener('pointermove',e=>{const q=kp.get(e.pointerId);if(!q)return;const p=pos(e,kc);q.x=p.x;q.y=p.y;
if(kp.size===2){const[a,b]=[...kp.values()],d=Math.hypot(a.x-b.x,a.y-b.y),cx=(a.x+b.x)/2;
if(pd){const u=first+cx/W;W*=d/pd;clampV();first=u-cx/W;layout()}pd=d}
else if(kp.size===1){if(!q.pan&&Math.abs(p.x-q.sx)>10){q.pan=true;rel(e.pointerId);draw()}
if(q.pan){first-=(p.x-q.lx)/W;clampV();draw()}}q.lx=p.x});
const kend=e=>{rel(e.pointerId);kp.delete(e.pointerId);pd=0;draw()};
kc.addEventListener('pointerup',kend);kc.addEventListener('pointercancel',kend);
/* lecture */
function stopP(){stops.forEach(f=>f());stops=[];playing=null;$('#pl').textContent='▶';$('#pa').textContent='▶ Lire toutes les capsules';drawN()}
function loop(){if(!playing)return;let b=(ac.currentTime-playing.st)/playing.spb;
if(b>playing.end+.5){stopP();return}
if(playing.segs){const s=[...playing.segs].reverse().find(s=>b>=s.off)||playing.segs[0];if(playing.cur!==s.i){playing.cur=s.i;loadCap(s.i)}b-=s.off}
playing.b=b;if(b>t0+hN/PPB*.85||b<t0)t0=Math.max(0,b-1);drawN();requestAnimationFrame(loop)}
$('#pl').onclick=()=>{if(playing){stopP();return}if(!ready||!notes.length)return;wake();clr();const spb=60/(bpm*spd),st=ac.currentTime+.15;
stops=notes.map(n=>tone(n.m,n.d*spb,st+n.s*spb));playing={st,spb,end:Math.max(...notes.map(n=>n.s+n.d))};$('#pl').textContent='■';loop()};
const setB=v=>{bpm=Math.max(30,Math.min(240,v));$('#bp').textContent=bpm};
$('#bm').onclick=()=>setB(bpm-5);$('#bq').onclick=()=>setB(bpm+5);$('#nm').onchange=drawK;
const zv=f=>{PPB=Math.max(24,Math.min(160,PPB*f));draw()};$('#zp').onclick=()=>zv(1.25);$('#zm').onclick=()=>zv(.8);
/* capsules et tiroir */
const caps=[];let act=-1,capN=0;
const cl=o=>JSON.parse(JSON.stringify(o)),dirty=()=>act>=0?JSON.stringify(notes)!==JSON.stringify(caps[act].notes):notes.length>0;
const toast=t=>{const e=$('#tm');e.textContent=t;e.style.display='block';clearTimeout(toast.t);toast.t=setTimeout(()=>e.style.display='none',1600)};
const dr=$('#dr'),sc=$('#sc'),tg=o=>{dr.classList.toggle('o',o);sc.classList.toggle('o',o)};
$('#mb').onclick=()=>tg(true);sc.onclick=()=>tg(false);
function loadCap(i){const c=caps[i];notes=cl(c.notes);W=c.W;first=c.first;act=i;clr();t0=c.v?c.v.t0:0;if(c.v)PPB=c.v.PPB;tg(false);layout();list()}
function newCap(){notes=[];act=-1;clr();t0=0;tg(false);list();draw()}
function save(){const c={notes:cl(notes),W,first,KH,ign:act>=0&&!!caps[act].ign,name:act>=0?caps[act].name||'':'',num:act>=0?caps[act].num:++capN,v:{w,hN,PPB,t0}};if(act<0){caps.push(c);act=caps.length-1}else caps[act]=c;list();persist();toast('Capsule enregistrée')}
function ask(q,a,b,inp){return new Promise(r=>{$('#mq').textContent=q;$('#mi').style.display=inp==null?'none':'';if(inp!=null){$('#mi').value=inp;setTimeout(()=>$('#mi').focus(),60)}$('#m1').textContent=a;$('#m2').textContent=b||'';$('#m2').style.display=b?'':'none';$('#md').style.display='flex';
const f=v=>{$('#md').style.display='none';r(v)};$('#m1').onclick=()=>f(1);$('#m2').onclick=()=>f(2);$('#m3').onclick=()=>f(0)})}
async function go(fn){if(playing)stopP();if(dirty()){const v=await ask('Cette capsule a des changements non enregistrés.','Enregistrer','Ignorer');if(!v)return;if(v===1)save()}fn()}
function thumb(c,cv,full){const v=c.v||{w,hN,PPB,t0:0},w0=v.w,h0=v.hN,PP=v.PPB,T0=v.t0,Wc=c.W,fi=c.first,K0=c.KH,tot=h0+K0;
const bw=full?1600:cv.clientWidth,bh=full?Math.round(1600*tot/w0):cv.clientHeight;if(!bw||!bh)return;const d=full?1:devicePixelRatio||1;cv.width=bw*d;cv.height=bh*d;const x=cv.getContext('2d'),s=Math.min(bw/w0,bh/tot);
x.scale(d,d);x.translate((bw-w0*s)/2,(bh-tot*s)/2);x.scale(s,s);x.beginPath();x.rect(0,0,w0,tot);x.clip();x.lineWidth=1/s;
const kk=m=>{if(isB(m)){const q=(wi[m]+1-fi)*Wc;return[q-.3*Wc,q+.3*Wc]}return[(wi[m]-fi)*Wc,(wi[m]+1-fi)*Wc]},Yb=b=>h0-(b-T0)*PP;
x.fillStyle=C['--bg'];x.fillRect(0,0,w0,h0);x.strokeStyle=C['--grid'];
for(let b=Math.ceil(T0);Yb(b)>=0;b++){x.beginPath();x.moveTo(0,Yb(b));x.lineTo(w0,Yb(b));x.stroke()}
for(const n of c.notes){const[a,b]=kk(n.m);x.fillStyle=col(n.m);x.beginPath();x.roundRect(a+1.5,Yb(n.s+n.d),b-a-3,n.d*PP,5);x.fill()}
x.translate(0,h0);
for(let m=LO;m<=HI;m++)if(!isB(m)){const[a,b]=kk(m);if(b<0||a>w0)continue;x.fillStyle=C['--wk'];x.fillRect(a,0,b-a,K0);x.strokeStyle=C['--line'];x.strokeRect(a,0,b-a,K0);x.fillStyle=col(m);x.fillRect(a+2,K0-8,b-a-4,6)}
for(let m=LO;m<=HI;m++)if(isB(m)){const[a,b]=kk(m);if(b<0||a>w0)continue;x.fillStyle=C['--bk'];x.fillRect(a,0,b-a,K0*.6);x.fillStyle=col(m);x.fillRect(a+2,K0*.6-6,b-a-4,4)}}
function list(){const e=$('#cl');e.innerHTML='';
caps.forEach((c,i)=>{const d=document.createElement('div');d.className='c'+(i===act?' a':'')+(c.ign?' ig':'');d.innerHTML='<canvas class="th"></canvas><div class="ct"><div class="nm"></div><div class="ft"><small>'+c.notes.length+' note'+(c.notes.length>1?'s':'')+'</small></div></div>';d.querySelector('.nm').textContent=c.name||'Capsule '+c.num;
d.onclick=()=>{if(dg.done)return;if(i!==act)go(()=>loadCap(i))};
d.onpointerdown=ev=>{if(ev.target.tagName==='BUTTON')return;const id=ev.pointerId;dg.x=ev.clientX;dg.y0=ev.clientY;clearTimeout(dg.t);
dg.t=setTimeout(()=>{dg.on=true;dg.t2=i;d.setPointerCapture(id);d.classList.add('dg');navigator.vibrate&&navigator.vibrate(20)},500)};
d.onpointermove=ev=>{if(!dg.on){if(Math.hypot(ev.clientX-dg.x,ev.clientY-dg.y0)>8)clearTimeout(dg.t);return}
const its=[...$('#cl').children],hh=d.offsetHeight+6,dy=ev.clientY-dg.y0,t=Math.max(0,Math.min(caps.length-1,i+Math.round(dy/hh)));dg.t2=t;
its.forEach((o,j)=>{o.style.transform=j===i?'translateY('+dy+'px)':(i<t&&j>i&&j<=t)?'translateY('+-hh+'px)':(i>t&&j<i&&j>=t)?'translateY('+hh+'px)':''})};
d.onpointerup=d.onpointercancel=()=>{clearTimeout(dg.t);if(!dg.on)return;dg.on=false;dg.done=true;setTimeout(()=>dg.done=false,80);const t=dg.t2;
if(t!==i){const[c]=caps.splice(i,1);caps.splice(t,0,c);if(act===i)act=t;else if(i<act&&t>=act)act--;else if(i>act&&t<=act)act++}list()};
const x=document.createElement('button');x.textContent='⋮';x.setAttribute('aria-label','Options de la capsule');
x.onclick=ev=>{ev.stopPropagation();openPm(i,x)};
d.querySelector('.ft').append(x);e.append(d);thumb(c,d.querySelector('.th'))});
if(act<0){const d=document.createElement('div');d.className='c a';d.innerHTML='<canvas class="th"></canvas><div class="ct"><div class="nm">Nouvelle capsule</div><small>non enregistrée</small></div>';e.append(d)}}
$('#cp').onclick=save;$('#cn').onclick=()=>go(newCap);
function startAll(){if(!ready)return;if(!caps.some(c=>!c.ign)){toast(caps.length?'Toutes les capsules sont ignorées':'Aucune capsule enregistrée');return}wake();tg(false);const spb=60/(bpm*spd),st=ac.currentTime+.15;let off=0;const segs=[];
caps.forEach((c,i)=>{if(c.ign)return;const len=Math.max(1,...c.notes.map(n=>n.s+n.d));c.notes.forEach(n=>stops.push(tone(n.m,n.d*spb,st+(off+n.s)*spb)));segs.push({off,i});off+=len+1});
playing={st,spb,end:off,segs,cur:-1};$('#pa').textContent='■ Arrêter';loop()}
$('#pa').onclick=()=>playing?stopP():go(startAll);
const pm=$('#pm');let pi=-1;
function openPm(i,b){pi=i;$('#pi').textContent=caps[i].ign?'Ne plus ignorer':'Ignorer';pm.style.display='flex';const r=b.getBoundingClientRect();pm.style.top=Math.min(r.bottom+4,innerHeight-200)+'px';pm.style.left=Math.max(8,r.right-pm.offsetWidth)+'px'}
addEventListener('pointerdown',e=>{if(!pm.contains(e.target)&&e.target.textContent!=='⋮')pm.style.display='none'});
$('#pr').onclick=async()=>{pm.style.display='none';const i=pi;if(await ask('Nom de la capsule','OK',null,caps[i].name||'')===1){caps[i].name=$('#mi').value.trim();list()}};
$('#pd').onclick=()=>{pm.style.display='none';caps.splice(pi+1,0,{...cl(caps[pi]),ign:false,num:++capN,name:caps[pi].name?caps[pi].name+' (copie)':''});if(act>pi)act++;list();toast('Capsule dupliquée')};
$('#pi').onclick=()=>{pm.style.display='none';caps[pi].ign=!caps[pi].ign;list()};
$('#px').onclick=async()=>{pm.style.display='none';const i=pi;if(await ask('Supprimer « '+(caps[i].name||'Capsule '+caps[i].num)+' » ?','Supprimer')!==1)return;caps.splice(i,1);if(act===i){act=-1;notes=[];clr()}else if(act>i)act--;list();draw()};
const dg={};$('#cl').addEventListener('touchmove',e=>{if(dg.on)e.preventDefault()},{passive:false});
$('#gr').onclick=()=>{const q=$('#so');q.hidden=!q.hidden};
$('#zo').onchange=()=>{$('#zr').style.display=$('#zo').checked?'':'none'};$('#nn').onchange=draw;
/* couleurs, vitesse, réglages */
const h2c=(H,S,L)=>{S/=100;L/=100;const a=S*Math.min(L,1-L),f=n=>{const k=(n+H/30)%12;return Math.round(255*(L-a*Math.max(-1,Math.min(k-3,9-k,1))))};return'#'+[f(0),f(8),f(4)].map(v=>v.toString(16).padStart(2,'0')).join('')};
const c2h=hx=>{const v=parseInt(hx.slice(1),16),r=(v>>16)/255,g=(v>>8&255)/255,b=(v&255)/255,M=Math.max(r,g,b),m=Math.min(r,g,b),L=(M+m)/2,d=M-m;let H=0,S=0;if(d){S=d/(1-Math.abs(2*L-1));H=M===r?((g-b)/d+6)%6:M===g?(b-r)/d+2:(r-g)/d+4;H*=60}return[Math.round(H)%360,Math.round(S*100),Math.round(L*100)]};
const inkH=hx=>{const v=parseInt(hx.slice(1),16);return(.299*(v>>16)+.587*(v>>8&255)+.114*(v&255))>150?'#1b1b1b':'#fff'};
let cpc=-1,after='';
function swatches(){const e=$('#sw');e.innerHTML='';const nat=[0,2,4,5,7,9,11];
const mk=(pc,c,r)=>{const b=document.createElement('button');b.className='sw'+(pc===cpc?' s':'');b.style.cssText='grid-column:'+c+' / span 2;grid-row:'+r+';background:'+pal[pc]+';color:'+inkH(pal[pc]);b.textContent=NAMES[pc];b.onclick=()=>pick(pc);e.append(b)};
[1,3,6,8,10].forEach(pc=>mk(pc,nat.indexOf(pc-1)*2+2,1));nat.forEach((pc,i)=>mk(pc,i*2+1,2));
$('#crs').textContent=cpc>=0?'Cette note par défaut':'Toutes les couleurs par défaut'}
function upd(){const H=+$('#rh').value,S=+$('#rs').value,L=+$('#rl').value;after=h2c(H,S,L);$('#pa1').style.background=after;
$('#rh').style.background='linear-gradient(90deg,'+[0,60,120,180,240,300,359].map(x=>h2c(x,S,L)).join(',')+')';
$('#rs').style.background='linear-gradient(90deg,'+h2c(H,0,L)+','+h2c(H,100,L)+')';
$('#rl').style.background='linear-gradient(90deg,#000,'+h2c(H,S,50)+',#fff)'}
function pick(pc){cpc=pc;const[H,S,L]=c2h(pal[pc]);$('#ed').hidden=false;$('#en').textContent='Note : '+NAMES[pc];$('#rh').value=H;$('#rs').value=S;$('#rl').value=L;$('#pa0').style.background=pal[pc];upd();swatches()}
const redo=()=>{swatches();layout();list()};
['#rh','#rs','#rl'].forEach(s=>$(s).oninput=upd);
$('#cc').onclick=()=>{cpc=-1;$('#ed').hidden=true;swatches();$('#cm').style.display='flex'};
$('#cfm').onclick=()=>{$('#cm').style.display='none'};
$('#cok').onclick=()=>{pal[cpc]=after;if(!isB(cpc)&&isB(cpc+1))pal[cpc+1]=dark(after,.3);cpc=-1;$('#ed').hidden=true;redo()};
$('#crs').onclick=()=>{if(cpc<0){pal=defPal();$('#ed').hidden=true;redo();return}const d=defPal();if(isB(cpc))pal[cpc]=dark(pal[cpc-1],.3);else{pal[cpc]=d[cpc];if(isB(cpc+1))pal[cpc+1]=d[cpc+1]}redo();pick(cpc)};
$('#co').onchange=()=>{useCol=$('#co').checked;draw();list()};
$('#dk').onchange=()=>{document.documentElement.dataset.theme=$('#dk').checked?'dark':'light';layout();list()};
$('#zhc').onchange=()=>{$('#zhr').style.display=$('#zhc').checked?'':'none'};
const kz=f=>{const u=first+w/2/W;W*=f;clampV();first=u-w/2/W;clampV();layout()};
$('#zhp').onclick=()=>kz(1.25);$('#zhm').onclick=()=>kz(.8);
const setS=v=>{spd=Math.round(Math.max(.25,Math.min(2,v))*20)/20;$('#vv').textContent='×'+String(spd).replace('.',',')};
$('#vm').onclick=()=>setS(spd-.05);$('#vp').onclick=()=>setS(spd+.05);document.querySelectorAll('.vq').forEach(b=>b.onclick=()=>setS(+b.dataset.v));
const setG=v=>{sub=Math.max(1,Math.min(8,v));$('#gv').textContent=sub;draw()};$('#gm').onclick=()=>setG(sub-1);$('#gp').onclick=()=>setG(sub+1);
document.documentElement.dataset.theme='dark';
list();
layout();
/* accueil et sauvegarde locale */
const OP=['sn','ss','nm','nn','co','zo','zhc'];let GEN={id:'__gen',bpm:90,sub:1,sn:1,ss:1,dk:1,kh:110,pal:null};let musics=[],cur=null,last='',mt=null,sk='modified',sd=-1,favOnly=false,q='';
const DB=new Promise(res=>{try{const r=indexedDB.open('monpiano',1);r.onupgradeneeded=()=>r.result.createObjectStore('m',{keyPath:'id'});r.onsuccess=()=>res(r.result);r.onerror=r.onblocked=()=>res(null)}catch(e){res(null)}});
const tx=async(mode,f)=>{const d=await DB;if(!d)return;return new Promise(r=>{try{const t=d.transaction('m',mode),o=f(t.objectStore('m'));t.oncomplete=()=>r(o&&o.result);t.onerror=t.onabort=()=>r()}catch(e){r()}})};
const dbAll=()=>tx('readonly',s=>s.getAll()),dbPut=m=>tx('readwrite',s=>s.put(m)),dbDel=id=>tx('readwrite',s=>s.delete(id));
const newId=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const mstate=()=>({name:$('#mn').value.trim()||'Sans titre',bpm,spd,sub,snd,pal,opt:Object.fromEntries(OP.map(k=>[k,$('#'+k).checked])),caps,capN});
function persist(){if(!cur)return;const s=JSON.stringify(mstate());if(s===last)return;last=s;Object.assign(cur,JSON.parse(s));cur.modified=Date.now();dbPut(cur)}
setInterval(persist,60000);addEventListener('pagehide',persist);document.addEventListener('visibilitychange',()=>document.hidden&&persist());
function openMusic(m){cur=m;caps.splice(0,caps.length,...cl(m.caps));capN=m.capN;act=-1;notes=[];clr();t0=0;setB(m.bpm);setS(m.spd);setG(m.sub);useSound(m.snd||'piano');pal=cl(m.pal);$('#mn').value=m.name;
OP.forEach(k=>{const e=$('#'+k);e.checked=!!m.opt[k];e.onchange&&e.onchange()});$('#hm').style.display='none';tg(false);layout();list();last=JSON.stringify(mstate())}
$('#bk').onclick=()=>go(()=>{persist();cur=null;renderHome();$('#hm').style.display='flex'});
const LB={name:'titre',created:'date',modified:'récent'};
function renderHome(){const e=$('#hl');e.innerHTML='';$('#ho').textContent=LB[sk];$('#hd').textContent=sd>0?'↑':'↓';$('#hf').textContent=favOnly?'★':'☆';
const a=musics.filter(m=>(!favOnly||m.fav)&&m.name.toLowerCase().includes(q.toLowerCase()));
a.sort((x,y)=>sk==='name'?sd*x.name.localeCompare(y.name,'fr'):sd*(x[sk]-y[sk]));
if(!a.length){e.innerHTML='<p style="opacity:.6;text-align:center">'+(musics.length?'Aucun résultat.':'Aucune musique. Touchez ＋ pour commencer.')+'</p>'}
a.forEach(m=>{const d=document.createElement('div');d.className='m';
d.innerHTML=(m.img?'<img class="mi" alt="">':m.caps.length?'<canvas class="mi"></canvas>':'<div class="mi">🎹</div>')+'<div class="mt"><span></span><small></small></div>';
if(m.img)d.querySelector('img').src=m.img;
d.querySelector('span').textContent=(m.fav?'★ ':'')+m.name;
d.querySelector('small').textContent=m.caps.length+' capsule'+(m.caps.length>1?'s':'')+' · '+new Date(m.modified).toLocaleDateString('fr-FR');
d.onclick=()=>openMusic(m);
const b=document.createElement('button');b.textContent='⋮';b.setAttribute('aria-label','Options de la musique');b.onclick=ev=>{ev.stopPropagation();openMm(m,b)};d.append(b);e.append(d);if(!m.img&&m.caps.length)withMusic(m,()=>thumb(m.caps[0],d.querySelector('canvas.mi')))})}
$('#hn').onclick=()=>{const t=Date.now(),m={id:newId(),name:'Nouvelle musique',fav:false,created:t,modified:t,img:'',bpm:GEN.bpm,spd:1,sub:GEN.sub,snd:'piano',pal:cl(GEN.pal),opt:{sn:GEN.sn,ss:GEN.ss,nm:0,nn:0,co:1,zo:1,zhc:0},caps:[],capN:0};musics.push(m);dbPut(m);openMusic(m)};
$('#hq').onclick=()=>{const s=$('#hsr');s.hidden=!s.hidden;if(s.hidden){q='';s.value='';renderHome()}else s.focus()};
$('#hsr').oninput=e=>{q=e.target.value;renderHome()};
$('#hf').onclick=()=>{favOnly=!favOnly;renderHome()};
$('#ho').onclick=()=>{const k=Object.keys(LB);sk=k[(k.indexOf(sk)+1)%3];renderHome()};
$('#hd').onclick=()=>{sd=-sd;renderHome()};
$('#hg').onclick=()=>toast('Options générales : à venir');
const mm=$('#mm');
function openMm(m,b){mt=m;$('#mf').textContent=m.fav?'Retirer des favoris':'Ajouter aux favoris';mm.style.display='flex';const r=b.getBoundingClientRect();mm.style.top=Math.min(r.bottom+4,innerHeight-330)+'px';mm.style.left=Math.max(8,r.right-mm.offsetWidth)+'px'}
addEventListener('pointerdown',e=>{if(!mm.contains(e.target)&&e.target.textContent!=='⋮')mm.style.display='none'});
$('#mf').onclick=()=>{mm.style.display='none';mt.fav=!mt.fav;dbPut(mt);renderHome()};
$('#mr').onclick=async()=>{mm.style.display='none';const m=mt;if(await ask('Nom de la musique','OK',null,m.name)===1){m.name=$('#mi').value.trim()||m.name;dbPut(m);renderHome()}};
$('#mg').onclick=()=>{mm.style.display='none';$('#fi').click()};
function resize(f){return new Promise(r=>{const fr=new FileReader();fr.onload=()=>{const im=new Image();im.onload=()=>{const s=Math.min(im.width,im.height),c=document.createElement('canvas');c.width=c.height=200;c.getContext('2d').drawImage(im,(im.width-s)/2,(im.height-s)/2,s,s,0,0,200,200);r(c.toDataURL('image/jpeg',.8))};im.onerror=()=>r(null);im.src=fr.result};fr.onerror=()=>r(null);fr.readAsDataURL(f)})}
$('#fi').onchange=async()=>{const f=$('#fi').files[0];$('#fi').value='';if(!f||!mt)return;const u=await resize(f);if(u){mt.img=u;dbPut(mt);renderHome()}else toast('Image illisible')};
$('#mc').onclick=()=>{mm.style.display='none';const m=cl(mt),t=Date.now();m.id=newId();m.name+=' (copie)';m.created=m.modified=t;musics.push(m);dbPut(m);renderHome()};
$('#mx').onclick=async()=>{mm.style.display='none';const m=mt;if(await ask('Supprimer « '+m.name+' » ?','Supprimer')!==1)return;musics.splice(musics.indexOf(m),1);dbDel(m.id);renderHome()};
(async()=>{try{navigator.storage&&navigator.storage.persist&&await navigator.storage.persist()}catch(e){}const all=(await dbAll())||[],g=all.find(x=>x.id==='__gen');if(g)Object.assign(GEN,g);if(!GEN.pal)GEN.pal=defPal();musics=all.filter(x=>x.id!=='__gen');KH=GEN.kh||110;setDark(GEN.dk,1);genUI();khUI();useSound('piano');renderHome()})();

/* options générales, export / import, images */
function withMusic(m,f){const sp=pal,su=useCol;pal=m.pal;useCol=!!m.opt.co;try{f()}finally{pal=sp;useCol=su}}
function setDark(v,ns){GEN.dk=v?1:0;document.documentElement.dataset.theme=v?'dark':'light';$('#dk').checked=!!v;$('#gdk').checked=!!v;layout();list();renderHome();if(!ns)dbPut(GEN)}
$('#dk').onchange=()=>setDark($('#dk').checked);$('#gdk').onchange=()=>setDark($('#gdk').checked);
function khUI(){$('#khv').textContent=GEN.kh}
const setKH=d=>{GEN.kh=Math.max(60,Math.min(240,(GEN.kh||110)+d));KH=GEN.kh;khUI();layout();dbPut(GEN)};
$('#khm').onclick=()=>setKH(-10);$('#khp').onclick=()=>setKH(10);
function genUI(){$('#gtv').textContent=GEN.bpm;$('#gnv').textContent=GEN.sub;$('#gsn').checked=!!GEN.sn;$('#gss').checked=!!GEN.ss;$('#gdk').checked=!!GEN.dk}
const gp=(k,d,lo,hi)=>{GEN[k]=Math.max(lo,Math.min(hi,GEN[k]+d));genUI();dbPut(GEN)};
$('#gtm').onclick=()=>gp('bpm',-5,30,240);$('#gtp').onclick=()=>gp('bpm',5,30,240);$('#gnm').onclick=()=>gp('sub',-1,1,8);$('#gnp').onclick=()=>gp('sub',1,1,8);
$('#gsn').onchange=()=>{GEN.sn=+$('#gsn').checked;dbPut(GEN)};$('#gss').onchange=()=>{GEN.ss=+$('#gss').checked;dbPut(GEN)};
$('#hg').onclick=()=>{genUI();$('#go').hidden=false};$('#gx').onclick=()=>{$('#go').hidden=true};
let ptgt='m',svp=null;
$('#gc').onclick=()=>{ptgt='g';svp=pal;pal=cl(GEN.pal);cpc=-1;$('#ed').hidden=true;swatches();$('#cm').style.display='flex'};
function closeCm(){$('#cm').style.display='none';if(ptgt==='g'){GEN.pal=cl(pal);pal=svp;dbPut(GEN)}ptgt='m'}
$('#cfm').onclick=closeCm;
document.querySelectorAll('.sq').forEach(b=>b.onclick=()=>useSound(b.dataset.s));
const slug=s=>(s||'').replace(/[\\/:*?"<>|]+/g,'').trim().replace(/\s+/g,'_')||'sans_titre';
function saveFile(name,blob){
const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();setTimeout(()=>{a.remove();URL.revokeObjectURL(a.href)},4000);toast('Téléchargement : '+name)}
const CT=(()=>{const t=[];for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t.push(c>>>0)}return t})();
const crc32=u=>{let r=-1;for(let i=0;i<u.length;i++)r=(r>>>8)^CT[(r^u[i])&255];return(r^-1)>>>0};
function zip(files){const en=new TextEncoder(),parts=[],cd=[];let off=0;
for(const f of files){const nm=en.encode(f.name),crc=crc32(f.data),sz=f.data.length,l=new DataView(new ArrayBuffer(30));
l.setUint32(0,0x04034b50,true);l.setUint16(4,20,true);l.setUint16(6,0x0800,true);l.setUint16(12,0x21,true);l.setUint32(14,crc,true);l.setUint32(18,sz,true);l.setUint32(22,sz,true);l.setUint16(26,nm.length,true);parts.push(l.buffer,nm,f.data);
const c=new DataView(new ArrayBuffer(46));c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);c.setUint16(8,0x0800,true);c.setUint16(14,0x21,true);c.setUint32(16,crc,true);c.setUint32(20,sz,true);c.setUint32(24,sz,true);c.setUint16(28,nm.length,true);c.setUint32(42,off,true);cd.push(c.buffer,nm);off+=30+nm.length+sz}
const cs=cd.reduce((a,b)=>a+b.byteLength,0),e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,cs,true);e.setUint32(16,off,true);
return new Blob([...parts,...cd,e.buffer],{type:'application/zip'})}
async function exportPng(m){const cs=m.caps.filter(c=>!c.ign);if(!cs.length){toast('Aucune capsule à exporter (les capsules ignorées sont exclues)');return}const sC=C,files=[];
C={'--bg':'#ffffff','--grid':'rgba(0,0,0,.14)','--wk':'#ffffff','--bk':'#26252a','--line':'#9a9a9a','--fg':'#000000'};
try{for(const c of cs){const cv=document.createElement('canvas');withMusic(m,()=>thumb(c,cv,true));const b=await new Promise(r=>cv.toBlob(r,'image/png'));
files.push({name:slug(m.name)+'-'+slug(c.name||'Capsule '+c.num)+'.png',data:new Uint8Array(await b.arrayBuffer())})}}finally{C=sC}
saveFile(slug(m.name)+'-images.zip',zip(files))}
function exportJson(list,name){persist();saveFile(name,new Blob([JSON.stringify({app:'mon-piano',v:1,musics:cl(list)})],{type:'application/json'}))}
$('#gex').onclick=()=>musics.length?exportJson(musics,'mon-piano-'+new Date().toISOString().slice(0,10)+'.json'):toast('Aucune musique à exporter');
$('#me').onclick=()=>{mm.style.display='none';exportJson([mt],slug(mt.name)+'.json')};
$('#mp').onclick=()=>{mm.style.display='none';exportPng(mt)};
$('#dpn').onclick=()=>{persist();exportPng(cur)};
$('#gim').onclick=()=>$('#fj').click();
$('#fj').onchange=async()=>{const f=$('#fj').files[0];$('#fj').value='';if(!f)return;let o;try{o=JSON.parse(await f.text())}catch(e){}
if(!o||o.app!=='mon-piano'||!Array.isArray(o.musics)){toast('Fichier non reconnu');return}
let n=0;for(const x of o.musics){if(!x||typeof x.name!=='string'||!Array.isArray(x.caps)||x.id==='__gen')continue;const t=Date.now(),m={id:newId(),fav:false,created:t,modified:t,img:'',bpm:90,spd:1,sub:1,snd:'piano',pal:defPal(),opt:{sn:1,ss:1,nm:0,nn:0,co:1,zo:1,zhc:0},capN:0,...x};
if(!x.id||musics.some(y=>y.id===x.id)){m.id=newId();if(x.id)m.name+=' (import)'}
if(!Array.isArray(m.pal)||m.pal.length!==12)m.pal=defPal();musics.push(m);dbPut(m);n++}
renderHome();$('#go').hidden=true;toast(n+' musique'+(n>1?'s':'')+' importée'+(n>1?'s':''))};

document.title=APP_NAME;$('#hb').textContent=APP_NAME;$('#go small').textContent+=' Version '+APP_VERSION+'.';
if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
