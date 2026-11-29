/* Kedjetest (kedjetest.js) – omfattande systemtest från serverskärmen (/server → Kedjetest (omfattande)). Hubbens del: bridge/kedjetest.js.
   Samma fil har två lägen:
   1) AGENT (vanliga sidor): laddas först när hubben skickar ett kt-meddelande (lansync.js laddar filen vid behov – inget körs annars).
      Visar en diskret skylt "Systemtest pågår", öppnar modulens egen sida i en osynlig SANDLÅDA (iframe ?kt=<id>) och kör testet där,
      svarar hubben med vad sidan gjorde (rendering/beräkning) och svarstid. Riktig matchdata (localStorage, hubben) rörs aldrig.
   2) SANDLÅDA (bridge.js lägger <script src="/matchklocka/kedjetest.js?sb=1"> först i <head> när sidan hämtas med ?kt=):
      byter ut localStorage/sessionStorage mot minne, stänger av LAN-synk, BroadcastChannel, WebSocket (TV-utgången fångas i stället),
      nätanrop som skriver, ljud (tutan), fokus och dialoger. Allt som sidan gör stannar i iframen och försvinner när den tas bort.
   Testdata märks: lag "KT Hemma"/"KT Borta", mid "kt-<id>", ktTest:true. Se DOKUMENTATION.md, avsnittet Kedjetest. */
