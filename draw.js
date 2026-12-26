/* Felix's art studio: brushes, shapes, fill, pages, gallery */
(()=>{
const {$,$$,S,save,say,vstop,SFX,L,tx,esc}=window.FV,{TPL,CATS,tplSvg}=window.ART;
const VER='12-26c';
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),TAU=Math.PI*2,rnd=(a=1,b=0)=>b+Math.random()*(a-b);
const svgImg=s=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s)});

/* ---------- colours ---------- */
const COL=[['#e5322d','红色','Red'],['#ff7a1a','橙色','Orange'],['#ffc400','黄色','Yellow'],['#fff06a','柠檬黄','Lemon'],['#9bdc3c','草绿色','Lime green'],['#2fae4f','绿色','Green'],['#0f6b46','深绿色','Dark green'],['#17c3b2','青绿色','Teal'],['#7fd4ff','天蓝色','Sky blue'],['#2583f0','蓝色','Blue'],['#1b2f9e','深蓝色','Dark blue'],['#111111','黑色','Black'],
 ['#a3182a','深红色','Dark red'],['#ff5fa2','粉红色','Pink'],['#ffc2d9','浅粉色','Light pink'],['#c13fd8','紫红色','Magenta'],['#7b3ff2','紫色','Purple'],['#c9b3ff','淡紫色','Lavender'],['#ffd3ae','桃色','Peach'],['#c98a4b','浅棕色','Light brown'],['#7a4420','棕色','Brown'],['#d9a520','金色','Gold'],['#a4abb8','灰色','Gray'],['#ffffff','白色','White']];
const PAPERS=[['#ffffff','白纸','White paper'],['#12143a','夜空纸','Night sky paper'],['#fff3d6','米色纸','Cream paper'],['#bfe6ff','天蓝纸','Sky blue paper'],['#ffd9e6','粉色纸','Pink paper'],['#c9a071','牛皮纸','Brown paper']];
const hex=c=>{const n=parseInt(c.slice(1),16);return[n>>16,n>>8&255,n&255]};
const shade=(c,k)=>{const[r,g,b]=hex(c),t=k>0?255:0,a=Math.abs(k),f=v=>Math.round(v+(t-v)*a);return`rgb(${f(r)},${f(g)},${f(b)})`};
const lum=c=>{const[r,g,b]=hex(c);return(r*299+g*587+b*114)/1000};
const darkPaper=()=>lum(doc.paper)<110;

/* ---------- canvases ---------- */
const paint=$('#paint'),live=$('#live'),lines=$('#lines'),pc=paint.getContext('2d'),lc=live.getContext('2d'),nc=lines.getContext('2d');
const M=mk(1,1),mc=M.getContext('2d'),T=mk(1,1),tc=T.getContext('2d'),R=mk(1,1),rc=R.getContext('2d'),B=mk(1,1),bc=B.getContext('2d');
let doc={id:0,w:0,h:0,paper:'#ffffff',tpl:'',dirty:false,used:false},LA=null;/* LA = how dark the line art is, per pixel */
let undo=[],redo=[];
function setSize(w,h){for(const c of[paint,live,lines,M,T,R,B]){c.width=w;c.height=h}doc.w=w;doc.h=h;fit()}
function fit(){const s=$('#stage').getBoundingClientRect(),k=Math.min(s.width/doc.w,s.height/doc.h)||1,p=$('#paper').style,fill=(v,m)=>m-v<6?m:v,w=fill(Math.floor(doc.w*k),s.width),h=fill(Math.floor(doc.h*k),s.height);p.width=w+'px';p.height=h+'px';p.left=(s.width-w)/2+'px';p.top=(s.height-h)/2+'px'}
/* a new page takes the shape of the space it has, so the paper is as big as it can be */
const shape=()=>{const s=$('#stage').getBoundingClientRect();return clamp(s.width/s.height||4/3,.6,1.8)},even=v=>Math.round(v/2)*2;
const pageSize=()=>{const r=shape(),w=Math.sqrt(3.15e6*r);return[even(w),even(w/r)]};
/* a page with nothing on it follows the screen; a page in use gets more paper around it when the screen has room */
const artBox=(W,H)=>{const k=Math.min(W/400,H/300);return{k,ox:(W-400*k)/2,oy:(H-300*k)/2}};
const artImg=(id,W,H,a)=>{const t=TPL.find(t=>t.id===id);return svgImg(tplSvg(t,W,H).replace('0 0 400 300',`${-a.ox/a.k} ${-a.oy/a.k} ${W/a.k} ${H/a.k}`))};
const near1=(w,h)=>{const r=w/h,q=doc.w/doc.h;return Math.abs(r-q)/r<.003};
async function refit(){if(doc.used||doc.tpl==='import'||!doc.id)return;const[w,h]=pageSize(),d=doc;if(near1(w,h))return;if(!d.tpl){setSize(w,h);return}
 const a=artBox(w,h),im=await artImg(d.tpl,w,h,a);if(doc!==d||d.used||down)return;setSize(w,h);useArt(im,a)}
async function stretch(){if(!doc.used&&doc.tpl!=='import')return refit();
 const d=doc,r=shape(),W=d.w,H=d.h,q=W/H;if(near1(r,1))return;const w=r>q?even(H*r):W,h=r>q?H:even(W/r);if(w*h>6.1e6)return;
 const dx=(w-W)>>1,dy=(h-H)>>1;let a=null,im=null;if(d.art){a={k:d.art.k,ox:d.art.ox+dx,oy:d.art.oy+dy};im=await artImg(d.tpl,w,h,a)}
 if(doc!==d||d.w!==W||d.h!==H)return;if(down){setTimeout(stretch,700);return}
 const old=mk(W,H),L0=LA;old.getContext('2d').drawImage(paint,0,0);setSize(w,h);pc.drawImage(old,dx,dy);old.width=0;
 for(const u of[...undo,...redo])u.b=[u.b[0]+dx,u.b[1]+dy,u.b[2],u.b[3]];
 if(a)useArt(im,a);else if(L0){LA=new Uint8Array(w*h);for(let y=0;y<H;y++)LA.set(L0.subarray(y*W,y*W+W),(y+dy)*w+dx);inkLines();d.lb=null}
 if(d.used)touched()}
let rzT=0;addEventListener('resize',()=>{fit();clearTimeout(rzT);rzT=setTimeout(()=>{if(!down)st.full?stretch():refit()},250)});new ResizeObserver(fit).observe($('#stage'));

/* ---------- paper grain: what makes crayon look like crayon ---------- */
function vnoise(n,cells){const g=new Float32Array(cells*cells).map(()=>Math.random()),o=new Float32Array(n*n),k=cells/n;
 for(let y=0;y<n;y++){const fy=y*k,y0=fy|0,ty=fy-y0,sy=ty*ty*(3-2*ty),a=(y0%cells)*cells,b=((y0+1)%cells)*cells;for(let x=0;x<n;x++){const fx=x*k,x0=fx|0,t=fx-x0,sx=t*t*(3-2*t),x1=(x0+1)%cells;o[y*n+x]=(g[a+x0]*(1-sx)+g[a+x1]*sx)*(1-sy)+(g[b+x0]*(1-sx)+g[b+x1]*sx)*sy}}return o}
function grain(mix,lo,hi,min=0){const n=512,o=new Float32Array(n*n);for(const[c,w]of mix){const v=vnoise(n,c);for(let i=0;i<o.length;i++)o[i]+=v[i]*w}
 const c=mk(n,n),x=c.getContext('2d'),d=x.createImageData(n,n);for(let i=0;i<o.length;i++){let t=clamp((o[i]-lo)/(hi-lo),0,1);t=t*t*(3-2*t);d.data[i*4+3]=255*(min+(1-min)*t)}x.putImageData(d,0,0);return c}
const TEX={};const tex=k=>TEX[k]||(TEX[k]=lc.createPattern({crayon:()=>grain([[150,.5],[64,.25],[256,.25]],.3,.5,.22),pencil:()=>grain([[256,.75],[128,.25]],.16,.74,.3),chalk:()=>grain([[190,.5],[85,.25],[256,.25]],.38,.62,.08),water:()=>grain([[10,.5],[24,.3],[128,.2]],.2,.8,.55)}[k](),'repeat'));

