/* Periodslut-lås + pausklocka för operatörsmoduler (inte Klocka, inte visningsskärmar).
   Visar "Slut period N" när perioden tagit slut och låser registrering tills nästa period startar.
   Paus/powerbreak-remsan (gul nedräkning) ingår så Zon och Skott får samma pausklocka som övriga. */
(()=>{
if(window.MKPERIOD)return;
const KEYS=['matchklocka_demo_state_v1','matchklocka_demo_state_v1'];
const BCS=['matchklocka','matchklocka_demo'];
const UNKEY='mkplock_unlock_v1';
const PLAY=/^(P[1-9]|OT\d*)$/;
let S=null,strip=null,box=null,unlockedFor='';

function load(){
  let best=null,bestV=-1;
  for(const k of KEYS){
    try{const s=JSON.parse(localStorage.getItem(k)||'null');if(s&&s.clock&&(s.v||0)>=bestV){best=s;bestV=s.v||0}}catch(e){}
  }
  S=best;
}
function remain(s){if(!s||!s.clock)return 0;const el=s.clock.running?Math.max(0,Date.now()-(s.clock.startedAt||0)):0;return Math.max(0,(s.clock.remain||0)-el)}
function pLen(s,p){const l=(s&&s.len)||{};const m=p==='PAUS'?l.PAUS:p==='OT'?l.OT:l.P;return(m||(p==='PAUS'?18:20))*60000}
function atPeriodStart(s){if(!s||!s.clock||s.clock.running||!PLAY.test(s.period))return false;return Math.abs(remain(s)-pLen(s,s.period))<800}
function nP(s){const n=Math.round(+((s||{}).nPeriods));return n>=1&&n<=5?n:3}
function otN(p){return p==='OT'?1:/^OT\d+$/.test(p||'')?+p.slice(2):0}
function prevOf(p,s){const m=/^P(\d+)$/.exec(p||'');if(m&&+m[1]>=2)return 'P'+(+m[1]-1);const o=otN(p);if(o===1)return 'P'+nP(s);if(o>1)return o===2?'OT':'OT'+(o-1);return null}
function endedFromSlut(s){if((s.ev||[]).some(e=>e&&/^OT/.test(e.per||'')))return'OT';if(s.shotPer==='OT'||(s.shotsBy&&s.shotsBy.OT))return'OT';return'P'+nP(s)}
function endedPeriod(s){
  if(!s||!s.clock)return null;
  if(s.pre&&s.pre.endsAt>Date.now())return null;
  if(s.period==='PAUS'){
    if(s.next==='P2')return'P1';
    if(/^P[3-9]$/.test(s.next||''))return'P'+(+s.next.slice(1)-1);
    if(otN(s.next)===1)return'P'+nP(s);if(otN(s.next)>1)return prevOf(s.next,s);
    return prevOf(s.next,s)||null;
  }
  if(s.period==='SLUT')return endedFromSlut(s);
  if(PLAY.test(s.period)&&!s.clock.running&&remain(s)<=0)return s.period;
  // HOC-92: när periodpausen är slut (nedräknad eller avbruten med Avbryt) laddas nästa period stoppad. Låset ska då upphöra direkt, inte vänta på första tek/periodstart.
  return null;
}
function label(p){return otN(p)?'Slut förlängning '+otN(p):p?'Slut period '+p.replace(/^P/,''):'Slut period'}
function episode(s,p){return[s&&s.mid||'',p||'',s&&s.period||'',s&&s.next||''].join(':')}
function readUnlock(){try{return sessionStorage.getItem(UNKEY)||''}catch(e){return ''}}
function writeUnlock(v){try{if(v)sessionStorage.setItem(UNKEY,v);else sessionStorage.removeItem(UNKEY)}catch(e){}}
function fmt(ms){const sec=Math.ceil(Math.max(0,ms)/1000);return Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0')}
function fmtUp(ms){const sec=Math.floor(Math.max(0,ms)/1000);return Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0')}

function pauseText(n){
  if(!S||!S.clock)return null;
  if(S.pre&&S.pre.endsAt>n)return null;
  if(S.timeout&&S.timeout.endsAt>n)return null;
  if(S.pb&&S.pb.endsAt>n)return'POWERBREAK '+fmt(S.pb.endsAt-n);
  if(S.period==='PAUS'){
    const nx=S.next;
    if(nx==='OT'&&S.openSince)return'PAUS – OT, väntar på domare '+fmtUp(n-S.openSince);
    const r=remain(S);
    return'PAUS – '+(nx?nx+' om ':'')+fmt(r);
  }
  return null;
}

function ensureStrip(){
  if(strip&&strip.isConnected)return strip;
  if(!document.getElementById('mkp-strip-css')){
    const st=document.createElement('style');st.id='mkp-strip-css';
    st.textContent='#pbstrip{position:sticky;top:0;z-index:2147483000;background:#FFB000;color:#000;font:900 18px/1.25 system-ui,Arial,sans-serif;letter-spacing:1px;text-align:center;padding:3px 10px;font-variant-numeric:tabular-nums;box-sizing:border-box}body.pbon .tabs{top:30px!important}@media print{#pbstrip{display:none!important}}';
    document.head.appendChild(st);
  }
  strip=document.getElementById('pbstrip');
  if(!strip){strip=document.createElement('div');strip.id='pbstrip';strip.setAttribute('role','status');document.body.insertBefore(strip,document.body.firstChild)}
  document.body.classList.add('pbon');
  return strip;
}
function hideStrip(){if(strip){strip.remove();strip=null}document.body.classList.remove('pbon')}

function navBottom(){
  let b=0;
  document.querySelectorAll('header, nav, .tabs, #tabs, #pbstrip').forEach(el=>{
    const r=el.getBoundingClientRect();
    if(r.height>2&&r.top<160)b=Math.max(b,r.bottom);
  });
  return Math.max(0,Math.round(b));
}

function ensureBox(){
  if(box&&box.isConnected)return box;
  if(!document.getElementById('mkp-lock-css')){
    const st=document.createElement('style');st.id='mkp-lock-css';
    st.textContent=[
      '#mkplock{position:fixed;inset:0;z-index:2147482000;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px 16px 28px;background:rgba(0,0,0,.82);color:#fff;text-align:center;box-sizing:border-box;-webkit-user-select:none;user-select:none}',
      'body.mkplock header,body.mkplock #pbstrip,body.mkplock > nav,body.mkplock .tabs,body.mkplock #tabs{position:relative;z-index:2147482500}',
      '#mkplock[hidden]{display:none!important}',
      '#mkplock .mkplock-t{font:900 clamp(44px,14vw,128px)/1.05 system-ui,Arial,sans-serif;letter-spacing:.02em;text-transform:none;text-shadow:0 2px 0 #000}',
      '#mkplock .mkplock-p{margin-top:18px;font:800 clamp(22px,5.5vw,42px)/1.2 system-ui,Arial,sans-serif;font-variant-numeric:tabular-nums;color:#FFD35C}',
      '#mkplock .mkplock-p:empty{display:none}',
      '#mkplock #mkplock-open{margin-top:28px;font:600 14px/1.2 system-ui,Arial,sans-serif;color:#bbb;background:#1a1a1a;border:1px solid #555;border-radius:8px;padding:8px 14px;min-height:36px;cursor:pointer}',
      '#mkplock #mkplock-open:hover,#mkplock #mkplock-open:focus-visible{color:#fff;border-color:#888;outline:none}',
      '@media print{#mkplock{display:none!important}}'
    ].join('');
    document.head.appendChild(st);
  }
  box=document.getElementById('mkplock');
  if(!box){
    box=document.createElement('div');box.id='mkplock';box.hidden=true;
    box.setAttribute('role','alertdialog');box.setAttribute('aria-labelledby','mkplock-t');box.setAttribute('aria-modal','true');
    box.innerHTML='<div class="mkplock-t" id="mkplock-t"></div><div class="mkplock-p" id="mkplock-p"></div><button type="button" id="mkplock-open">Lås upp</button>';
    document.body.appendChild(box);
    box.querySelector('#mkplock-open').addEventListener('click',e=>{e.preventDefault();e.stopPropagation();unlock()});
  }
  return box;
}

function allowed(el){
  if(!el||!el.closest)return false;
  if(el.closest('#mkplock, #pbstrip, #lansync, #synk, #syncLamp, [data-mkp-nav]'))return true;
  const nav=el.closest('header, nav, #tabs, .tabs');
  if(!nav)return false;
  const r=nav.getBoundingClientRect();
  return r.height>2&&r.top<160;
}
function onBlock(e){
  if(!document.body.classList.contains('mkplock'))return;
  if(allowed(e.target))return;
  if(e.cancelable)e.preventDefault();
  e.stopPropagation();
}

function unlock(){
  const p=endedPeriod(S);
  if(!p)return;
  unlockedFor=episode(S,p);
  writeUnlock(unlockedFor);
  tick();
}

function tick(){
  load();
  unlockedFor=unlockedFor||readUnlock();
  const n=Date.now();
  const pt=pauseText(n);
  const ended=endedPeriod(S);
  const ep=ended?episode(S,ended):'';
  if(!ended){if(unlockedFor){unlockedFor='';writeUnlock('')} }
  else if(unlockedFor&&unlockedFor!==ep){unlockedFor='';writeUnlock('')}
  const lock=!!ended&&unlockedFor!==ep;
  if(pt&&!lock){const el=ensureStrip();if(el.textContent!==pt)el.textContent=pt;el.style.background=(S.pb&&S.pb.endsAt>n)?'#FFB000':'#FFD35C'}
  else hideStrip();
  const b=ensureBox();
  if(!lock){
    if(!b.hidden)b.hidden=true;
    document.body.classList.remove('mkplock');
    return;
  }
  document.body.classList.add('mkplock');
  b.hidden=false;
  const t=label(ended);
  const te=b.querySelector('#mkplock-t');
  if(te.textContent!==t)te.textContent=t;
  const pe=b.querySelector('#mkplock-p');
  const sub=pt||'';
  if(pe.textContent!==sub)pe.textContent=sub;
}

BCS.forEach(n=>{try{const bc=new BroadcastChannel(n);bc.onmessage=e=>{if(e&&e.data&&e.data.clock)S=e.data;tick()}}catch(e){}});
addEventListener('storage',e=>{if(e.key&&KEYS.indexOf(e.key)>=0)tick()});
addEventListener('pointerdown',onBlock,true);
addEventListener('click',onBlock,true);
addEventListener('keydown',e=>{if(!document.body.classList.contains('mkplock'))return;if(allowed(e.target))return;if(e.key==='Tab'||e.key==='F5')return;e.preventDefault();e.stopPropagation()},true);

function boot(){load();unlockedFor=readUnlock();tick();setInterval(tick,250)}
if(document.body)boot();else addEventListener('DOMContentLoaded',boot);

window.MKPERIOD={
  get state(){return S},
  get locked(){return document.body.classList.contains('mkplock')},
  endedPeriod,label,remain,unlock,tick,load
};
})();
