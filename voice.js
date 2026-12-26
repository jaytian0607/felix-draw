/* shared voice, sound and settings (same recorded-voice runtime as the other Felix games) */
(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const KEY='felixDraw1';
let S={lang:'both',sound:true,vnat:true,name:'Felix',vrate:1};
try{Object.assign(S,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const nmS=s=>String(s).replaceAll('{n}',S.name||'Felix');
const L=(zh,en)=>S.lang==='zh'?nmS(zh):S.lang==='en'?nmS(en):nmS(zh)+' '+nmS(en);
const tx=(zh,en)=>S.lang==='zh'?esc(nmS(zh)):S.lang==='en'?esc(nmS(en)):`${esc(nmS(zh))}<small>${esc(nmS(en))}</small>`;
const pick=a=>a[Math.floor(Math.random()*a.length)];
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};

/* ---------- sound ---------- */
let AC=null;
function ac(){if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){}}try{if(AC&&AC.state!=='running')AC.resume()}catch(e){}return AC}
/* iPad: audio only starts inside a tap, so every tap resumes it and plays a silent blip (never set navigator.audioSession) */
function unlockAudio(){const a=ac();if(!a)return;try{const b=a.createBuffer(1,1,22050),x=a.createBufferSource();x.buffer=b;x.connect(a.destination);x.start(0)}catch(e){}}
['pointerdown','touchend','click','keydown'].forEach(t=>document.addEventListener(t,unlockAudio,{capture:true,passive:true}));
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&AC&&AC.state!=='running')try{AC.resume()}catch(e){}});
function tone(f,d=0.15,type='sine',when=0,vol=0.16,f2){const a=ac();if(!a||!S.sound)return;const o=a.createOscillator(),g=a.createGain(),t=a.currentTime+when;o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+0.02);g.gain.exponentialRampToValueAtTime(0.0001,t+d);o.connect(g).connect(a.destination);o.start(t);o.stop(t+d+0.05)}
let NB=null;function noise(a){if(NB)return NB;const n=a.sampleRate,b=a.createBuffer(1,n,a.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;return NB=b}
const SFX={tap:()=>tone(660,0.08,'triangle',0,0.08),pop:()=>tone(420,0.12,'sine',0,0.16,900),ding:()=>{tone(880,0.15);tone(1320,0.3,'sine',0.1)},
 win:()=>[523,659,784,1047].forEach((f,i)=>tone(f,0.35,'triangle',i*0.12)),undo:()=>tone(620,0.12,'sine',0,0.1,360),redo:()=>tone(360,0.12,'sine',0,0.1,620),
 page:()=>{const a=ac();if(!a||!S.sound)return;const s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain(),t=a.currentTime;s.buffer=noise(a);f.type='bandpass';f.frequency.setValueAtTime(900,t);f.frequency.exponentialRampToValueAtTime(3200,t+0.25);g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(0.16,t+0.08);g.gain.exponentialRampToValueAtTime(0.0001,t+0.3);s.connect(f).connect(g).connect(a.destination);s.start(t);s.stop(t+0.35)}};

/* ---------- speech: natural recorded voices (vox/) with the iPad voice as fallback ---------- */
const SY=window.speechSynthesis;let VO=[];
const lv=()=>{try{VO=SY.getVoices()}catch(e){}};if(SY){lv();try{SY.onvoiceschanged=lv}catch(e){}}
/* rank voices: natural / premium / enhanced first, never the novelty or robotic ones */
const VBAD=/albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|fred|junior|ralph|kathy|eddy|flo\b|grandma|grandpa|reed|rocko|sandy|shelley|novelty|compact/i;
const vlang=v=>v.lang.replace('_','-').toLowerCase();
function vscore(v,l){const lo=l.toLowerCase(),n=vlang(v),nm=v.name;let s=0;if(n===lo)s=50;else if(lo==='zh-cn'&&(n==='zh-hans'||n==='cmn-cn'))s=48;else if(n.slice(0,2)===lo.slice(0,2))s=lo==='zh-cn'&&/tw|hk/.test(n)?8:22;else return -1;
 if(VBAD.test(nm))s-=45;if(/premium|高级|高級|優質/i.test(nm))s+=34;if(/enhanced|增强|增強|improved/i.test(nm))s+=24;if(/natural|neural/i.test(nm))s+=30;if(/google/i.test(nm))s+=16;
 if(lo==='zh-cn'&&/xiaoyi|xiaoxiao|yunxi|lili|tingting|yu-?shu|lilian|婷婷|莉莉/i.test(nm))s+=10;if(lo==='en-us'&&/\bana\b|ava|zoe|aria|jenny|samantha|allison|nicky|evan/i.test(nm))s+=8;if(lo==='en-us'&&/\bana\b|xiaoyi/i.test(nm))s+=6;return s}
function vlist(l){return VO.map(v=>[v,vscore(v,l)]).filter(x=>x[1]>=0).sort((a,b)=>b[1]-a[1]).map(x=>x[0])}
function voice(l){const k=l==='zh-CN'?'vzh':'ven',want=S[k];if(want){const v=VO.find(x=>x.name===want);if(v)return v}return vlist(l)[0]}
function utter(t,l){const u=new SpeechSynthesisUtterance(nmS(t));u.lang=l;const v=voice(l);if(v)u.voice=v;const nat=v&&/premium|enhanced|natural|neural|google|高级|增强/i.test(v.name);u.rate=(l==='zh-CN'?0.95:0.92)*(S.vrate||1);u.pitch=nat?1.05:1.12;return u}
function speak1(t,l,queue){if(!SY)return;try{if(!queue)SY.cancel();SY.speak(utter(t,l))}catch(e){}}
/* Natural voice: every line the game says is pre-recorded with child-friendly neural voices (vox/).
   Lines are split into sentences and each sentence is looked up by a hash; anything not recorded
   (for example a custom name or a score) falls back to the iPad's own voice. */
const VX={last:'',err:'',q:[],busy:false,src:null,buf:new Map(),pk:new Map(),gen:0},VEND='。！？!?…';
function vseg(t){t=nmS(String(t)).replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();const out=[];let b='';for(let i=0;i<t.length;i++){const ch=t[i];b+=ch;if(VEND.includes(ch)){while(i+1<t.length&&VEND.includes(t[i+1]))b+=t[++i];out.push(b);b=''}else if(ch==='.'&&t[i+1]===' '){out.push(b);b=''}}out.push(b);return out.map(x=>x.trim()).filter(x=>x&&/[A-Za-z0-9\u4e00-\u9fff]/.test(x))}
function vkey(l,p){let h=0x811c9dc5;const x=l+'|'+p;for(let i=0;i<x.length;i++){h^=x.charCodeAt(i);h=Math.imul(h,0x01000193)>>>0}return('0000000'+h.toString(16)).slice(-8)}
const vrec=it=>S.vnat!==false&&window.VOX&&VOX.k[vkey(it.l,it.t)];
async function vbytes(e){const url='vox/'+VOX.p[e[0]]+(VOX.v?'?v='+VOX.v:''),off=e[1],len=e[2];let full=VX.pk.get(url);
 if(!full){const r=await fetch(url,{headers:{Range:`bytes=${off}-${off+len-1}`}});if(r.status===206)return r.arrayBuffer();if(!r.ok)throw new Error('vox');full=r.arrayBuffer();VX.pk.set(url,full)}
 return (await full).slice(off,off+len)}
async function vclip(k){if(VX.buf.has(k))return VX.buf.get(k);const a=ac(),ab=await vbytes(VOX.k[k]);const buf=await new Promise((res,rej)=>a.decodeAudioData(ab,res,rej));VX.buf.set(k,buf);if(VX.buf.size>250)VX.buf.delete(VX.buf.keys().next().value);return buf}
function vstop(){VX.gen++;VX.q=[];VX.busy=false;if(VX.src){try{VX.src.onended=null;VX.src.stop()}catch(e){}VX.src=null}try{SY&&SY.cancel()}catch(e){}}
function vnext(){const g=VX.gen,it=VX.q.shift();if(!it){VX.busy=false;return}VX.busy=true;if(it.fn){try{it.fn()}catch(e){}if(g===VX.gen)vnext();return}const a=ac();
 if(!vrec(it)||!a){vdev(it,g);return}
 if(a.state!=='running'){let ok=false;const t=setTimeout(()=>{if(!ok&&g===VX.gen){ok=true;vdev(it,g)}},1800);try{a.resume().then(()=>{if(ok||g!==VX.gen)return;ok=true;clearTimeout(t);VX.q.unshift(it);vnext()})}catch(e){}return}
 vclip(vkey(it.l,it.t)).then(buf=>{if(g!==VX.gen)return;const s=a.createBufferSource();s.buffer=buf;s.connect(a.destination);s.onended=()=>{if(g===VX.gen){VX.src=null;vnext()}};VX.src=s;s.start();VX.last='clip'}).catch(e=>{VX.err=String(e&&e.message||e).slice(0,80);if(g===VX.gen)vdev(it,g)})}
function vdev(it,g){VX.last='device';if(!SY){vnext();return}let t=it.t;while(VX.q.length&&VX.q[0].l===it.l&&!VX.q[0].fn&&!vrec(VX.q[0]))t+=' '+VX.q.shift().t;
 let done=false,to=0;const fin=()=>{if(done||g!==VX.gen)return;done=true;clearTimeout(to);vnext()};
 try{const u=utter(t,it.l==='zh'?'zh-CN':'en-US');u.onend=fin;u.onerror=fin;to=setTimeout(fin,2500+t.length*(it.l==='zh'?420:120));SY.speak(u)}catch(e){fin()}}
function say(zh,en,queue){if(!S.sound)return;try{if(!queue)vstop();if(S.lang!=='en'&&zh)for(const t of vseg(zh))VX.q.push({l:'zh',t});if(S.lang!=='zh'&&en)for(const t of vseg(en))VX.q.push({l:'en',t});if(!VX.busy)vnext()}catch(e){}}
function cue(fn){if(!S.sound){fn();return}VX.q.push({fn});if(!VX.busy)vnext()}
window.FV={$,$$,S,save,say,cue,vstop,SFX,tone,ac,L,tx,esc,VX,LS:{get:k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}}}};
})();