/* ---------- brushes: r = radius for the four sizes, in picture pixels ---------- */
function dot(x,y,r,a=1){mc.globalAlpha=a;mc.beginPath();mc.arc(x,y,r,0,TAU);mc.fill();mc.globalAlpha=1}
function line(x0,y0,x1,y1,r){mc.lineWidth=r*2;mc.beginPath();mc.moveTo(x0,y0);mc.lineTo(x1+(x0===x1&&y0===y1?.01:0),y1);mc.stroke()}
function starPath(c,x,y,r,rot=0,n=5,k=.46){c.beginPath();for(let i=0;i<n*2;i++){const a=rot-Math.PI/2+i*Math.PI/n,q=i%2?r*k:r;c.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}c.closePath()}
let RS=null,RSk='';
function rough(col){if(RSk===col)return RS;const c=mk(96,96),x=c.getContext('2d');x.fillStyle=col;for(let i=0;i<900;i++){const a=rnd(TAU),d=Math.sqrt(Math.random())*47,e=d/47;x.globalAlpha=e>.8?.35:.6;x.beginPath();x.arc(48+Math.cos(a)*d,48+Math.sin(a)*d,rnd(2.6,1),0,TAU);x.fill()}RSk=col;return RS=c}
const TOOLS={
 pencil:{zh:'铅笔',en:'Pencil',r:[2.4,4.2,7.5,13],tex:'pencil',a:.86,sp:.35,pen:1,dab(x,y,r){dot(x+rnd(.6,-.6),y+rnd(.6,-.6),r*rnd(1.08,.86),.8)}},
 crayon:{zh:'蜡笔',en:'Crayon',r:[8,16,29,50],tex:'crayon',a:1,sp:.22,pen:1,dab(x,y,r){const s=rough(cur.col);mc.save();mc.translate(x,y);mc.rotate(rnd(TAU));mc.globalAlpha=.75;mc.drawImage(s,-r,-r,r*2,r*2);mc.restore()}},
 marker:{zh:'水彩笔',en:'Marker',r:[5,11,21,38],a:.88,seg:line},
 brush:{zh:'刷子',en:'Paintbrush',r:[10,22,40,70],a:.97,pen:1,start(){const n=Math.round(clamp(cur.r*1.7,14,80));cur.hair=[...Array(5)].map((_,i)=>({c:shade(cur.col,[-.22,-.1,0,.12,.26][i]),p:[]}));for(let i=0;i<n;i++){const a=rnd(TAU),d=Math.pow(Math.random(),.42);cur.hair[i%5].p.push([Math.cos(a)*d,Math.sin(a)*d])}},
  seg(x0,y0,x1,y1,r){mc.strokeStyle=cur.col;line(x0,y0,x1,y1,r*.82);mc.globalAlpha=.6;mc.lineWidth=Math.max(1.6,r*.13);for(const h of cur.hair){mc.strokeStyle=h.c;mc.beginPath();for(const[a,b]of h.p){mc.moveTo(x0+a*r,y0+b*r);mc.lineTo(x1+a*r+.01,y1+b*r)}mc.stroke()}mc.globalAlpha=1;mc.strokeStyle=cur.col}},
 water:{zh:'水彩',en:'Watercolor',r:[16,34,62,108],tex:'water',a:.42,wet:1,blend:'multiply',sp:.16,pen:1,dab(x,y,r){cur.wob=clamp((cur.wob||0)+rnd(.05,-.05),-.16,.16);dot(x,y,r*(1+cur.wob))}},
 chalk:{zh:'粉笔',en:'Chalk',r:[9,17,30,52],tex:'chalk',a:.95,sp:.2,dab(x,y,r){const s=rough(cur.col);mc.save();mc.translate(x,y);mc.rotate(rnd(TAU));mc.globalAlpha=.6;mc.drawImage(s,-r,-r*.9,r*2,r*1.8);mc.restore()}},
 spray:{zh:'喷漆',en:'Spray paint',r:[26,50,90,150],a:.95,sp:.18,air:1,dab(x,y,r){const n=Math.round(8+r*.4);for(let i=0;i<n;i++){const a=rnd(TAU),d=r*Math.abs(Math.random()+Math.random()+Math.random()-1.5)/1.5;dot(x+Math.cos(a)*d,y+Math.sin(a)*d,rnd(3.4,1.2),.75)}}},
 rainbow:{zh:'彩虹笔',en:'Rainbow pen',r:[7,15,27,46],a:1,seg(x0,y0,x1,y1,r){cur.hue=(cur.hue+Math.hypot(x1-x0,y1-y0)*.28)%360;mc.strokeStyle=mc.fillStyle=`hsl(${cur.hue} 96% 58%)`;line(x0,y0,x1,y1,r)}},
 star:{zh:'星星笔',en:'Star brush',r:[13,22,36,58],a:1,sp:1.25,pad:2.2,dab(x,y,r){const k=rnd(1,.4),px=x+rnd(r,-r)*.8,py=y+rnd(r,-r)*.8;mc.fillStyle=Math.random()<.6?cur.col:shade(cur.col,rnd(.6,.15));if(Math.random()<.25)dot(px,py,r*.16);else{starPath(mc,px,py,r*k,rnd(.6,-.6));mc.lineJoin='round';mc.lineWidth=r*.12;mc.strokeStyle=mc.fillStyle;mc.fill();mc.stroke()}}}};
const ERASE={zh:'橡皮擦',en:'Eraser',r:[13,28,56,110]},FILL={zh:'倒颜色',en:'Paint bucket'};
const TOOLKEYS=[...Object.keys(TOOLS),'eraser','fill'];
const info=k=>TOOLS[k]||(k==='eraser'?ERASE:FILL);

let st={tool:S.tool&&TOOLKEYS.includes(S.tool)?S.tool:'crayon',last:'crayon',col:S.col||'#e5322d',size:S.size??1,shape:'',solid:!!S.solid,full:!!S.full};
if(TOOLS[st.tool])st.last=st.tool;
let cur=null;/* the stroke being drawn */

function begin(tool){const t=TOOLS[tool],r=t.r[st.size];cur={t,tool,col:st.col,r,rr:r,bb:null,acc:0,ox:rnd(512)|0,oy:rnd(512)|0,hue:rnd(360),pts:[]};
 for(const c of[mc]){c.lineCap='round';c.lineJoin='round';c.fillStyle=c.strokeStyle=st.col;c.globalAlpha=1}live.style.mixBlendMode=t.blend||'normal';if(t.start)t.start()}
/* lay ink from one point to the next; returns the touched box */
function ink(x0,y0,x1,y1,first){const t=cur.t,r=cur.rr,p=r*(t.pad||1.25)+4;
 if(t.seg)t.seg(x0,y0,x1,y1,r);
 else{const d=Math.hypot(x1-x0,y1-y0),s=Math.max(1,r*t.sp);if(first)t.dab(x1,y1,r);let a=s-cur.acc;while(a<=d){const k=a/d;t.dab(x0+(x1-x0)*k,y0+(y1-y0)*k,r);a+=s}cur.acc=d-(a-s)}
 grow(Math.min(x0,x1)-p,Math.min(y0,y1)-p,Math.max(x0,x1)+p,Math.max(y0,y1)+p)}
let fr=null;/* box to redraw this frame */
function grow(a,b,c,d){const g=(o)=>o?[Math.min(o[0],a),Math.min(o[1],b),Math.max(o[2],c),Math.max(o[3],d)]:[a,b,c,d];cur.bb=g(cur.bb);fr=g(fr)}
const box=(b,p=0)=>{const x=clamp(Math.floor(b[0]-p),0,doc.w),y=clamp(Math.floor(b[1]-p),0,doc.h);return[x,y,clamp(Math.ceil(b[2]+p),0,doc.w)-x,clamp(Math.ceil(b[3]+p),0,doc.h)-y]};
const clip=(c,[x,y,w,h],fn)=>{c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.clearRect(x,y,w,h);fn();c.restore()};
/* ink mask -> visible stroke: opacity, paper grain and the darker rim of wet paint */
let raf=0;const later=()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;if(cur)comp()})};
function comp(last){if(!fr)return;const b=box(fr,cur.t.wet?10:0);fr=null;const[x,y,w,h]=b;if(w<=0||h<=0)return;const t=cur.t;
 if(t.wet&&last){/* the rim of wet paint is slow to work out, so it appears when the brush lifts */const e=clamp(cur.r*.09,3,8);const D=(c,i,p=0,q=0)=>c.drawImage(i,x,y,w,h,x+p,y+q,w,h);clip(tc,b,()=>{D(tc,M);tc.globalCompositeOperation='destination-in';for(let i=0;i<8;i++)D(tc,M,Math.cos(i*TAU/8)*e,Math.sin(i*TAU/8)*e)});clip(rc,b,()=>{D(rc,M);rc.globalCompositeOperation='destination-out';D(rc,T)})}
 clip(lc,b,()=>{lc.globalAlpha=t.a;lc.drawImage(M,x,y,w,h,x,y,w,h);if(t.wet&&last){lc.globalAlpha=.4;lc.drawImage(R,x,y,w,h,x,y,w,h)}
  if(t.tex){lc.globalAlpha=1;lc.globalCompositeOperation='destination-in';lc.fillStyle=tex(t.tex);lc.translate(cur.ox,cur.oy);lc.fillRect(x-cur.ox,y-cur.oy,w,h)}})}
function commit(){if(!cur||!cur.bb){cur=null;return}if(cur.t.wet)grow(...cur.bb);comp(true);const b=box(cur.bb,12),[x,y,w,h]=b;if(w>0&&h>0){snap(b,pc);pc.globalCompositeOperation=cur.t.blend||'source-over';pc.drawImage(live,x,y,w,h,x,y,w,h);pc.globalCompositeOperation='source-over';lc.clearRect(x,y,w,h);mc.clearRect(x,y,w,h)}cur=null;touched()}
function wipeLive(){lc.clearRect(0,0,doc.w,doc.h);mc.clearRect(0,0,doc.w,doc.h);fr=null}

/* ---------- undo / redo keep only the part of the picture that changed ---------- */
/* copies are small canvases, not pixel reads: reading pixels back stalls Safari and the next stroke gets lost */
const piece=(b,src)=>{const c=mk(b[2],b[3]);c.getContext('2d').drawImage(src.canvas,b[0],b[1],b[2],b[3],0,0,b[2],b[3]);return c};
const drop=a=>{for(const u of a)u.d.width=u.d.height=0};
function snap(b,src){undo.push({b,d:piece(b,src)});drop(redo);redo=[];let n=0;for(let i=undo.length-1;i>=0;i--){n+=undo[i].b[2]*undo[i].b[3]*4;if(n>80e6||undo.length-i>40){drop(undo.splice(0,i+1));break}}}
function clearUndo(){drop(undo);drop(redo);undo=[];redo=[]}
function swap(a,z,sfx){const u=a.pop();if(!u)return;z.push({b:u.b,d:piece(u.b,pc)});pc.clearRect(...u.b);pc.drawImage(u.d,u.b[0],u.b[1]);drop([u]);sfx();touched()}
function acts(){for(const u of $$('[data-a=undo]'))u.disabled=!undo.length;const r=$('[data-a=redo]');if(r)r.disabled=!redo.length}
let saveT=0;
function touched(){doc.dirty=doc.used=true;acts();clearTimeout(saveT);saveT=setTimeout(auto,3500)}
function auto(){if(cur||down||er){saveT=setTimeout(auto,2000);return}store()}

