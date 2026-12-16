/* Puckinnehav – logik utan DOM. Används av zon.html (skrivare: knappar, tidtagning, ångra).
   Lagras i skott_v1 (samma nyckel som tidigare) så OVR och zon-core fortsätter läsa cur / d[p].pos utan migrering.
   Skott och tekning skriver bara cur när en tekning vinns (vinnaren får pucken) och vid recall av tekning. */
(function(G){
const XK='skott_v1',PER=['P1','P2','P3','OT'];
let nowFn=()=>Date.now();
const now=()=>nowFn();
const setNow=f=>{nowFn=f||(()=>Date.now())};
const empty=()=>({sog:[0,0],pos:[0,0],fo:[0,0],foPl:[],sogPl:[]});
function load(){let X;try{X=JSON.parse((typeof localStorage!=='undefined'&&localStorage.getItem(XK))||'null')}catch(e){X=null}
 X=Object.assign({per:'P1',d:{},cur:null,since:0,paused:false,undo:[],possUndo:[],rid:null,seg:null,on:false,clkK:null,foW:false,foT:0},X||{});
 PER.forEach(p=>{X.d[p]=X.d[p]||empty();const r=X.d[p];r.sog=r.sog||[0,0];r.pos=r.pos||[0,0];r.fo=r.fo||[0,0];r.foPl=r.foPl||[];r.sogPl=r.sogPl||[]});
 if(!X.possUndo)X.possUndo=[];return X}
function save(X){try{if(typeof localStorage!=='undefined')localStorage.setItem(XK,JSON.stringify(X))}catch(e){}}
const live=S=>!!(S&&S.clock&&now()-(S.v||0)<6*3600e3);
const mkPer=S=>live(S)&&/^(P[1-9]|OT\d*)$/.test(S.period)?S.period:null;
const ticking=(S,X)=>live(S)?!!S.clock.running&&/^(P[1-9]|OT\d*)$/.test(S.period)&&!(S.pre&&S.pre.endsAt>now()):!X.paused;
function bank(X,S){const n=now();if(X.cur!=null&&X.on&&X.d[X.per])X.d[X.per].pos[X.cur]+=n-X.since;X.since=n;X.on=ticking(S,X)}
function checkRecall(X,S){if(!live(S))return false;if(X.rid==null){X.rid=(S.recallEv&&S.recallEv.id)||'';save(X)}if(!(S.recallEv&&S.recallEv.id)||S.recallEv.id===X.rid)return false;
 X.rid=S.recallEv.id;if(X.seg){const p=X.seg.per;if(X.d[p]){if(X.seg.fo)X.d[p].fo=X.seg.fo.slice();if(X.seg.pos)X.d[p].pos=X.seg.pos.slice();if(X.seg.foPl)X.d[p].foPl=X.seg.foPl.map(x=>({t:x.t,no:x.no,name:x.name||''}))}}
 X.cur=null;X.foW=false;X.foT=0;X.seg=null;X.clkK=null;X.on=false;X.since=now();save(X);return true}
function startKey(S,X){return live(S)&&ticking(S,X)&&S.clock&&S.clock.startedAt?(mkPer(S)||X.per)+':'+S.clock.startedAt:null}
function snapSeg(X){X.seg={per:X.per,fo:X.d[X.per].fo.slice(),pos:X.d[X.per].pos.slice(),foPl:(X.d[X.per].foPl||[]).map(x=>({t:x.t,no:x.no,name:x.name||''}))}}
/* opts.bank: räkna tid (bara zonsidans ägare). opts.blink: sätt foW vid klockstart (standard true). */
function sync(X,S,opts){opts=opts||{};
 if(checkRecall(X,S))return{recalled:true};
 const p=mkPer(S);if(p&&p!==X.per){if(opts.bank)bank(X,S);X.per=p}
 const o=ticking(S,X),k=startKey(S,X);
 if(k&&k!==X.clkK){if(opts.bank)bank(X,S);X.clkK=k;if(live(S)){if(opts.blink!==false){X.foW=true;X.foT=now()}snapSeg(X)}return{started:true}}
 if(!k&&X.clkK)X.clkK=null;
 const out={};
 if(o!==!!X.on){if(opts.bank)bank(X,S);else{X.on=o;X.since=now()}if(live(S)&&!o&&opts.blink!==false){X.foW=false;X.foT=0}if(!o&&X.cur!=null){X.cur=null;out.stopped=true}}
 else if(opts.bank)bank(X,S);
 return out}
function snapPoss(X){X.possUndo=X.possUndo||[];X.possUndo.push(JSON.stringify({per:X.per,pos:Object.fromEntries(PER.map(p=>[p,(X.d[p].pos||[0,0]).slice()])),cur:X.cur,paused:!!X.paused}));if(X.possUndo.length>50)X.possUndo.shift()}
function poss(X,S,t){if(t!==0&&t!==1)return false;if(t===X.cur)return false;bank(X,S);snapPoss(X);X.cur=t;return true}
function undoPoss(X,S){const u=(X.possUndo||[]).pop();if(!u)return false;bank(X,S);const o=JSON.parse(u);PER.forEach(p=>{if(o.pos[p]&&X.d[p])X.d[p].pos=o.pos[p].slice()});X.cur=o.cur;if(o.paused!=null)X.paused=!!o.paused;X.since=now();X.on=ticking(S,X);return true}
function manPause(X,S,v){bank(X,S);if(v)X.cur=null;X.paused=!!v;X.on=ticking(S,X)}
function setPer(X,S,p){if(mkPer(S)||PER.indexOf(p)<0||p===X.per)return false;bank(X,S);X.per=p;return true}
function clrPos(X){PER.forEach(p=>{if(X.d[p])X.d[p].pos=[0,0]});X.cur=null;X.possUndo=[];X.since=now()}
function curMs(X,p){const v=(X.d[p]&&X.d[p].pos?X.d[p].pos:[0,0]).slice();if(p===X.per&&X.cur!=null&&X.on)v[X.cur]+=now()-X.since;return v}
const mmss=ms=>{const s=Math.floor(Math.max(0,ms)/1000);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const pct=v=>{const t=v[0]+v[1];return t?[Math.round(v[0]*100/t),100-Math.round(v[0]*100/t)]:[0,0]};
const sum=X=>PER.reduce((a,p)=>{const v=curMs(X,p);return[a[0]+v[0],a[1]+v[1]]},[0,0]);
const API={XK,PER,load,save,live,mkPer,ticking,bank,checkRecall,startKey,sync,poss,undoPoss,manPause,setPer,clrPos,curMs,mmss,pct,sum,snapSeg,setNow,now};
if(typeof module!=='undefined'&&module.exports)module.exports=API;else G.INNEHAV=API;
})(typeof window!=='undefined'?window:globalThis);