(()=>{
'use strict';
const SC=document.currentScript,SB=!!(SC&&/[?&]sb=1\b/.test(SC.src||''));
const TESTPL={no:'99',name:'KT Testspelare'},TESTFO={no:'98',name:'KT Tekning'},PENNR='17';
/* ===================================================================== SANDLÅDA ===================================================================== */
if(SB){if(window.__KTSB)return;
  const Q=new URLSearchParams(location.search),ID=Q.get('kt')||'';
  let H=null;try{if(window.parent!==window&&window.parent.KEDJETEST_HOST&&window.parent.KEDJETEST_HOST.id===ID)H=window.parent.KEDJETEST_HOST}catch(e){H=null}
  const B={errors:[],blocked:[],sound:0,dialogs:[],tv:[],tvState:null,tvStates:0,tvUrls:[],writes:{}};
  function Mem(init){const d=new Map();for(const k in(init||{}))if(init[k]!=null)d.set(k,String(init[k]));
    const api={getItem:k=>d.has(String(k))?d.get(String(k)):null,setItem:(k,v)=>{k=String(k);d.set(k,String(v));B.writes[k]=(B.writes[k]||0)+1},removeItem:k=>{d.delete(String(k))},clear:()=>d.clear(),key:i=>[...d.keys()][i]??null,_dump:()=>{const o={};d.forEach((v,k)=>o[k]=v);return o},_set:(k,v)=>{if(v==null)d.delete(k);else d.set(k,String(v))}};
    const t=Object.create(Storage.prototype);
    return new Proxy(t,{get(x,k){if(k==='length')return d.size;if(k in api)return api[k];if(typeof k==='symbol')return undefined;return d.has(k)?d.get(k):undefined},
      set(x,k,v){if(typeof k==='string')api.setItem(k,v);return true},has(x,k){return k in api||d.has(k)},deleteProperty(x,k){d.delete(k);return true},
      ownKeys(){return[...d.keys()]},getOwnPropertyDescriptor(x,k){return d.has(k)?{value:d.get(k),writable:true,enumerable:true,configurable:true}:undefined},getPrototypeOf(){return Storage.prototype}})}
  const seed=Object.assign({},(H&&H.seed)||{});seed.lansync_cfg='off';
  const LS=Mem(seed),SS=Mem({});
  let iso=true;
  try{Object.defineProperty(window,'localStorage',{configurable:true,enumerable:true,get:()=>LS});Object.defineProperty(window,'sessionStorage',{configurable:true,enumerable:true,get:()=>SS})}catch(e){iso=false}
  try{if(window.localStorage!==LS||window.sessionStorage!==SS)iso=false}catch(e){iso=false}
  if(!iso){/* Kunde inte isolera lagringen i den här webbläsaren: stoppa sidan helt innan något av dess skript kör. */
    window.__KTSB={ok:false,fel:'Sandlådan kunde inte isolera lagringen i den här webbläsaren – modulen testades inte (inget skrevs)'};try{window.stop()}catch(e){}try{document.write('')}catch(e){}return}
  /* Tid: samma hubbtid som den riktiga sidan (lansync korrigerar annars) */
  const off=+(H&&H.offset)||0;if(off){const D0=Date,on=D0.now.bind(D0);window.Date=new Proxy(D0,{construct(t,a,n){return a.length?Reflect.construct(t,a,n):new t(on()+off)},get(t,k){return k==='now'?()=>on()+off:Reflect.get(t,k,t)}})}
  /* BroadcastChannel: bara inom sandlådan */
  const BCS=[];
  class KBC{constructor(n){this.name=String(n);this.onmessage=null;this._l=[];this._c=false;BCS.push(this)}
    postMessage(m){let c;try{c=JSON.parse(JSON.stringify(m))}catch(e){return}BCS.forEach(b=>{if(b!==this&&b.name===this.name&&!b._c)setTimeout(()=>b._emit(c),0)})}
    addEventListener(t,f){if(t==='message'&&typeof f==='function')this._l.push(f)}removeEventListener(t,f){this._l=this._l.filter(x=>x!==f)}close(){this._c=true}
    _emit(d){const e={data:d,target:this};try{this.onmessage&&this.onmessage(e)}catch(err){B.errors.push('BC: '+err.message)}this._l.forEach(f=>{try{f(e)}catch(err){}})}}
  window.BroadcastChannel=KBC;
  /* WebSocket: LAN-synk aldrig; TV-utgången (tvout.js) får en låtsad bridge som bara spelar in vad Klocka skulle skicka */
  class KWS{constructor(u){this.url=String(u);this.readyState=0;this.bufferedAmount=0;this.protocol='';this.extensions='';B.tvUrls.push(this.url);const tv=!/\/lan(\?|$)/.test(this.url);
      setTimeout(()=>{if(this.readyState!==0)return;if(tv){this.readyState=1;try{this.onopen&&this.onopen({target:this})}catch(e){}}else{this.readyState=3;try{this.onerror&&this.onerror({})}catch(e){}try{this.onclose&&this.onclose({code:1006})}catch(e){}}},15)}
    send(d){if(this.readyState!==1)throw new Error('WebSocket är inte öppen');let m;try{m=JSON.parse(d)}catch(e){m=String(d)}
      if(m&&m.type==='state'){B.tvState=m.state;B.tvStates++}else if(B.tv.length<400)B.tv.push(m)}
    close(){this.readyState=3}addEventListener(){}removeEventListener(){}}
  KWS.CONNECTING=0;KWS.OPEN=1;KWS.CLOSING=2;KWS.CLOSED=3;window.WebSocket=KWS;
  /* Nät: bara läsning av sajtens egna filer. Allt annat (API, admin, LAN, Swehockey, skrivningar) blockeras. */
  const okUrl=(u,m)=>{try{const x=new URL(String(u),location.href);if(x.origin!==location.origin)return false;if(String(m||'GET').toUpperCase()!=='GET')return false;
    return !/^\/(api|admin|lan|event|state|config|login|logout|server|status)(\/|$|\?)/.test(x.pathname)}catch(e){return false}};
  const F0=window.fetch?window.fetch.bind(window):null;
  window.fetch=function(i,o){const u=typeof i==='string'?i:(i&&i.url)||String(i),m=(o&&o.method)||(i&&i.method)||'GET';
    if(F0&&okUrl(u,m))return F0(i,o);B.blocked.push(String(m).toUpperCase()+' '+String(u).slice(0,80));
    return Promise.resolve(new Response(JSON.stringify({ok:false,kedjetest:true,fel:'blockerad i sandlådan'}),{status:503,headers:{'Content-Type':'application/json'}}))};
  try{const xo=XMLHttpRequest.prototype.open;XMLHttpRequest.prototype.open=function(m,u,...a){if(!okUrl(u,m)){B.blocked.push(String(m).toUpperCase()+' '+String(u).slice(0,80));return xo.call(this,'GET','data:application/json,%7B%7D',...a)}return xo.call(this,m,u,...a)}}catch(e){}
  try{Object.defineProperty(navigator,'sendBeacon',{configurable:true,value:()=>false})}catch(e){}
  /* Ljud: tutan och uppläsning spelas aldrig – antalet försök räknas */
  const fake=()=>new Proxy(function(){},{get(t,k){if(k===Symbol.toPrimitive)return()=>0;if(typeof k==='symbol'||k==='then')return undefined;if(k==='value'||k==='currentTime')return 0;return fake()},apply(){return fake()},set(){return true},construct(){return fake()}});
  function KAC(){const t={state:'running',currentTime:0,sampleRate:44100,baseLatency:0,destination:fake(),listener:fake()};
    return new Proxy(t,{get(x,k){if(k in x)return x[k];if(k==='resume'||k==='suspend'||k==='close')return()=>Promise.resolve();if(k==='createOscillator'||k==='createBufferSource')return()=>{B.sound++;return fake()};
      if(typeof k==='string'&&/^(create|decode)/.test(k))return()=>fake();if(k==='then'||typeof k==='symbol')return undefined;if(k==='addEventListener'||k==='removeEventListener')return()=>{};return fake()}})}
  window.AudioContext=KAC;window.webkitAudioContext=KAC;
  try{HTMLMediaElement.prototype.play=function(){B.sound++;return Promise.resolve()}}catch(e){}
  try{if(window.speechSynthesis){window.speechSynthesis.speak=()=>{B.sound++};window.speechSynthesis.cancel=()=>{}}}catch(e){}
  /* Inget får ta fokus (tangentbordet på iPad får inte öppnas), inga dialoger, inga nya fönster */
  try{HTMLElement.prototype.focus=function(){};SVGElement.prototype.focus=function(){}}catch(e){}
  window.focus=()=>{};window.open=()=>null;window.print=()=>{};
  window.alert=m=>{B.dialogs.push(String(m).slice(0,120))};window.confirm=m=>{B.dialogs.push(String(m).slice(0,120));return true};window.prompt=()=>null;
  try{Object.defineProperty(window,'indexedDB',{configurable:true,value:{open(){const r={};setTimeout(()=>{r.error=new Error('ingen IndexedDB i sandlådan');try{r.onerror&&r.onerror({target:r})}catch(e){}},0);return r},deleteDatabase(){return{}}}})}catch(e){}
  try{if(navigator.wakeLock)Object.defineProperty(navigator,'wakeLock',{configurable:true,value:{request:()=>Promise.reject(new Error('sandlåda'))}})}catch(e){}
  try{Object.defineProperty(navigator,'vibrate',{configurable:true,value:()=>false})}catch(e){}
  addEventListener('error',e=>{B.errors.push(String((e&&e.message)||'fel')+(e&&e.filename?' ('+String(e.filename).split('/').pop().split('?')[0]+':'+e.lineno+')':''))});
  addEventListener('unhandledrejection',e=>{const r=e&&e.reason;B.errors.push('Promise: '+String((r&&r.message)||r||'okänt'))});
  function set(k,v){const old=LS.getItem(k);LS._set(k,v);try{window.dispatchEvent(new StorageEvent('storage',{key:k,oldValue:old,newValue:v==null?null:String(v),url:location.href}))}catch(e){}
    if((k==='matchklocka_demo_state_v1')&&v){let d;try{d=JSON.parse(v)}catch(e){d=null}if(d)BCS.forEach(b=>{if(b.name==='matchklocka'&&!b._c)b._emit(JSON.parse(JSON.stringify(d)))})}}
  window.__KTSB={ok:true,id:ID,B,LS,SS,set,get:k=>LS.getItem(k),dump:()=>LS._dump()};
  /* Diskret märkning i sandlådan själv (syns bara om någon öppnar adressen direkt) */
  if(!H)addEventListener('DOMContentLoaded',()=>{const d=document.createElement('div');d.textContent='Kedjetest – sandlåda (ingen riktig data)';d.style.cssText='position:fixed;left:0;right:0;top:0;z-index:2147483647;background:#FFB000;color:#000;font:700 13px system-ui;text-align:center;padding:3px';document.body.appendChild(d)});
  return}
/* ====================================================================== AGENT ====================================================================== */
if(window.KEDJETEST)return;
const PAGE=(window.LANSYNC&&LANSYNC.page)||(location.pathname.split('/').pop()||'index').replace(/\.html$/,''),Q=new URLSearchParams(location.search);
const LAG=(Q.get('lag')||(/-(hemma|borta)$/.exec(PAGE)||[])[1]||'').toLowerCase();
const NDIQ=Q.has('ndi')||Q.has('bg');
const KIND=(()=>{const p=PAGE;if(p==='kontroll'||(window.LANSYNC&&LANSYNC.role==='klocka'))return'klocka';if(/^speaker/.test(p))return'speaker';if(/^bas/.test(p))return'bas';if(/^jumbotron/.test(p))return'jumbotron';
  return({skott:'skott',zon:'zon',paisen:'paisen',ovr:'ovr',domare:'domare',omkladningsrum:'omkl',tv:'tv','ndi-scorebug':'scorebug','ndi-mal':'ndimal','ndi-utvisning':'ndiutv',server:'server',index:'meny'})[p]||'annan'})();
const NAMN={klocka:'Klocka',speaker:'Speaker',bas:'Utvisning (bås)',jumbotron:'Jumbotron',skott:'Skott och tekning',zon:'Zon och innehav',paisen:'På isen',ovr:'OVR Rapport',domare:'Domarskärm',omkl:'Omklädningsrum',tv:'TV-grafik',scorebug:'NDI scorebug',ndimal:'NDI målgrafik',ndiutv:'NDI utvisningsgrafik',server:'Serverskärm',meny:'Meny',annan:PAGE};
const modName=()=>{let n=NAMN[KIND]||PAGE;if(KIND==='bas'||KIND==='paisen')n+=LAG?' – '+LAG:'';if(KIND==='jumbotron'&&NDIQ)n+=' (NDI)';if(KIND==='bas')n='Utvisning'+(LAG?' ('+LAG+')':'');return n};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
let SEND=()=>false,RUN=null;
/* ---------- skylt ---------- */
let ban=null;
function banner(on){if(KIND==='server'||NDIQ||KIND==='tv'||/^ndi/.test(KIND)||KIND==='scorebug'){return}
  if(!on){if(ban){ban.remove();ban=null}return}if(ban||!document.body)return;
  ban=document.createElement('div');ban.id='ktban';ban.setAttribute('role','status');ban.textContent='Systemtest pågår – matchdata påverkas inte';
  const disp=['jumbotron','bas','domare','omkl'].includes(KIND);
  ban.style.cssText='position:fixed;z-index:2147483000;pointer-events:none;font:700 '+(disp?'clamp(11px,1vw,16px)':'13px')+'/1.2 system-ui,-apple-system,Arial,sans-serif;background:rgba(255,176,0,.92);color:#000;padding:4px 12px;border-radius:12px;box-shadow:0 1px 4px #0008;'+(disp?'right:8px;bottom:8px;':'left:50%;top:6px;transform:translateX(-50%);');
  document.body.appendChild(ban)}
/* ---------- riktig data: märkesskanning (testdata får aldrig hamna här) ---------- */
function realScan(id){const hit=[];try{const ls=window.localStorage;for(let i=0;i<ls.length;i++){const k=ls.key(i);if(!k||/^lansync_/.test(k))continue;const v=ls.getItem(k)||'';if(v.indexOf('kt-'+id)>=0||v.indexOf('"ktTest":true')>=0)hit.push(k)}}catch(e){}return hit}
/* ---------- sandlåda ---------- */
function dropFrame(){if(RUN&&RUN.f){try{RUN.f.src='about:blank'}catch(e){}try{RUN.f.remove()}catch(e){}RUN.f=null;RUN.w=null;RUN.sb=null}try{delete window.KEDJETEST_HOST}catch(e){window.KEDJETEST_HOST=undefined}}
function load(id,seed,settle){dropFrame();return new Promise(res=>{
  window.KEDJETEST_HOST={id,seed:seed||{},offset:(window.LANSYNC&&+LANSYNC.offset)||0};
  const f=document.createElement('iframe');f.setAttribute('aria-hidden','true');f.tabIndex=-1;try{f.inert=true}catch(e){}f.setAttribute('inert','');f.title='Kedjetest (sandlåda)';
  f.style.cssText='position:fixed;left:0;top:0;width:1280px;height:800px;border:0;opacity:0;pointer-events:none;z-index:-2147483647;visibility:visible';
  const u=new URL(location.href);u.searchParams.set('kt',id);u.hash='';const t0=Date.now();let done=false;
  const fin=r=>{if(done)return;done=true;clearTimeout(to);res(r)};
  const to=setTimeout(()=>fin({ok:false,fel:'Sidan laddades inte i sandlådan inom 20 s'}),20000);
  f.onload=()=>{let w=null,sb=null;try{w=f.contentWindow;sb=w.__KTSB}catch(e){}
    if(!sb)return fin({ok:false,fel:'Sandlådan startade inte (hubben lade inte in kedjetest.js – gammal hubbversion?)'});
    if(!sb.ok)return fin({ok:false,fel:sb.fel||'Sandlådan kunde inte isoleras'});
    RUN.f=f;RUN.w=w;RUN.sb=sb;setTimeout(()=>fin({ok:true,w,sb,ms:Date.now()-t0}),settle==null?700:settle)};
  RUN.f=f;f.src=u.pathname+u.search;(document.body||document.documentElement).appendChild(f)})}
/* ---------- hjälp för kontroller ---------- */
const C=()=>{const L=[];const add=(k,status,text,extra)=>{L.push(Object.assign({k,status,text:String(text==null?'':text)},extra||{}));return status==='ok'};add.list=L;return add};
const T=(w,sel)=>{try{const e=w.document.querySelector(sel);return e?(e.innerText!=null?e.innerText:e.textContent||'').trim():null}catch(e){return null}};
const TB=w=>{try{return(w.document.body.innerText||'').replace(/\s+/g,' ')}catch(e){return''}};
const VIS=(w,sel)=>{try{const e=w.document.querySelector(sel);if(!e)return false;const r=e.getBoundingClientRect(),cs=w.getComputedStyle(e);return r.width>0&&r.height>0&&cs.visibility!=='hidden'&&cs.display!=='none'&&+cs.opacity>0.05}catch(e){return false}};
const SE=(w,code)=>{try{return w.eval(code)}catch(e){return undefined}};
const J=s=>{try{return typeof s==='string'?JSON.parse(s):s}catch(e){return null}};
/* clock.js deklarerar MK med const (inte window.MK) – hämtas via sidans eval */
const GMK=w=>{try{return w.MK||w.eval('typeof MK!=="undefined"?MK:undefined')}catch(e){return undefined}};
const MKS=w=>{const M=GMK(w);return M&&M.state||null};
function errs(add,sb,prefix){const E=(sb&&sb.B&&sb.B.errors)||[];if(E.length)add((prefix||'Sidan')+' – skriptfel','fel',E.length+' fel i sidan: '+E.slice(0,3).join(' | '));else add((prefix||'Sidan')+' – skriptfel','ok','Inga skriptfel')}
async function until(fn,ms,step){const t0=Date.now();for(;;){let v;try{v=fn()}catch(e){v=false}if(v)return v;if(Date.now()-t0>ms)return false;await wait(step||100)}}
/* ======================= KLOCKA: kör riktiga klockfunktioner i sandlådan och spela in lägena ======================= */
async function klocka(m){const add=C(),steps=[],t00=Date.now();
  const r=await load(m.id,{matchklocka_tv_v1:JSON.stringify({on:true,url:'ws://kedjetest.invalid:8787',cfg:{outputs:[],events:{},feed:{on:true,type:'udp',host:'kedjetest.invalid',port:7790,hz:10}}})},900);
  if(!r.ok){add('Sandlåda','fel',r.fel);return{checks:add.list,steps}}
  const w=r.w,sb=r.sb,MK=GMK(w);add('Sandlåda','ok','Klocka laddad isolerat på '+r.ms+' ms',{ms:r.ms});
  if(!MK||!MK.state){add('Klocklogik','fel','MK (clock.js) saknas i Klocka-sidan');return{checks:add.list,steps}}
  const cap=(n,namn,ck)=>{const raw=sb.get('matchklocka_demo_state_v1');const s=J(raw);const L=[];const a=(k,st,t)=>L.push({k,status:st,text:t});try{ck&&ck(s,a)}catch(e){a('Kontroll','fel','Undantag: '+e.message)}
    steps.push({n,namn,state:raw,at:Date.now(),checks:L});return s};
  const has=(s,typ)=>(s&&s.ev||[]).some(e=>e.typ===typ&&!e.del);
  try{
    /* 0. testmatch */
    const s0=MK.defaults();s0.home='KT Hemma';s0.away='KT Borta';s0.short=['KTH','KTB'];s0.mid='kt-'+m.id;s0.ktTest=true;s0.gid='';s0.preset=MK.state.preset||'';
    MK.state=s0;MK.save();await wait(250);
    cap('grund','Testmatch laddad',(s,a)=>{a('Läge sparat',s&&s.home==='KT Hemma'?'ok':'fel',s?'P1 '+MK.fmtShown(s)+' · '+s.home+' – '+s.away:'Inget läge skrevs');
      const tx=TB(w);a('Klocka visar läget',tx.indexOf(MK.fmtShown(s))>=0?'ok':'varning',tx.indexOf(MK.fmtShown(s))>=0?'Klockan visar '+MK.fmtShown(s):'Hittade inte '+MK.fmtShown(s)+' på Klocka-sidan')});
    /* 1. start */
    MK.start();await wait(1300);
    cap('start','Klocka start',(s,a)=>{a('Klockan går',s.clock.running?'ok':'fel',s.clock.running?'Startad, '+MK.fmtShown(s)+' kvar':'Startade inte');const el=MK.elapsed(s);a('Tiden räknar',el>900?'ok':'fel','Räknat '+(el/1000).toFixed(1).replace('.',',')+' s')});
    /* 2. stopp */
    MK.stop();await wait(250);
    cap('stopp','Klocka stopp',(s,a)=>{a('Klockan står',!s.clock.running?'ok':'fel',!s.clock.running?'Stoppad på '+MK.fmtShown(s):'Stoppade inte');a('Avblåsning sparad',s.lastStop?'ok':'varning',s.lastStop?'lastStop sparad (Speaker föreslår tiden)':'lastStop saknas')});
    /* 3. mål */
    MK.goal(0,1);await wait(250);
    cap('mal','Mål hemma',(s,a)=>{a('Ställning',s.goals[0]===1&&s.goals[1]===0?'ok':'fel','Ställning '+s.goals.join('–'));a('Målhändelse',has(s,'Mål')?'ok':'fel',has(s,'Mål')?'Mål i händelselistan ('+((s.ev||[]).find(e=>e.typ==='Mål')||{}).el+')':'Ingen målhändelse skapades')});
    /* 4. utvisning */
    MK.addPen(1,PENNR,'2');await wait(250);
    cap('utv','Utvisning borta #'+PENNR+' (2 min)',(s,a)=>{const p=(s.pens[1]||[])[0];a('Utvisning',p&&String(p.nr)===PENNR?'ok':'fel',p?'#'+p.nr+' '+p.min+' min, '+MK.penTxt(s,p,1):'Ingen utvisning lades till');a('Utvisningshändelse',has(s,'Utvisning')?'ok':'fel',has(s,'Utvisning')?'Utvisning i händelselistan':'Ingen utvisningshändelse');
      const st=MK.strength(s);a('Numerär',st&&st.txt?'ok':'varning',st&&st.txt?st.txt:'Ingen numerär beräknad')});
    /* 5. utvisningstid räknar */
    MK.start();await wait(1600);MK.stop();await wait(250);
    cap('utvtid','Utvisningstiden räknar',(s,a)=>{const p=(s.pens[1]||[])[0],l=p?MK.penLeft(s,p,1):0;a('Utvisningstid',p&&l<120000&&l>100000?'ok':'fel',p?'#'+PENNR+' har '+MK.penTxt(s,p,1)+' kvar':'Utvisningen försvann')});
    /* 6. skott (klockans SOG) */
    MK.shot(0,1);await wait(250);
    cap('skott','Skott på mål (Klocka)',(s,a)=>{a('Skott',s.shots[0]===1?'ok':'fel','Skott '+s.shots.join('–'))});
    /* 7. periodslut: riktig sluthantering (autoTick i Klocka-sidan) */
    const tv0=sb.B.sound;MK.setTime(1200);MK.start();
    const okEnd=await until(()=>{const s=J(sb.get('matchklocka_demo_state_v1'));return s&&s.period==='PAUS'},5000,100);await wait(300);
    cap('slut','Periodslut (P1 → paus)',(s,a)=>{a('Periodbyte',okEnd?'ok':'fel',okEnd?'Klockan nådde 0:00 och gick till paus, nästa '+(s.next||'?'):'Klockan gick inte till paus vid 0:00 (period '+s.period+')');
      /* Klocka tutar inte själv vid periodslut (domaren blåser); testa buzzern direkt, ljudet är avstängt i sandlådan */
      let bz='';try{w.eval("typeof BZ!=='undefined'&&BZ.buzz(60)")}catch(e){bz=e.message}const snd=sb.B.sound>tv0;
      a('Buzzer',snd?'ok':(s.mute?'varning':'fel'),snd?'Buzzern startade (inget ljud ut i testet)':s.mute?'Ljudet är avstängt i Klocka (MUTE) – buzzern hörs inte':'Buzzern startade inte'+(bz?': '+bz:''));
      a('Pausklocka',s.clock.running?'ok':'varning',s.clock.running?'Pausnedräkning går ('+MK.fmtShown(s)+')':'Pausklockan går inte')});
    /* 8. Tvinga period 2 */
    MK.setPeriod('P2');await wait(300);MK.start();await wait(900);MK.stop();await wait(250);
    cap('p2','Period 2 startad',(s,a)=>{a('Period',s.period==='P2'&&!s.clock.running&&MK.remain(s)<MK.periodLen('P2')?'ok':'fel','Period '+s.period+' · '+MK.fmtShown(s)+' (startad och stoppad)');a('Skott per period',s.shots[0]===0&&MK.shotTot(s,0)===1?'ok':'varning','Skott P2 '+s.shots.join('–')+', totalt '+MK.shotTot(s,0)+'–'+MK.shotTot(s,1))});
    await wait(400);
  }catch(e){add('Klocklogik','fel','Undantag i Klocka: '+e.message)}
  errs(add,sb,'Klocka');
  const tvn=sb.B.tv.filter(x=>x&&x.type==='event').map(x=>x.name);
  return{checks:add.list,steps,tv:sb.B.tv.filter(x=>x&&x.type==='event').slice(0,60),tvState:sb.B.tvState,tvStates:sb.B.tvStates,tvUrls:sb.B.tvUrls.slice(0,4),tvNames:tvn,blocked:sb.B.blocked.slice(0,10),ms:Date.now()-t00}}
/* ======================= PRODUCENTER: Skott och tekning, Zon och innehav, På isen ======================= */
async function produce(m){const add=C(),kind=m.kind,t00=Date.now();const out={};
  const seed=Object.assign({},m.items||{});const r=await load(m.id,seed,900);
  if(!r.ok){add('Sandlåda','fel',r.fel);return{checks:add.list,items:out}}
  const w=r.w,sb=r.sb;add('Sandlåda','ok',modName()+' laddad isolerat på '+r.ms+' ms',{ms:r.ms});
  try{
  if(kind==='skott'){
    if(typeof w.shotCommit!=='function'||typeof w.foCommit!=='function'){add('Registrering','fel','Skott-sidan saknar shotCommit/foCommit – sidan har ändrats, kedjetestet måste uppdateras');return{checks:add.list,items:out}}
    w.shotCommit(0,1,{no:TESTPL.no,name:TESTPL.name});await wait(250);
    const X1=J(sb.get('skott_v1'));const per=(X1&&X1.per)||'P1',d=X1&&X1.d&&X1.d[per];
    add('Skott registrerat',d&&d.sog[0]===1?'ok':'fel',d?'SOG '+per+' '+d.sog.join('–')+(d.sogPl&&d.sogPl.some(x=>x.name===TESTPL.name)?' · skytt '+TESTPL.no+' '+TESTPL.name:''):'skott_v1 skrevs inte');
    add('SOG visas',T(w,'#s0')==='1'?'ok':'fel','Skott-sidan visar '+T(w,'#s0'));
    const sl=w.document.getElementById('shotList');if(sl)add('Skottlista',TB(w).indexOf(TESTPL.name)>=0?'ok':'varning',TB(w).indexOf(TESTPL.name)>=0?'Skytten '+TESTPL.name+' står i skottlistan':'Skytten syns inte i skottlistan');
    w.foCommit(1,{no:TESTFO.no,name:TESTFO.name});await wait(300);
    const X2=J(sb.get('skott_v1')),d2=X2&&X2.d&&X2.d[per];
    add('Tekning registrerad',d2&&d2.fo[1]===1?'ok':'fel',d2?'Tekningar '+d2.fo.join('–')+' (vinnare '+TESTFO.name+')':'Ingen tekning sparades');
    add('Kvittens (grön knapp)',(()=>{const b=w.document.getElementById('f1');return b&&b.classList.contains('got')})()?'ok':'varning',(()=>{const b=w.document.getElementById('f1');return b&&b.classList.contains('got')})()?'Tekningsknappen blev grön':'Tekningsknappen blev inte grön');
    out.skott_v1=sb.get('skott_v1')}
  else if(kind==='zon'){
    const z=w.document.querySelector('rect.zone[data-z="bd"],[data-z="bd"]'),p0=w.document.getElementById('p0');
    if(!z||!p0){add('Zon/innehav','fel','Hittar inte zonen eller innehavsknappen i Zon-sidan – sidan har ändrats');return{checks:add.list,items:out}}
    const ev=el=>{['pointerdown','pointerup','click'].forEach(t=>{try{el.dispatchEvent(new w.MouseEvent(t,{bubbles:true,cancelable:true,view:w}))}catch(e){}})};
    ev(z);await wait(120);ev(p0);await wait(1600);
    if(m.stop)sb.set('matchklocka_demo_state_v1',m.stop);await wait(600);
    const Z=J(sb.get('zon_v1')),X=J(sb.get('skott_v1'));const acc=Z&&Z.acc&&(Z.acc.P1||Z.acc[Object.keys(Z.acc)[0]]);const bd=acc&&acc.bd;
    add('Zontid',bd&&bd[0]>0?'ok':'fel',bd?'Bortazon med hemmapuck '+(bd[0]/1000).toFixed(1).replace('.',',')+' s':'Ingen zontid räknades');
    const pos=X&&X.d&&X.d.P1&&X.d.P1.pos;add('Puckinnehav',pos&&pos[0]>0?'ok':'fel',pos?'Hemma '+(pos[0]/1000).toFixed(1).replace('.',',')+' s':'Inget innehav räknades');
    out.zon_v1=sb.get('zon_v1');out.skott_v1=sb.get('skott_v1')}
  else if(kind==='paisen'){
    const t=LAG==='borta'?1:0;if(typeof w.tog!=='function'){add('På isen','fel','På isen-sidan saknar tog() – sidan har ändrats');return{checks:add.list,items:out}}
    w.tog(t,TESTPL.no);await wait(200);
    const P1=J(sb.get('paisen_v1'));add('Spelare på isen',P1&&P1.on&&(P1.on[t]||[]).map(String).includes(TESTPL.no)?'ok':'fel',P1?'På isen: '+((P1.on[t]||[]).join(', ')||'ingen'):'paisen_v1 skrevs inte');
    if(m.goal)sb.set('matchklocka_demo_state_v1',m.goal);
    const ok=await until(()=>{const P=J(sb.get('paisen_v1'));return P&&(P.log||[]).some(e=>e.ev&&e.type==='Mål')},4000,150);
    const P2=J(sb.get('paisen_v1')),L=P2&&(P2.log||[]).find(e=>e.ev&&e.type==='Mål');
    add('Mål från Klocka loggat',ok?'ok':'fel',ok?'Målet kopplades till På isen-loggen ('+(L.per||'')+' '+(L.sp||L.kt||'')+')':'På isen fick inte målet från klockan');
    out.paisen_v1=sb.get('paisen_v1')}
  }catch(e){add('Producent','fel','Undantag: '+e.message)}
  errs(add,sb,modName());
  return{checks:add.list,items:out,ms:Date.now()-t00}}
/* ======================= MOTTAGARE: varje sida får samma steg och visar/räknar ======================= */
const LOCKPAGES=['skott','zon','paisen','ovr'];
function checkStep(n,w,sb,add,ctx){const s=J(sb.get('matchklocka_demo_state_v1'));const MK=GMK(w),M=MK&&MK.state;
  /* Klockläget når sidan (storage/BroadcastChannel som i drift) */
  if(MK&&M&&s){add('Klockläge mottaget',M.v===s.v?'ok':'fel',M.v===s.v?'Sidan har stegets läge ('+s.period+' '+s.goals.join('–')+')':'Sidan har inte fått det nya läget')}
  const fmt=()=>{try{return MK.fmtShown(s)}catch(e){return''}};
  const k=KIND;
  if(n==='grund'){
    if(['jumbotron','scorebug','tv'].includes(k)){const g=[T(w,'#g0'),T(w,'#g1')];add('Ställning',g[0]==='0'&&g[1]==='0'?'ok':'fel','Visar '+g.join('–'))}
    if(['jumbotron','omkl','scorebug','tv'].includes(k)){const c=T(w,'#c');add('Matchklocka',c===fmt()?'ok':'fel','Visar '+c+' (läget '+fmt()+')')}
    if(k==='jumbotron'){add('Lagnamn',String(T(w,'#h')).toUpperCase()==='KT HEMMA'?'ok':'fel','Visar '+T(w,'#h')+' – '+T(w,'#a'))}
    if(['skott','paisen','ovr','zon'].includes(k)){const hc=T(w,'#hCk')||T(w,'#clk');if(hc!=null)add('Klocka i sidhuvudet',hc&&hc.indexOf(fmt())>=0?'ok':'varning','Visar '+(hc||'(tomt)'))}
  }
  if(n==='start'){return(async()=>{const sel=['jumbotron','omkl','scorebug','tv'].includes(k)?'#c':(['skott','paisen','ovr'].includes(k)?'#hCk':(k==='bas'?'#clk':null));
    if(!sel)return;const a=T(w,sel);await wait(1150);const b=T(w,sel);add('Klockan räknar',a&&b&&a!==b?'ok':'fel',a&&b?a+' → '+b:'Hittar ingen klocka')})()}
  if(n==='stopp'){if(['jumbotron','omkl','scorebug','tv'].includes(k)){const c=T(w,'#c');add('Stoppad tid',c===fmt()?'ok':'fel','Visar '+c+' (läget '+fmt()+')')}}
  if(n==='mal'){
    if(['jumbotron','scorebug','tv'].includes(k)){const g=[T(w,'#g0'),T(w,'#g1')];add('Ställning',g[0]==='1'&&g[1]==='0'?'ok':'fel','Visar '+g.join('–'))}
    if(k==='omkl'){add('Ställning',TB(w).indexOf('1')>=0?'ok':'varning','Omklädningsrummet: '+TB(w).slice(0,60))}
    if(k==='ndimal')return until(()=>VIS(w,'#box')&&/MÅL/.test(T(w,'#mal')||''),2500).then(v=>add('Målgrafik',v?'ok':'fel',v?'Visas: '+T(w,'#mal')+' '+(T(w,'#sc')||'').replace(/\s+/g,' '):'Målgrafiken visades inte'));
    if(k==='speaker')return until(()=>/från klockan/i.test(T(w,'#mknote')||'')||((w.document.querySelectorAll('#mkpend .pr')||[]).length>0),3000).then(v=>add('Händelselogg (mål)',v?'ok':'fel',v?'Målet från Klocka väntar på målskytt: '+((T(w,'#mknote')||'').slice(0,90)):'Speaker visade inte målet från Klocka'));
    if(k==='ovr'){const G=SE(w,'typeof goals==="function"?goals():null');add('Mål i rapporten',Array.isArray(G)&&G.length===1?'ok':'fel',Array.isArray(G)?G.length+' mål i OVR':'OVR räknade inte mål')}
    if(k==='paisen')return until(()=>{const P=J(sb.get('paisen_v1'));return P&&(P.log||[]).some(e=>e.ev&&e.type==='Mål')},3000).then(v=>add('Mål i På isen-loggen',v?'ok':'fel',v?'Målet finns i loggen':'Målet kom inte in i På isen'));
    if(k==='domare')add('Domarskärm (mål)',/1\s*[–-]\s*0|MÅL|Mål/.test(TB(w))?'ok':'varning','Visar: '+TB(w).slice(0,80));
  }
  if(n==='utvtid'){
    const pen=(s.pens[1]||[])[0],tx=pen?MK&&MK.penTxt?MK.penTxt(s,pen,1):'':'';
    if(k==='jumbotron'){const u=T(w,'#u1')||'';add('Utvisning på jumbotron',u.indexOf(PENNR)>=0&&/\d:\d\d/.test(u)?'ok':'fel','Bortalaget: '+(u.replace(/\s+/g,' ')||'(tomt)'))}
    if(k==='bas'){const tb=TB(w),mine=LAG==='borta';add('Utvisningstid i båset',mine?(tb.indexOf(PENNR)>=0&&/\d:\d\d/.test(tb)?'ok':'fel'):(tb.indexOf('#'+PENNR)<0?'ok':'varning'),mine?'Visar: '+tb.slice(0,80):'Hemmabåset visar inte bortalagets utvisning (rätt)')}
    if(k==='scorebug'||k==='tv'){const tb=TB(w);add('Utvisning',tb.indexOf(PENNR)>=0||/\d:\d\d/.test(tb)?'ok':'varning','Visar: '+tb.slice(0,80))}
    if(k==='domare'){const tb=TB(w);add('Utvisning på domarskärmen',tb.indexOf(PENNR)>=0?'ok':'fel','Visar: '+tb.slice(0,80))}
    if(k==='ndiutv')return until(()=>VIS(w,'#box')&&(T(w,'#b')||'').indexOf(PENNR)>=0,2500).then(v=>add('Utvisningsgrafik',v?'ok':'fel',v?'Visas: '+(T(w,'#k')||'')+' '+(T(w,'#b')||'').replace(/\s+/g,' ')+' '+(T(w,'#m')||''):'Utvisningsgrafiken visades inte'));
    if(k==='speaker')return until(()=>(w.document.querySelectorAll('#mkpend .pr')||[]).length>=2||/2 händelser/.test(T(w,'#mknote')||''),3000).then(v=>add('Händelselogg (utvisning)',v?'ok':'fel',v?'Mål + utvisning från Klocka väntar: '+((T(w,'#mknote')||'').slice(0,90)):'Speaker visade inte utvisningen'));
    if(k==='ovr'){const P=SE(w,'typeof pens==="function"?pens():null');const n2=P&&Array.isArray(P.l)?P.l.filter(x=>x.t===1).length:-1;add('Utvisning i rapporten',n2>=1?'ok':'fel',n2>=0?n2+' utvisning'+(n2===1?'':'ar')+' i OVR':'OVR räknade inte utvisningar')}
    if(['jumbotron','tv','scorebug'].includes(k)){const tb=TB(w);add('Numerär',/(5\s*mot\s*4|5\s*vs\s*4|POWERPLAY|5-4|5–4)/i.test(tb)?'ok':'varning',/POWERPLAY/i.test(tb)?'Powerplay visas':'Ingen numerär text hittad')}
  }
  if(n==='stat'){
    if(k==='jumbotron'){add('Skott (Klocka)',T(w,'#s0')==='1'?'ok':'fel','Skott hemma '+T(w,'#s0'))}
    if(k==='ovr'){const E=SE(w,'typeof plEv==="function"?plEv("sog"):null');const row=E&&E[0]&&E[0][TESTPL.no];add('Skott per spelare',row?'ok':'fel',row?TESTPL.no+' '+(row.name||'')+': '+Object.values(row.per||{}).reduce((a,b)=>a+b,0)+' skott':'OVR räknade inte skottet');
      const F=SE(w,'typeof plEv==="function"?plEv("fo"):null');const fr=F&&F[1]&&F[1][TESTFO.no];add('Tekningar',fr?'ok':'fel',fr?'Tekning vunnen av '+TESTFO.no+' '+(fr.name||''):'OVR räknade inte tekningen');
      const z=T(w,'#zonRep');add('Zon och innehav',z&&z.length>10?'ok':'varning',z?'Zonrapport: '+z.replace(/\s+/g,' ').slice(0,80):'Ingen zonrapport');
      add('Spelarnamn i rapporten',TB(w).indexOf(TESTPL.name)>=0?'ok':'varning',TB(w).indexOf(TESTPL.name)>=0?TESTPL.name+' syns':'Testspelaren syns inte i texten')}
  }
  if(n==='slut'){
    if(LOCKPAGES.includes(k)){if(!w.MKPERIOD)add('Periodslut-lås','varning','Periodslut-låset finns inte i den här versionen av sidan');
      else return until(()=>w.MKPERIOD.locked,2500).then(v=>{const t=T(w,'#mkplock-t')||'';add('Periodslut-lås',v&&/Slut period 1/i.test(t)?'ok':'fel',v?'Låst: "'+t+'"':'Sidan låstes inte vid periodslut');
        const pc=T(w,'#pbstrip');if(pc!=null)add('Pausklocka',pc?'ok':'varning','Paus: '+(pc||'(tom)').replace(/\s+/g,' ').slice(0,60))})}
    if(['jumbotron','omkl','tv','scorebug'].includes(k)){const p=(T(w,'#p')||TB(w)).toUpperCase();add('Paus visas',/PAUS/.test(p)?'ok':'varning','Visar '+p.slice(0,50))}
  }
  if(n==='p2'){
    if(LOCKPAGES.includes(k)&&w.MKPERIOD)return until(()=>!w.MKPERIOD.locked,2500).then(v=>add('Upplåst i P2',v?'ok':'fel',v?'Knapparna är upplåsta igen':'Sidan är fortfarande låst i P2'));
    if(['jumbotron','scorebug','tv'].includes(k)){const p=T(w,'#p')||'';add('Period',/P2|2/.test(p)?'ok':'fel','Visar '+p)}
  }}
async function verify(m){const add=C(),steps=[],t00=Date.now();
  const first=m.steps[0];const r=await load(m.id,first.items,900);
  if(!r.ok){add('Sandlåda','fel',r.fel);return{checks:add.list,steps}}
  const w=r.w,sb=r.sb;add('Sandlåda','ok',modName()+' laddad isolerat på '+r.ms+' ms',{ms:r.ms});
  for(let i=0;i<m.steps.length;i++){if(!RUN||RUN.id!==m.id||RUN.abort)break;const st=m.steps[i],t0=Date.now();
    if(i>0){for(const key in st.items)sb.set(key,st.items[key])}
    await wait(i===0?100:650);const a=C();
    try{await checkStep(st.n,w,sb,a,m)}catch(e){a('Kontroll','fel','Undantag: '+e.message)}
    steps.push({n:st.n,namn:st.namn,checks:a.list,ms:Date.now()-t0})}
  errs(add,sb,modName());if(sb.B.blocked.length)add('Blockerade nätanrop','ok',sb.B.blocked.length+' anrop stoppades i sandlådan (t.ex. '+sb.B.blocked[0]+')');
  return{checks:add.list,steps,ms:Date.now()-t00}}
/* ======================= meddelanden från hubben ======================= */
function info(){let mm=null;try{mm=window.LANSYNC&&LANSYNC.myMatch?LANSYNC.myMatch():null}catch(e){}return{page:PAGE,kind:KIND,namn:modName(),lag:LAG,ndi:NDIQ,url:location.pathname+location.search,match:mm,ver:'kt1'}}
async function msg(m){const t0=Date.now(),reply=o=>SEND(Object.assign({t:'kt-res',id:m.id,ph:m.t.slice(3),ms:Date.now()-t0},o));
  if(m.t==='kt-begin'){RUN={id:m.id,abort:false,scan0:realScan(m.id)};banner(true);
    if(m.load===false||KIND==='server'||KIND==='meny')return reply({info:info(),ready:false});
    const r=await load(m.id,{},700);let rep;if(!r.ok)rep={info:info(),ready:false,fel:r.fel};else rep={info:info(),ready:true,loadMs:r.ms,mk:!!GMK(r.w),lock:!!r.w.MKPERIOD,errors:r.sb.B.errors.slice(0,4)};
    dropFrame();return reply(rep)}
  if(!RUN||RUN.id!==m.id)return reply({fel:'Inget kedjetest igång på enheten'});
  if(m.t==='kt-klocka'){if(KIND!=='klocka')return reply({fel:'Inte Klocka'});const r=await klocka(m);dropFrame();return reply(r)}
  if(m.t==='kt-produce'){const r=await produce(m);dropFrame();return reply(r)}
  if(m.t==='kt-verify'){const r=await verify(m);dropFrame();return reply(r)}
  if(m.t==='kt-end'){RUN.abort=true;dropFrame();banner(false);const hit=realScan(m.id);const id=RUN.id;RUN=null;return SEND({t:'kt-res',id,ph:'end',ms:Date.now()-t0,clean:!hit.length,hit})}}
window.KEDJETEST={msg:(m,send)=>{if(send)SEND=send;msg(m).catch(e=>{try{SEND({t:'kt-res',id:m.id,ph:String(m.t).slice(3),fel:'Undantag: '+e.message})}catch(_){}})},info,kind:KIND};
})();