/* ---------- finger and Apple Pencil ---------- */
let down=null,lastPen=0,air=0,holdT=0,er=null,sh=null;
const paper=$('#paper');
const at=e=>{const r=paper.getBoundingClientRect();return{x:(e.clientX-r.left)/r.width*doc.w,y:(e.clientY-r.top)/r.height*doc.h}};
paper.addEventListener('pointerdown',e=>{e.preventDefault();const pen=e.pointerType==='pen';
 if(down){if(!pen||down.pen)return;/* the pencil wins over a resting hand */cancel()}
 if(!pen&&(performance.now()-lastPen<900||e.width>95||e.button>0))return;
 if(pen)lastPen=performance.now();vstop();hint();try{paper.setPointerCapture(e.pointerId)}catch(_){}
 tray(0);app.classList.add('busy');const p=at(e);down={id:e.pointerId,pen,p,hx:p.x,hy:p.y};
 if(st.shape){sh={x:p.x,y:p.y,x1:p.x,y1:p.y,moved:0};begin(st.last);drawShape(true);return}
 if(st.tool==='fill'){down=null;app.classList.remove('busy');flood(p.x,p.y);return}
 if(st.tool==='eraser'){bc.clearRect(0,0,doc.w,doc.h);bc.drawImage(paint,0,0);er={x:p.x,y:p.y,r:ERASE.r[st.size],bb:null};rub(p);return}
 begin(st.tool);press(e);cur.x=cur.mx=p.x;cur.y=cur.my=p.y;cur.pts.push(p);ink(p.x,p.y,p.x,p.y,true);comp();
 if(cur.t.air)airLoop();hold(p)});
function press(e){if(e.pointerType==='pen'&&cur.t.pen&&e.pressure>0){const k=.55+e.pressure*.95;cur.rr+=(cur.r*k-cur.rr)*.5}}
paper.addEventListener('pointermove',e=>{if(!down||e.pointerId!==down.id)return;e.preventDefault();if(down.pen)lastPen=performance.now();
 const ev=e.getCoalescedEvents?e.getCoalescedEvents():[];const L=ev.length?ev:[e];
 if(sh){const p=at(e);sh.x1=p.x;sh.y1=p.y;sh.moved=Math.max(sh.moved,Math.hypot(p.x-sh.x,p.y-sh.y));drawShape(true);return}
 if(er){for(const q of L)rub(at(q));return}
 if(!cur||cur.done)return;
 for(const q of L){const p=at(q);if(Math.hypot(p.x-cur.x,p.y-cur.y)<2.5)continue;press(q);const mx=(cur.x+p.x)/2,my=(cur.y+p.y)/2,d=Math.hypot(mx-cur.mx,my-cur.my),n=Math.max(1,Math.ceil(d/14));let ax=cur.mx,ay=cur.my;
  for(let i=1;i<=n;i++){const t=i/n,u=1-t,bx=u*u*cur.mx+2*u*t*cur.x+t*t*mx,by=u*u*cur.my+2*u*t*cur.y+t*t*my;ink(ax,ay,bx,by);ax=bx;ay=by}
  cur.mx=mx;cur.my=my;cur.x=p.x;cur.y=p.y;cur.pts.push(p)}
 later();hold(at(e))});
function up(e){if(!down||e.pointerId!==down.id)return;app.classList.remove('busy');clearTimeout(holdT);cancelAnimationFrame(air);down=null;
 if(sh){drawShape(false);sh=null;commit();SFX.pop();return}
 if(er){const b=box(er.bb,3);if(b[2]>0&&b[3]>0){snap(b,bc);touched()}er=null;return}
 if(cur){if(!cur.done)ink(cur.mx,cur.my,cur.x,cur.y);commit()}}
paper.addEventListener('pointerup',up);paper.addEventListener('pointercancel',up);
function cancel(){clearTimeout(holdT);cancelAnimationFrame(air);if(er){pc.clearRect(0,0,doc.w,doc.h);pc.drawImage(B,0,0);er=null}if(cur){wipeLive();cur=null}sh=null;down=null;$('#app').classList.remove('busy')}
for(const t of['touchstart','touchmove','gesturestart','dblclick'])document.addEventListener(t,e=>{if(e.target.closest&&e.target.closest('#paper')||t==='gesturestart'||t==='dblclick')e.preventDefault()},{passive:false});
/* Safari waits to decide what a tap is, and drops the tap or the stroke that follows it at once. So answer touches ourselves:
   pens, colours and sizes on touch, other buttons on lift. Photo picking and sharing keep the real click they need. */
let tp=null;
document.addEventListener('touchstart',e=>{const b=e.target.closest&&e.target.closest('button,[role=button]'),t=e.changedTouches[0];tp=null;if(!b||b.closest('#paper'))return;
 if(b.closest('#tools,#cols,#sizes')){e.preventDefault();b.click();return}
 if(!b.closest('[data-imp],[data-g]'))tp={b,id:t.identifier,x:t.clientX,y:t.clientY}},{passive:false});
document.addEventListener('touchend',e=>{const t=e.changedTouches[0],q=tp;if(!q||t.identifier!==q.id)return;tp=null;if(Math.hypot(t.clientX-q.x,t.clientY-q.y)>24||!e.cancelable)return;e.preventDefault();if(q.b.isConnected)q.b.click()},{passive:false});
document.addEventListener('contextmenu',e=>{if(!e.target.closest('.done img'))e.preventDefault()});
function airLoop(){let n=0;const f=()=>{if(!cur||!down)return;if(++n%2===0){cur.t.dab(cur.x,cur.y,cur.rr);const p=cur.rr+5;grow(cur.x-p,cur.y-p,cur.x+p,cur.y+p);later()}air=requestAnimationFrame(f)};air=requestAnimationFrame(f)}
function rub(p){pc.save();pc.globalCompositeOperation='destination-out';pc.lineCap='round';pc.lineWidth=er.r*2;pc.strokeStyle='#000';pc.beginPath();pc.moveTo(er.x,er.y);pc.lineTo(p.x+.01,p.y);pc.stroke();pc.restore();
 const q=er.r+3,a=[Math.min(er.x,p.x)-q,Math.min(er.y,p.y)-q,Math.max(er.x,p.x)+q,Math.max(er.y,p.y)+q],o=er.bb;er.bb=o?[Math.min(o[0],a[0]),Math.min(o[1],a[1]),Math.max(o[2],a[2]),Math.max(o[3],a[3])]:a;er.x=p.x;er.y=p.y}

/* draw a wobbly circle, keep still for a moment, and it turns into a perfect one */
function hold(p){if(cur.t.air)return;if(Math.hypot(p.x-down.hx,p.y-down.hy)>9||!holdT){down.hx=p.x;down.hy=p.y;clearTimeout(holdT);holdT=setTimeout(snapCircle,600)}}
function snapCircle(){holdT=0;if(!cur||cur.done||!down)return;const P=cur.pts;if(P.length<12)return;let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const p of P){x0=Math.min(x0,p.x);x1=Math.max(x1,p.x);y0=Math.min(y0,p.y);y1=Math.max(y1,p.y)}
 const cx=(x0+x1)/2,cy=(y0+y1)/2,rs=P.map(p=>Math.hypot(p.x-cx,p.y-cy)),m=rs.reduce((a,b)=>a+b)/rs.length,sd=Math.sqrt(rs.reduce((a,b)=>a+(b-m)**2,0)/rs.length),a=P[0],z=P[P.length-1];
 if(m<40||sd/m>.26||Math.hypot(a.x-z.x,a.y-z.y)>m*.9)return;
 const bb=cur.bb;wipeLive();begin(cur.tool);cur.bb=bb;trace([circ(cx,cy,(x1-x0+y1-y0)/4)]);comp();cur.done=true;SFX.ding();say('变成圆圆的了！','A perfect circle!')}

/* ---------- quick shapes: press and pull outwards ---------- */
const poly=(a,close=true)=>{const o=[];const n=a.length;for(let i=0;i<n-(close?0:1);i++){const p=a[i],q=a[(i+1)%n],k=Math.max(1,Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])/9));for(let j=0;j<k;j++)o.push([p[0]+(q[0]-p[0])*j/k,p[1]+(q[1]-p[1])*j/k])}o.push(close?a[0]:a[n-1]);return o};
const arc=(cx,cy,rx,ry,a0,a1,rot=0)=>{const n=Math.max(10,Math.ceil(Math.max(rx,ry)*Math.abs(a1-a0)/9)),o=[];for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n,x=Math.cos(a)*rx,y=Math.sin(a)*ry;o.push([cx+x*Math.cos(rot)-y*Math.sin(rot),cy+x*Math.sin(rot)+y*Math.cos(rot)])}return o};
const circ=(x,y,r)=>arc(x,y,r,r,-Math.PI/2,Math.PI*1.5);
const curve=(f,n=90)=>{const o=[];for(let i=0;i<=n;i++)o.push(f(i/n*TAU));return poly(o,false)};
/* each returns {p: outlines to trace, f: which outlines to fill when solid} */
const SH={
 circle:{zh:'圆形',en:'Circle',g:(x,y,r)=>({p:[circ(x,y,r)],f:1})},
 planet:{zh:'带环的星球',en:'Ringed planet',g:(x,y,r)=>{const t=-.32,R=r*1.75,q=r*.52;return{p:[circ(x,y,r),arc(x,y,R,q,-Math.PI*.18,Math.PI*1.18,t),arc(x,y,R*.8,q*.62,-.02,Math.PI+.02,t)],f:1}}},
 star:{zh:'五角星',en:'Star',g:(x,y,r)=>({p:[poly([...Array(10)].map((_,i)=>{const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.45:r;return[x+Math.cos(a)*q,y+Math.sin(a)*q]}))],f:1})},
 moon:{zh:'月牙',en:'Crescent moon',g:(x,y,r)=>{const a=1.02,k=r*Math.sin(a),d=r*Math.cos(a)+k*.55,R=Math.hypot(k,k*.55),b=Math.atan2(k,-k*.55);return{p:[arc(x,y,r,r,a,TAU-a).concat(arc(x+d,y,R,R,-b,-TAU+b))],f:1}}},
 sun:{zh:'太阳',en:'Sun',g:(x,y,r)=>({p:[circ(x,y,r*.62),...[...Array(10)].map((_,i)=>{const a=i*TAU/10;return poly([[x+Math.cos(a)*r*.78,y+Math.sin(a)*r*.78],[x+Math.cos(a)*r*1.12,y+Math.sin(a)*r*1.12]],false)})],f:1})},
 orbit:{zh:'椭圆',en:'Oval',g:(x,y,r,a,b)=>({p:[arc(x,y,Math.max(24,Math.abs(a)),Math.max(24,Math.abs(b)),-Math.PI/2,Math.PI*1.5)],f:1}),free:1},
 heart:{zh:'爱心',en:'Heart',g:(x,y,r)=>({p:[curve(t=>[x+r*Math.pow(Math.sin(t),3),y-r*(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))/16.5])],f:1})},
 flower:{zh:'花朵',en:'Flower',g:(x,y,r)=>({p:[curve(t=>{const q=r*(.78+.24*Math.cos(6*t));return[x+Math.cos(t)*q,y+Math.sin(t)*q]},150),circ(x,y,r*.3)],f:1})},
 square:{zh:'正方形',en:'Square',g:(x,y,r)=>{const q=r*.86;return{p:[poly([[x-q,y-q],[x+q,y-q],[x+q,y+q],[x-q,y+q]])],f:1}}},
 tri:{zh:'三角形',en:'Triangle',g:(x,y,r)=>({p:[poly([[x,y-r],[x+r*.95,y+r*.72],[x-r*.95,y+r*.72]])],f:1})},
 cloud:{zh:'云朵',en:'Cloud',g:(x,y,r)=>({p:[arc(x-r*.62,y+r*.12,r*.38,r*.38,Math.PI*.5,Math.PI*1.42).concat(arc(x-r*.12,y-r*.22,r*.5,r*.5,Math.PI*1.12,Math.PI*1.86),arc(x+r*.56,y+r*.08,r*.42,r*.42,Math.PI*1.45,Math.PI*2.5),poly([[x+r*.56,y+r*.5],[x-r*.62,y+r*.5]],false))],f:1})},
 line:{zh:'直线',en:'Straight line',g:(x,y,r,a,b)=>({p:[poly([[x,y],[x+a,y+b]],false)],f:0}),free:1}};
function trace(ps){for(const p of ps){cur.acc=0;for(let i=1;i<p.length;i++)ink(p[i-1][0],p[i-1][1],p[i][0],p[i][1],i===1)}}
function drawShape(pre){const a=sh.x1-sh.x,b=sh.y1-sh.y,s=SH[st.shape];let r=Math.hypot(a,b),o;if(sh.moved<22){if(pre)r=30;else r=170;o=s.g(sh.x,sh.y,r,st.shape==='line'?340:220,st.shape==='line'?0:130)}else o=s.g(sh.x,sh.y,Math.max(24,r),a,b);
 if(cur.bb){const q=box(cur.bb,12);lc.clearRect(...q);mc.clearRect(...q)}
 const P=(c)=>{c.beginPath();o.p[0].forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p))};
 if(pre){/* quick preview while pulling; the real brush comes on release */cur.bb=null;fr=null;lc.save();lc.lineWidth=Math.max(5,cur.r*1.6);lc.lineJoin=lc.lineCap='round';lc.strokeStyle=cur.tool==='rainbow'?`hsl(${cur.hue} 96% 58%)`:cur.col;lc.fillStyle=lc.strokeStyle;let bb=null;
  if(st.solid&&o.f){P(lc);lc.globalAlpha=.75;lc.fill();lc.globalAlpha=1}
  for(const p of o.p){lc.beginPath();for(const[x,y]of p){lc.lineTo(x,y);bb=bb?[Math.min(bb[0],x),Math.min(bb[1],y),Math.max(bb[2],x),Math.max(bb[3],y)]:[x,y,x,y]}lc.stroke()}lc.restore();const w=cur.r+6;cur.bb=[bb[0]-w,bb[1]-w,bb[2]+w,bb[3]+w];return}
 const bb=cur.bb;begin(cur.tool);cur.bb=bb;fr=bb.slice();
 if(st.solid&&o.f){let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const[x,y]of o.p[0]){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}mc.save();if(cur.tool==='rainbow'){const g=mc.createLinearGradient(x0,y0,x1,y1);for(let i=0;i<=8;i++)g.addColorStop(i/8,`hsl(${cur.hue+i*40} 96% 60%)`);mc.fillStyle=g}else mc.fillStyle=cur.col;P(mc);mc.fill();mc.restore();grow(x0-9,y0-9,x1+9,y1+9)}
 if(st.solid&&st.shape==='planet'){trace(o.p.slice(0,1));const h=lum(cur.col)<70?.45:-.35,k=hex(cur.col).map(v=>Math.round(h>0?v+(255-v)*h:v*(1+h)));cur.col=mc.fillStyle=mc.strokeStyle='#'+k.map(v=>v.toString(16).padStart(2,'0')).join('');if(cur.t.start)cur.t.start();trace(o.p.slice(1))}
 else trace(o.p);comp()}

/* ---------- paint bucket: closes small gaps so colour does not leak out of a crayon line ---------- */
function flood(px,py){const W=doc.w,H=doc.h,sx=clamp(px|0,0,W-1),sy=clamp(py|0,0,H-1),im=pc.getImageData(0,0,W,H),d=im.data,[pr,pg,pb]=hex(doc.paper),[fr_,fg,fb]=hex(st.col);
 let s=sy*W+sx;if(LA&&LA[s]>90){let best=0,bd=1e9;for(let y=-34;y<=34;y+=2)for(let x=-34;x<=34;x+=2){const X=sx+x,Y=sy+y;if(X<0||Y<0||X>=W||Y>=H)continue;const i=Y*W+X,q=x*x+y*y;if(LA[i]<40&&q<bd){bd=q;best=i}}if(!best){SFX.tap();return}s=best}
 const over=i=>{const a=d[i*4+3]/255;return[d[i*4]*a+pr*(1-a),d[i*4+1]*a+pg*(1-a),d[i*4+2]*a+pb*(1-a)]};const[r0,g0,b0]=over(s);
 if(Math.abs(r0-fr_)+Math.abs(g0-fg)+Math.abs(b0-fb)<12){SFX.tap();return}
 const same=i=>{const j=i*4,a=d[j+3]/255,k=1-a;return Math.abs(d[j]*a+pr*k-r0)+Math.abs(d[j+1]*a+pg*k-g0)+Math.abs(d[j+2]*a+pb*k-b0)<84};
 const w=W>>1,h=H>>1,S0=((s/W|0)>>1)*w+((s%W)>>1);
 const near=(o,i,x,y)=>(x&&o[i-1])||(x<w-1&&o[i+1])||(y&&o[i-w])||(y<h-1&&o[i+w]);
 const run=(paintToo,gap)=>{const bl=new Uint8Array(w*h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*2*W+x*2;let q=0;if(LA&&(LA[i]>90||LA[i+1]>90||LA[i+W]>90||LA[i+W+1]>90))q=1;else if(paintToo&&!(same(i)&&same(i+W+1)))q=1;bl[y*w+x]=q}
  let b=bl;if(gap){b=new Uint8Array(w*h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;b[i]=bl[i]||near(bl,i,x,y)?1:0}
   for(let k=1;k<gap;k++){const o=b.slice();for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(!o[i]&&near(o,i,x,y))b[i]=1}}if(gap>1&&b[S0])return null}
  let s0=S0;if(b[s0]){let bd=1e9;const R=gap?3:6,X=S0%w,Y=S0/w|0;for(let y=-R;y<=R;y++)for(let x=-R;x<=R;x++){const i=(Y+y)*w+X+x;if(X+x<0||X+x>=w||Y+y<0||Y+y>=h||b[i])continue;if(x*x+y*y<bd){bd=x*x+y*y;s0=i}}if(bd===1e9)return null}
  const v=new Uint8Array(w*h),q=[s0];v[s0]=1;let n=0;
  while(q.length){let i=q.pop();const y=i/w|0;let x=i%w;while(x>0&&!b[y*w+x-1]&&!v[y*w+x-1])x--;let ua=0,da=0;for(;x<w&&!b[y*w+x]&&(!v[y*w+x]||y*w+x===i);x++){const k=y*w+x;v[k]=1;n++;if(y){const t=k-w;if(!b[t]&&!v[t]){if(!ua){q.push(t);v[t]=0;ua=1}}else ua=0}if(y<h-1){const t=k+w;if(!b[t]&&!v[t]){if(!da){q.push(t);da=1}}else da=0}}}
  return{v,n,bl}};
 let r=run(true,1)||run(true,0),behind=false;
 /* a little hand often leaves a circle open: if colour would flood most of the page, close wider gaps and try again */
 if(!LA&&r&&r.n>w*h*.35){const G=14,q=run(true,G);if(q&&q.n>60&&q.n<r.n*.5){let v=q.v;for(let k=0;k<G;k++){const o=v.slice();for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(!v[i]&&!q.bl[i]&&near(v,i,x,y))o[i]=1}v=o}r={v,n:q.n}}}
 if(!r||r.n<150){const l=run(false,1);if(l&&(LA||l.n<w*h*.6)){r=l;behind=true}else if(!r){SFX.tap();return}}
 /* spread two steps to tuck under the lines, then write */
 let v=r.v;for(let k=0;k<3;k++){const o=v.slice();for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(!v[i]&&((x&&v[i-1])||(x<w-1&&v[i+1])||(y&&v[i-w])||(y<h-1&&v[i+w])))o[i]=1}v=o}
 let x0=w,y0=h,x1=-1,y1=-1;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(v[y*w+x]){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
 const b=[x0*2,y0*2,(x1-x0+1)*2,(y1-y0+1)*2];snap(b,pc);
 for(let y=y0*2;y<(y1+1)*2;y++)for(let x=x0*2;x<(x1+1)*2;x++){if(!v[(y>>1)*w+(x>>1)])continue;const i=y*W+x,j=i*4;if(!behind&&same(i)){d[j]=fr_;d[j+1]=fg;d[j+2]=fb;d[j+3]=255}else{const a=d[j+3]/255;d[j]=d[j]*a+fr_*(1-a);d[j+1]=d[j+1]*a+fg*(1-a);d[j+2]=d[j+2]*a+fb*(1-a);d[j+3]=255}}
 pc.putImageData(im,0,0,...b);SFX.pop();touched()}

/* ---------- pages (line art) ---------- */
function inkLines(){nc.clearRect(0,0,doc.w,doc.h);if(!LA)return;const im=nc.createImageData(doc.w,doc.h),d=im.data,k=darkPaper()?255:22;for(let i=0;i<LA.length;i++){const j=i*4;d[j]=d[j+1]=k;d[j+2]=darkPaper()?255:30;d[j+3]=LA[i]}nc.putImageData(im,0,0)}
/* put the line art on the page; ground lines that reach the edge of the drawing run on to the edge of the paper */
function useArt(img,a){doc.art=a;const W=doc.w,H=doc.h,x=tc;x.save();x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-over';x.globalAlpha=1;x.fillStyle='#fff';x.fillRect(0,0,W,H);x.drawImage(img,0,0,W,H);
 const t=TPL.find(t=>t.id===doc.tpl),l=Math.ceil(a.ox),r=Math.floor(a.ox+400*a.k),up=Math.ceil(a.oy),dn=Math.floor(a.oy+300*a.k);
 if(t.id!=='solar'){x.fillRect(0,0,l,H);x.fillRect(r,0,W-r,H);x.fillRect(0,0,W,up);x.fillRect(0,dn,W,H-dn);
  if(l>1)for(const[c,e]of[[l+2,0],[r-3,W]]){const d=x.getImageData(c,0,1,H).data;x.strokeStyle='#000';x.lineWidth=(t.sw||2.6)*a.k;x.lineCap='butt';for(let y=0,s=-1;y<=H;y++){const on=y<H&&d[y*4]<128;if(on&&s<0)s=y;if(!on&&s>=0){const m=(s+y)/2;x.beginPath();x.moveTo(c,m);x.lineTo(e,m);x.stroke();s=-1}}}}
 x.restore();const d=x.getImageData(0,0,W,H).data;LA=new Uint8Array(W*H);for(let i=0;i<LA.length;i++)LA[i]=255-(d[i*4]*77+d[i*4+1]*151+d[i*4+2]*28>>8);x.clearRect(0,0,W,H);inkLines()}
function setPaper(c){doc.paper=c;paper.style.background=c;if(LA)inkLines()}
async function fresh(o={}){await store();cancel();clearUndo();doc={id:Date.now(),paper:'#ffffff',tpl:o.tpl||'',dirty:false,used:false};LA=null;setSize(...pageSize());
 setPaper(o.paper||'#ffffff');if(o.tpl){const d=doc,a=artBox(d.w,d.h),im=await artImg(o.tpl,d.w,d.h,a);if(doc!==d)return;useArt(im,a)}
 acts();SFX.page()}

/* ---------- gallery: every picture is kept on this iPad by itself ---------- */
let DB=null;const mem={pics:new Map(),tpls:new Map()};
const dbp=new Promise(ok=>{try{const q=indexedDB.open('felixDraw',1);q.onupgradeneeded=()=>{for(const s of['pics','tpls'])q.result.createObjectStore(s,{keyPath:'id'})};q.onsuccess=()=>{DB=q.result;ok()};q.onerror=q.onblocked=()=>ok();setTimeout(ok,2500)}catch(e){ok()}});
const tr=async(s,m,f)=>{await dbp;if(!DB)return null;return new Promise((ok,no)=>{try{const t=DB.transaction(s,m),q=f(t.objectStore(s));t.oncomplete=()=>ok(q&&q.result);t.onerror=t.onabort=()=>no(t.error)}catch(e){no(e)}})};
const dbPut=async(s,o)=>{mem[s].set(o.id,o);try{await tr(s,'readwrite',x=>x.put(o));if(DB)mem[s].delete(o.id);return true}catch(e){return false}};
const dbAll=async s=>{let a=[];try{a=await tr(s,'readonly',x=>x.getAll())||[]}catch(e){}const m=new Map(a.map(o=>[o.id,o]));for(const[k,v]of mem[s])m.set(k,v);return[...m.values()].sort((a,b)=>(b.ts||b.id)-(a.ts||a.id))};
const dbDel=async(s,id)=>{mem[s].delete(id);try{await tr(s,'readwrite',x=>x.delete(id))}catch(e){}};
const blobOf=(c,t='image/png',q)=>new Promise(ok=>c.toBlob(ok,t,q));
const imgOf=b=>new Promise((ok,no)=>{const u=URL.createObjectURL(b),i=new Image();i.onload=()=>{ok(i);setTimeout(()=>URL.revokeObjectURL(u),4000)};i.onerror=no;i.src=u});
function flat(w=doc.w){const k=w/doc.w,c=mk(w,Math.round(doc.h*k)),x=c.getContext('2d');x.fillStyle=doc.paper;x.fillRect(0,0,c.width,c.height);x.drawImage(paint,0,0,c.width,c.height);if(LA)x.drawImage(lines,0,0,c.width,c.height);return c}
let storing=null;
function store(){if(!doc.dirty||!doc.used)return Promise.resolve();clearTimeout(saveT);const d=doc;d.dirty=false;
 const thumb=flat(520).toDataURL('image/jpeg',.82),needLines=d.tpl==='import'&&LA&&!d.lb;
 storing=(async()=>{const a=blobOf(paint),l=needLines?blobOf(lines):null;const pb=await(await a).arrayBuffer();if(l)d.lb=await(await l).arrayBuffer();const ok=await dbPut('pics',{id:d.id,ts:Date.now(),w:d.w,h:d.h,paper:d.paper,tpl:d.tpl,paint:pb,lb:d.lb||null,art:d.art||null,thumb});if(!ok&&d===doc)d.dirty=true;return ok})().catch(()=>{d.dirty=true;return false});return storing}
document.addEventListener('visibilitychange',()=>{if(document.hidden)store()});addEventListener('pagehide',()=>store());
async function openPic(o){await store();cancel();clearUndo();doc={id:o.id,paper:o.paper,tpl:o.tpl,lb:o.lb,dirty:false,used:true};LA=null;setSize(o.w,o.h);pc.drawImage(await imgOf(new Blob([o.paint],{type:'image/png'})),0,0);
 if(o.lb){nc.drawImage(await imgOf(new Blob([o.lb],{type:'image/png'})),0,0);const d=nc.getImageData(0,0,o.w,o.h).data;LA=new Uint8Array(o.w*o.h);for(let i=0;i<LA.length;i++)LA[i]=d[i*4+3]}
 else if(TPL.some(t=>t.id===o.tpl)){const a=o.art||artBox(o.w,o.h);useArt(await artImg(o.tpl,o.w,o.h,a),a)}
 setPaper(o.paper);acts();SFX.page();closeHome();closeSheet();if(st.full)stretch()}

/* a photo or picture becomes a page: keep only what is darker than its surroundings */
async function importPic(file){let img;try{img=await imgOf(file)}catch(e){sheet(tx('打不开这张图片','That picture won’t open'),`<div class="empty">${tx('换一张试试。','Try another one.')}</div>`,'sm');return}
 const[W,H]=pageSize(),c=mk(W,H),x=c.getContext('2d',{willReadFrequently:true});x.fillStyle='#fff';x.fillRect(0,0,W,H);const k=Math.min(W/img.width,H/img.height),w=img.width*k,h=img.height*k,ox=(W-w)/2,oy=(H-h)/2;x.drawImage(img,ox,oy,w,h);
 const d=x.getImageData(0,0,W,H).data,n=W*H,g=new Uint8Array(n);for(let i=0;i<n;i++)g[i]=d[i*4]*77+d[i*4+1]*151+d[i*4+2]*28>>8;
 const I=new Float64Array((W+1)*(H+1));for(let y=0;y<H;y++){let s=0;for(let X=0;X<W;X++){s+=g[y*W+X];I[(y+1)*(W+1)+X+1]=I[y*(W+1)+X+1]+s}}
 const a=new Uint8Array(n),q=34;for(let y=0;y<H;y++){const y0=Math.max(Math.ceil(oy),y-q),y1=Math.min(Math.floor(oy+h),y+q+1);for(let X=0;X<W;X++){if(X<ox+4||X>ox+w-5||y<oy+4||y>oy+h-5)continue;const x0=Math.max(Math.ceil(ox),X-q),x1=Math.min(Math.floor(ox+w),X+q+1),m=(I[y1*(W+1)+x1]-I[y0*(W+1)+x1]-I[y1*(W+1)+x0]+I[y0*(W+1)+x0])/((x1-x0)*(y1-y0)),v=g[y*W+X],t=(m*.9-6-v)/26;a[y*W+X]=v<46?255:clamp(t,0,1)*255}}
 const z=mk(W,H),zx=z.getContext('2d'),im=zx.createImageData(W,H);for(let i=0;i<n;i++){im.data[i*4]=im.data[i*4+1]=22;im.data[i*4+2]=30;im.data[i*4+3]=a[i]}zx.putImageData(im,0,0);
 const pv=s=>{const t=mk(520,Math.round(520*H/W)),e=t.getContext('2d');e.fillStyle='#fff';e.fillRect(0,0,t.width,t.height);e.drawImage(s,0,0,t.width,t.height);return t.toDataURL('image/jpeg',.85)};
 const th=pv(z);sheet(tx('变成哪一种？','Which one?'),`<div class="grid"><button class="pic" data-i="lines"><img src="${th}" alt="">${tx('黑线，用来涂色','Lines to color in')}</button><button class="pic" data-i="photo"><img src="${pv(c)}" alt="">${tx('原图，在上面画','Draw on the picture')}</button></div>`,'sm');
 say('变成黑线来涂色，还是在原图上画？','Lines to color in, or draw on the picture?');
 $('#sheet').onclick=async e=>{const b=e.target.closest('[data-i]');if(!b)return;SFX.tap();closeSheet();closeHome();await fresh();setSize(W,H);
  if(b.dataset.i==='photo'){pc.drawImage(c,0,0);touched()}else{doc.tpl='import';LA=a;inkLines();const lb=await(await blobOf(z)).arrayBuffer();doc.lb=lb;dbPut('tpls',{id:doc.id,ts:Date.now(),w:W,h:H,lb,thumb:th})}if(st.full)stretch()}}
$('#file').addEventListener('change',e=>{const f=e.target.files[0];e.target.value='';if(f)importPic(f)});
async function openImported(o){await fresh();setSize(o.w,o.h);doc.tpl='import';doc.lb=o.lb;nc.drawImage(await imgOf(new Blob([o.lb],{type:'image/png'})),0,0);const d=nc.getImageData(0,0,o.w,o.h).data;LA=new Uint8Array(o.w*o.h);for(let i=0;i<LA.length;i++)LA[i]=d[i*4+3];inkLines();if(st.full)stretch()}

/* ---------- pictures for the buttons ---------- */
const ic=(s,x='')=>`<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" ${x}>${s}</svg>`;
const IC={home:ic('<path d="M4 15L16 5l12 10M8 13v13h16V13"/>'),undo:ic('<path d="M11 6L5 12l6 6M5 12h13a7 7 0 010 14h-6"/>'),redo:ic('<path d="M21 6l6 6-6 6M27 12H14a7 7 0 000 14h6"/>'),
 shape:ic('<circle cx="11" cy="11" r="7"/><path d="M22 15l7 13H15z"/>'),pages:ic('<rect x="4" y="5" width="24" height="22" rx="3"/><circle cx="12" cy="13" r="3"/><path d="M5 25l8-7 5 4 4-4 6 5"/>'),
 paper:ic('<path d="M7 4h13l6 6v18H7z"/><path d="M20 4v6h6"/>'),neu:ic('<path d="M7 4h13l6 6v18H7zM16 13v9M11.500 17.500h9"/>'),book:ic('<path d="M16 8c-3-3-8-3-12-2v19c4-1 9-1 12 2 3-3 8-3 12-2V6c-4-1-9-1-12 2zM16 8v19"/>'),
 save:ic('<path d="M16 4v15M9 13l7 7 7-7M5 22v5h22v-5"/>'),x:ic('<path d="M7 7l18 18M25 7L7 25"/>'),bin:ic('<path d="M6 9h20M12 9V5h8v4M8 9l2 18h12l2-18M14 14v8M18 14v8"/>'),cam:ic('<rect x="3" y="9" width="26" height="18" rx="4"/><path d="M11 9l2-4h6l2 4"/><circle cx="16" cy="18" r="5"/>'),
 full:ic('<path d="M5 12V5h7M20 5h7v7M27 20v7h-7M12 27H5v-7"/>'),small:ic('<path d="M12 5v7H5M27 12h-7V5M20 27v-7h7M5 20h7v7"/>'),menu:ic('<path d="M6 9h20M6 16h20M6 23h20"/>'),
 pen:ic('<path d="M6 26l2-7L22 5l5 5-14 14z"/>'),snd:ic('<path d="M5 12v8h5l7 6V6l-7 6zM22 11q4 5 0 10"/>'),mute:ic('<path d="M5 12v8h5l7 6V6l-7 6zM22 13l6 6M28 13l-6 6"/>')};
const TV=s=>`<svg viewBox="0 0 120 46">${s}</svg>`,UP=s=>`<svg viewBox="0 0 60 60">${s}</svg>`;
const TI={
 pencil:TV('<path d="M0 9h80v28H0z" fill="#3f8cff"/><path d="M0 9h80v9H0z" fill="#74adff"/><path d="M0 28h80v9H0z" fill="#2a6bd0"/><path d="M80 9l32 14-32 14z" fill="#f3cf9f"/><path d="M100 17.800L114 23l-14 5.200z" fill="var(--c)"/>'),
 crayon:TV('<path d="M0 6h80v34H0z" fill="var(--c)"/><path d="M80 9l8 3 22 7v8l-22 7-8 3z" fill="var(--c)"/><path d="M80 9l8 3 22 7v8l-22 7-8 3z" fill="#000" opacity=".12"/><path d="M28 6h42v34H28z" fill="#fff" opacity=".85"/><path d="M34 6v34M64 6v34" stroke="#2b2350" stroke-width="3"/><path d="M42 23q3.500-8 7 0t7 0" stroke="#2b2350" stroke-width="3" fill="none"/><path d="M0 6h80v8H0z" fill="#fff" opacity=".25"/>'),
 marker:TV('<path d="M0 5h72v36H0z" fill="#fff"/><path d="M0 30h72v11H0z" fill="#dfe3ef"/><path d="M58 5h16v36H58z" fill="var(--c)"/><path d="M74 11h14v24H74z" fill="#cfd5e6"/><path d="M88 15h10q12 3 12 8t-12 8H88z" fill="var(--c)"/>'),
 brush:TV('<path d="M0 15q30-3 54-2v20Q30 34 0 31z" fill="#c4712c"/><path d="M0 15q30-3 54-2v6Q30 17 0 20z" fill="#e39a55"/><path d="M54 11h20v24H54z" fill="#c3cad9"/><path d="M60 11v24M67 11v24" stroke="#8d97ae" stroke-width="2.500"/><path d="M74 8h22l16 4-6 4 8 3-7 4 7 4-8 3 6 4-16 4H74z" fill="var(--c)"/><path d="M76 16h22M76 23h26M76 30h22" stroke="#000" stroke-width="1.500" opacity=".25"/>'),
 water:TV('<path d="M0 18h58v10H0z" fill="#7b3ff2"/><path d="M0 18h58v4H0z" fill="#a57cff"/><path d="M56 15h16v16H56z" fill="#f0c052"/><path d="M72 15q14-6 24 0 10 5 17 8-7 3-17 8-10 6-24 0z" fill="var(--c)"/><path d="M74 18q14-5 24 1" stroke="#fff" stroke-width="3" fill="none" opacity=".5"/>'),
 chalk:TV('<path d="M22 8h76q12 3 12 15T98 38H22z" fill="var(--c)"/><path d="M22 8h76q12 3 12 15T98 38H22z" fill="#fff" opacity=".45"/><path d="M34 16h3M52 28h3M70 14h3M84 30h3M60 20h2M94 20h3M44 33h2" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M22 30h84q-3 8-8 8H22z" fill="#000" opacity=".08"/>'),
 spray:UP('<rect x="8" y="20" width="26" height="36" rx="5" fill="var(--c)"/><rect x="8" y="30" width="26" height="14" fill="#fff"/><path d="M12 20q0-7 9-7t9 7z" fill="#c3cad9"/><rect x="16" y="5" width="11" height="9" rx="2" fill="#2b2350"/><g fill="var(--c)"><circle cx="36" cy="9" r="2.500"/><circle cx="43" cy="5" r="2.500"/><circle cx="44" cy="13" r="3"/><circle cx="52" cy="8" r="3.500"/><circle cx="53" cy="18" r="3"/></g>'),
 rainbow:TV('<path d="M0 8h82v6H0z" fill="#ff4a4a"/><path d="M0 14h82v6H0z" fill="#ffa928"/><path d="M0 20h82v6H0z" fill="#ffe23b"/><path d="M0 26h82v6H0z" fill="#39c766"/><path d="M0 32h82v6H0z" fill="#3b8cff"/><path d="M82 8l30 15-30 15z" fill="#fff"/><path d="M99 16.500L113 23l-14 6.500z" fill="#c13fd8"/>'),
 star:TV('<path d="M0 18h76v10H0z" fill="#2b2350"/><path d="M0 18h76v4H0z" fill="#6a5fa8"/><path d="M92 3l6 13 14 2-10 10 3 14-13-7-13 7 3-14-10-10 14-2z" fill="var(--c)" stroke="#fff" stroke-width="2.500" stroke-linejoin="round"/>'),
 eraser:TV('<path d="M0 6h58v34H0z" fill="#3b7de0"/><path d="M0 6h58v9H0z" fill="#6fa6f5"/><path d="M58 6h40q12 3 12 17T98 40H58z" fill="#ff9db5"/><path d="M58 6h40q8 2 10 9H58z" fill="#ffc3d1"/>'),
 fill:UP('<path d="M10 25L32 8l18 22-23 18z" fill="#c3cad9"/><path d="M10 25L32 8l5 6-22 18z" fill="#e6eaf3"/><path d="M15 32l31-7 4 5-23 18z" fill="var(--c)"/><path d="M15 26Q12 6 28 11" fill="none" stroke="#2b2350" stroke-width="3.500" stroke-linecap="round"/><path d="M51 34q8 10 4 16-4 5-8 0-4-6 4-16z" fill="var(--c)"/>')};
const shIcon=k=>{const free={orbit:[40,26],line:[60,-50]}[k]||[0,0],o=SH[k].g(k==='line'?20:50,k==='line'?75:50,k==='planet'?24:k==='sun'?34:38,...free);return`<svg viewBox="0 0 100 100" fill="none" stroke="#2b2350" stroke-width="5.500" stroke-linejoin="round" stroke-linecap="round">${o.p.map((p,i)=>`<path ${i===0&&o.f?'fill="#ffe08c"':''} d="M${p.map(q=>q.map(v=>v.toFixed(1)).join(' ')).join('L')}"/>`).join('')}</svg>`};
/* Felix the painter: his face, a beret and an apron */
const HERO='<svg viewBox="0 0 340 230"><defs><clipPath id="fc"><circle cx="170" cy="98" r="50"/></clipPath></defs><path d="M96 230q2-74 74-74t74 74z" fill="#6a4cff"/><path d="M130 230v-52q40 18 80 0v52z" fill="#fff"/><circle cx="150" cy="206" r="9" fill="#e5322d"/><circle cx="176" cy="215" r="7" fill="#2583f0"/><circle cx="194" cy="200" r="8" fill="#ffc400"/><circle cx="170" cy="98" r="54" fill="#f3c9a4"/><image href="img/face-grin.jpg" x="120" y="48" width="100" height="100" preserveAspectRatio="xMidYMid slice" clip-path="url(#fc)"/><path d="M108 66q-10-46 56-50 74-4 74 34 0 18-22 20-52-18-108-4z" fill="#e5322d"/><path d="M160 16q0-10 8-12 6 4 2 13z" fill="#a3182a"/><path d="M112 58q48-18 112 2" stroke="#fff" stroke-width="4" fill="none" opacity=".35"/><path d="M96 226q-34-10-40-44" stroke="#6a4cff" stroke-width="30" stroke-linecap="round" fill="none"/><path d="M244 226q30-14 36-54" stroke="#6a4cff" stroke-width="30" stroke-linecap="round" fill="none"/><circle cx="281" cy="164" r="15" fill="#f3c9a4"/><path d="M262 196l30-84" stroke="#c4712c" stroke-width="8" stroke-linecap="round"/><path d="M288 124l7-21" stroke="#c3cad9" stroke-width="11"/><path d="M289 103q-3-20 15-32 6 22-5 36z" fill="#2583f0"/><path d="M8 164q6-42 56-38 44 6 38 38-4 24-28 20-14-2-14 10 0 14-20 12-36-4-32-42z" fill="#e0a860"/><circle cx="32" cy="158" r="9" fill="#e5322d"/><circle cx="50" cy="143" r="9" fill="#ffc400"/><circle cx="73" cy="144" r="9" fill="#2fae4f"/><circle cx="33" cy="182" r="9" fill="#2583f0"/><circle cx="60" cy="178" r="13" fill="#f3c9a4"/></svg>';

/* ---------- table ---------- */
const ACTS=[['home','回首页','Home',IC.home],['undo','撤回','Undo',IC.undo],['redo','恢复','Redo',IC.redo],['shape','图形','Shapes',IC.shape],['pages','涂色','Pages',IC.pages],['paper','纸','Paper',IC.paper],['neu','新的','New',IC.neu],['book','画册','Album',IC.book],['full','全屏','Full',IC.full],['save','保存','Save',IC.save]];
function drawActs(){$('#acts').innerHTML=ACTS.map(([k,z,e,i])=>{if(k==='full'&&st.full)[z,e,i]=['缩小','Smaller',IC.small];return`<button class="act ${k==='save'?'save':''} ${k==='shape'&&st.shape?'on':''}" data-a="${k}" aria-label="${z} ${e}">${k==='shape'&&st.shape?shIcon(st.shape).replace(/#2b2350/,'#fff').replace('#ffe08c','none').replace('5.500','9'):i}<span>${S.lang==='en'?e:z}</span></button>`}).join('');acts();grips()}
function drawTools(){$('#tools').innerHTML=TOOLKEYS.map(k=>`<button class="tool ${/spray|fill/.test(k)?'up':''}" data-t="${k}" aria-label="${info(k).zh} ${info(k).en}"><i>${TI[k]}</i></button>`).join('')}
function sync(){document.documentElement.style.setProperty('--c',st.col);for(const b of $$('.tool')){const on=st.shape?b.dataset.t===st.last:b.dataset.t===st.tool;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)}
 for(const b of $$('#cols button'))b.classList.toggle('on',b.dataset.c===st.col);
 $('#sizes').innerHTML=[10,18,28,40].map((d,i)=>`<button data-z="${i}" class="${st.size===i?'on':''}" aria-label="${L('大小','Size')} ${i+1}"><b style="width:${d}px;height:${d}px${st.tool==='eraser'&&!st.shape?';background:#ff9db5':''}"></b></button>`).join('');
 Object.assign(S,{tool:st.tool,col:st.col,size:st.size,solid:st.solid});save();grips()}
let hT=0;function hint(z,e){const h=$('#hint');clearTimeout(hT);if(!z){h.classList.add('off');return}h.innerHTML=tx(z,e);h.classList.remove('off');hT=setTimeout(()=>h.classList.add('off'),4200)}
$('#cols').innerHTML=COL.map(([c,z,e])=>`<button data-c="${c}" style="--k:${c}" aria-label="${z} ${e}"></button>`).join('');
$('#cols').onclick=e=>{const b=e.target.closest('[data-c]');if(!b)return;const c=COL.find(x=>x[0]===b.dataset.c);setCol(c[0]);say(c[1],c[2])};
function setCol(c){st.col=c;if(st.tool==='eraser')st.tool=st.last;SFX.tap();sync()}
$('#sizes').onclick=e=>{const b=e.target.closest('[data-z]');if(!b)return;st.size=+b.dataset.z;SFX.tap();sync()};
const HOW={eraser:['橡皮擦！擦错了可以点撤回。','Eraser! Tap undo if you rub out too much.'],fill:['倒颜色！点一点图里的空白。','Paint bucket! Tap a space to fill it.']};
$('#tools').onclick=e=>{const b=e.target.closest('[data-t]');if(!b)return;const k=b.dataset.t;st.tool=k;st.shape='';if(TOOLS[k])st.last=k;SFX.tap();sync();drawActs();const h=HOW[k];h?say(...h):say(info(k).zh,info(k).en);hint(info(k).zh,info(k).en)};
/* ---------- full screen: the paper fills everything, tools wait behind small see-through buttons ---------- */
const app=$('#app');
function tray(k){app.classList.toggle('t1',k===1);app.classList.toggle('t2',k===2)}
function grips(){const g=$('#grips');if(!st.full){g.innerHTML='';return}const k=st.tool;
 g.innerHTML=`<button class="grip pen ${st.shape||/spray|fill/.test(k)?'up':''}" data-g1 aria-label="${L('画具','Tools')}"><i>${st.shape?shIcon(st.shape).replace('#2b2350',st.col).replace('#ffe08c',st.solid?st.col:'#fff'):TI[k]}</i></button><button class="grip" data-a="undo" aria-label="${L('撤回','Undo')}">${IC.undo}</button><button class="grip menu" data-g2 aria-label="${L('更多按钮','More buttons')}">${IC.menu}</button>`;acts()}
function setFull(v,quiet){st.full=v;S.full=v;save();app.classList.toggle('full',v);tray(0);if(quiet)return;fit();v?stretch():refit();fit();drawActs()}
$('#grips').onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;if(b.dataset.a==='undo')return swap(undo,redo,SFX.undo);SFX.tap();tray('g1'in b.dataset?1:2)};
$('#acts').onclick=e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;const k=b.dataset.a;
 if(k==='undo')return swap(undo,redo,SFX.undo);if(k==='redo')return swap(redo,undo,SFX.redo);SFX.tap();
 if(k==='full'){setFull(!st.full);st.full?say('全屏画画！点左下角的笔，工具就出来。','Full screen! Tap the pen in the corner to get your tools.'):say('工具都回来了！','All the tools are back!');return}
 tray(0);
 if(k==='home')goHome();if(k==='shape')shapeSheet();if(k==='pages')pageSheet();if(k==='paper')paperSheet();if(k==='book')bookSheet();if(k==='save')saveSheet();
 if(k==='neu'){fresh();say('一张新的纸！','A new sheet of paper!')}};
$('#more').onclick=()=>{SFX.tap();mixSheet()};

/* ---------- sheets ---------- */
function sheet(title,body,cls='',tabs=''){const s=$('#sheet');s.className=cls;s.onclick=null;s.innerHTML=`<div class="sh"><div>${title}</div><button class="x" data-x aria-label="${L('关闭','Close')}">${IC.x}</button></div>${tabs}<div class="sb">${body}</div>`;$('#sheetWrap').hidden=false;return s}
function closeSheet(){$('#sheetWrap').hidden=true;$('#sheet').innerHTML=''}
$('#sheetWrap').addEventListener('click',e=>{if(e.target.id==='sheetWrap'||e.target.closest('[data-x]')){SFX.tap();vstop();closeSheet()}});
function shapeSheet(){const s=sheet(tx('画图形','Shapes'),`<div class="two"><button data-f="0" class="${st.solid?'':'on'}"><svg viewBox="0 0 46 46"><circle cx="23" cy="23" r="17" fill="none" stroke="#2b2350" stroke-width="5"/></svg>${tx('空心','Outline')}</button><button data-f="1" class="${st.solid?'on':''}"><svg viewBox="0 0 46 46"><circle cx="23" cy="23" r="19" fill="${st.col}" stroke="#2b2350" stroke-width="1.500"/></svg>${tx('实心','Filled in')}</button></div><div class="shapes">${Object.entries(SH).map(([k,v])=>`<button data-s="${k}" class="${st.shape===k?'on':''}">${shIcon(k)}${tx(v.zh,v.en)}</button>`).join('')}</div>`,'sm');
 say('选一个图形！','Pick a shape!');
 s.onclick=e=>{const f=e.target.closest('[data-f]'),b=e.target.closest('[data-s]');if(f){st.solid=f.dataset.f==='1';SFX.tap();sync();$$('#sheet [data-f]').forEach(x=>x.classList.toggle('on',x===f));st.solid?say('实心','Filled in'):say('空心','Outline')}
  if(b){st.shape=b.dataset.s;if(!TOOLS[st.tool])st.tool=st.last;SFX.tap();closeSheet();sync();drawActs();const v=SH[st.shape];say(v.zh,v.en);say('按住纸，往外拉！','Press and pull!',true);hint('按住，往外拉','Press and pull')}}}
let cat='space';
async function pageSheet(c=cat){cat=c;const imp=c==='mine'?await dbAll('tpls'):[];
 const tabs=`<div class="tabs">${CATS.map(k=>`<button data-k="${k.id}" class="${k.id===c?'on':''}">${k.id==='mine'?IC.cam:tplSvg(TPL.find(t=>t.cat===k.id&&t.icon)||TPL.find(t=>t.cat===k.id),80,60)}<span>${tx(k.zh,k.en)}</span></button>`).join('')}</div>`;
 const body=c==='mine'?`<div class="grid"><button class="pic imp" data-imp>${IC.cam}${tx('拍照或选图片','Take or choose a picture')}</button>${imp.map(o=>`<div class="pic" role="button" tabindex="0" data-m="${o.id}"><img src="${o.thumb}" alt=""><button class="del" data-d="${o.id}" aria-label="${L('删除','Delete')}">${IC.bin}</button></div>`).join('')}</div>`:`<div class="grid">${TPL.filter(t=>t.cat===c).map(t=>`<button class="pic" data-p="${t.id}"><img src="data:image/svg+xml;charset=utf-8,${encodeURIComponent(tplSvg(t,400,300)).replace(/'/g,'%27')}" alt="">${tx(t.zh,t.en)}</button>`).join('')}</div>`;
 const s=sheet(tx('选一张来涂色','Pick a page to color'),body,'',tabs);
 s.onclick=async e=>{const k=e.target.closest('[data-k]'),p=e.target.closest('[data-p]'),d=e.target.closest('[data-d]'),m=e.target.closest('[data-m]');
  if(k){SFX.tap();const q=CATS.find(x=>x.id===k.dataset.k);say(q.zh,q.en);pageSheet(q.id);return}
  if(e.target.closest('[data-imp]')){SFX.tap();$('#file').click();return}
  if(d){ask(imp.find(o=>o.id==d.dataset.d).thumb,async()=>{await dbDel('tpls',+d.dataset.d);pageSheet('mine')},()=>pageSheet('mine'));return}
  if(m){SFX.tap();closeSheet();closeHome();openImported(imp.find(o=>o.id==m.dataset.m));return}
  if(p){const t=TPL.find(x=>x.id===p.dataset.p);closeSheet();closeHome();await fresh({tpl:t.id});say(...t.say)}}}
function paperSheet(){const s=sheet(tx('换一张纸','Change the paper'),`<div class="papers">${PAPERS.map(([c,z,e])=>`<button data-c="${c}" style="--k:${c}" class="${doc.paper===c?'on':''}" aria-label="${z} ${e}"></button>`).join('')}</div>`,'sm');
 s.onclick=e=>{const b=e.target.closest('[data-c]');if(!b)return;const p=PAPERS.find(x=>x[0]===b.dataset.c);SFX.page();setPaper(p[0]);if(doc.used)touched();closeSheet();say(p[1],p[2])}}
function hsl(h,s,l){s/=100;l/=100;const f=n=>{const k=(n+h/30)%12,a=s*Math.min(l,1-l);return Math.round(255*(l-a*Math.max(-1,Math.min(k-3,9-k,1)))).toString(16).padStart(2,'0')};return'#'+f(0)+f(8)+f(4)}
function mixSheet(){const H=[0,18,36,50,75,130,165,190,212,240,275,325],rows=[90,78,66,54,42,30,18].map(l=>H.map(h=>hsl(h,l>80?95:85,l))).concat([[...Array(12)].map((_,i)=>hsl(0,0,100-i*100/11))]);
 const s=sheet(tx('更多颜色','More colors'),`<div class="shades">${rows.flat().map(c=>`<button data-c="${c}" style="--k:${c}" class="${c===st.col?'on':''}" aria-label="${c}"></button>`).join('')}</div><input type="color" id="mixIn" value="${st.col}" aria-label="${L('自己调颜色','Mix your own')}">`,'sm');
 say('选一个你喜欢的颜色！','Pick a color you like!');s.onclick=e=>{const b=e.target.closest('[data-c]');if(b){setCol(b.dataset.c);closeSheet()}};$('#mixIn').onchange=e=>{setCol(e.target.value);closeSheet()}}
function ask(img,yes,no){const s=sheet(tx('要删掉这张画吗？','Delete this picture?'),`<div class="done"><img src="${img}" alt=""><div class="row"><button class="big w" data-n>${tx('留着','Keep it')}</button><button class="big r" data-y>${IC.bin}${tx('删掉','Delete')}</button></div></div>`,'sm');say('要删掉这张画吗？','Delete this picture?');
 s.onclick=e=>{if(e.target.closest('[data-y]')){SFX.tap();yes()}else if(e.target.closest('[data-n]')){SFX.tap();no()}}}
async function bookSheet(){await store();if(storing)await storing;const a=await dbAll('pics');
 const s=sheet(tx('{n}的画册','{n}’s album'),a.length?`<div class="grid">${a.map(o=>`<div class="pic" role="button" tabindex="0" data-o="${o.id}"><img src="${o.thumb}" alt=""><span>${new Date(o.ts).getMonth()+1}/${new Date(o.ts).getDate()}</span><button class="del" data-d="${o.id}" aria-label="${L('删除','Delete')}">${IC.bin}</button></div>`).join('')}</div>`:`<div class="empty">${tx('画好的画都会放在这里。','Your pictures will be kept here.')}</div>`);
 a.length?say('{n}的画册！点一张，接着画。','{n}’s album! Tap one to keep drawing.'):say('画好的画都会放在这里。','Your pictures will be kept here.');
 s.onclick=e=>{const d=e.target.closest('[data-d]'),o=e.target.closest('[data-o]');if(d){const id=+d.dataset.d;ask(a.find(x=>x.id===id).thumb,async()=>{await dbDel('pics',id);if(doc.id===id){doc.used=doc.dirty=false;await fresh()}bookSheet()},bookSheet)}else if(o)openPic(a.find(x=>x.id==o.dataset.o))}}
function confetti(){for(let i=0;i<40;i++){const d=document.createElement('div');d.className='conf';d.style.cssText=`left:${rnd(100)}%;background:${COL[Math.random()*22|0][0]};animation-delay:${rnd(.6)}s`;document.body.append(d);setTimeout(()=>d.remove(),3200)}}
async function saveSheet(){doc.used=true;doc.dirty=true;store();const b=await blobOf(flat()),n=new Date(),nm=`Felix-${n.getFullYear()}-${n.getMonth()+1}-${n.getDate()}-${n.getHours()}${String(n.getMinutes()).padStart(2,'0')}.png`,u=URL.createObjectURL(b);let f=null;try{f=new File([b],nm,{type:'image/png'})}catch(e){}
 const s=sheet(tx('画得真棒！','Beautiful picture!'),`<div class="done"><img src="${u}" alt=""><p>${tx('已经放进画册了。要存到相册，点紫色按钮，再选“保存图像”。','It is in the album. To keep it in Photos, tap the purple button and choose Save Image.')}</p><div class="row"><button class="big" data-g>${IC.save}${tx('存成图片','Save as image')}</button><button class="big w" data-x>${IC.pen}${tx('接着画','Keep drawing')}</button></div></div>`);
 SFX.win();confetti();say('哇，画得真棒！已经放进画册了。','Wow, beautiful! It’s in your album.');
 s.onclick=async e=>{if(!e.target.closest('[data-g]'))return;if(f&&navigator.canShare&&navigator.canShare({files:[f]})&&navigator.maxTouchPoints>0){try{await navigator.share({files:[f]});return}catch(x){if(x&&x.name==='AbortError')return}}const a=document.createElement('a');a.href=u;a.download=nm;document.body.append(a);a.click();a.remove()}}

/* ---------- first screen ---------- */
async function goHome(first){await store();if(storing)await storing;const a=await dbAll('pics'),o=a[0];const h=$('#home');h.hidden=false;
 const col=t=>tplSvg(TPL.find(x=>x.id===t),400,300);
 h.innerHTML=`<div id="hero">${HERO}</div><h1>${tx('{n} 的小画室','{n}’s Art Studio')}</h1><div class="starts">
 <button class="start go" data-h="blank"><span style="background:#fff"><svg viewBox="0 0 200 120"><path d="M20 84C44 20 70 110 98 58s44-22 82 6" fill="none" stroke="#e5322d" stroke-width="13" stroke-linecap="round"/><path d="M26 104c40-18 70 6 148-14" fill="none" stroke="#2583f0" stroke-width="10" stroke-linecap="round"/><circle cx="160" cy="28" r="14" fill="#ffc400"/></svg></span>${tx('画画','Draw')}</button>
 <button class="start" data-h="pages"><span>${col('solar')}</span>${tx('涂色','Color a page')}</button>
 ${o?`<button class="start" data-h="last"><span><img src="${o.thumb}" alt=""></span>${tx('接着画','Keep drawing')}</button><button class="start" data-h="book"><span style="display:grid;grid-template-columns:1fr 1fr;gap:4px;background:none">${[0,1,2,3].map(i=>a[i]?`<img src="${a[i].thumb}" alt="" style="object-fit:cover;min-height:0">`:'<i style="background:#fff3d6"></i>').join('')}</span>${tx('画册','Album')}</button>`:''}</div>
 <div class="opts"><div class="seg" role="group" aria-label="Language">${[['zh','中'],['both','中+EN'],['en','EN']].map(([k,t])=>`<button data-l="${k}" aria-pressed="${S.lang===k}">${t}</button>`).join('')}</div><div class="seg"><button data-snd aria-pressed="${S.sound}" aria-label="${L('声音','Sound')}" style="display:grid;place-items:center"><span style="width:26px;height:26px;display:block">${S.sound?IC.snd:IC.mute}</span></button></div></div><p class="ver">版本 Version ${VER}</p>`;
 h.onclick=async e=>{const l=e.target.closest('[data-l]'),b=e.target.closest('[data-h]');if(l){S.lang=l.dataset.l;save();drawActs();SFX.tap();goHome();say('你好，{n}！','Hi {n}!');return}
  if(e.target.closest('[data-snd]')){S.sound=!S.sound;save();vstop();goHome();SFX.ding();return}
  if(!b)return;SFX.tap();const k=b.dataset.h;if(k==='pages'){say('选一张来涂色！','Pick a page to color!');pageSheet()}else if(k==='book')bookSheet();else if(k==='last')openPic(o);else{closeHome();if(doc.used||doc.tpl)await fresh();say('{n}，今天想画什么？','What shall we draw today, {n}?')}}}
function closeHome(){$('#home').hidden=true}

/* ---------- start ---------- */
drawTools();drawActs();setFull(st.full,true);setSize(...pageSize());doc.id=Date.now();setPaper('#ffffff');sync();goHome(true);
/* make the paper grain ahead of time so the first stroke is not late */
['crayon','pencil','water','chalk'].forEach((k,i)=>setTimeout(()=>tex(k),200+i*150));
try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}
window.DRAW={setFull,st,sync,get doc(){return doc},get LA(){return LA},TPL,flat,fresh,store,setPaper,undoN:()=>undo.length};
})();
