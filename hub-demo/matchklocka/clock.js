// Matchklocka – delad logik + sync-lager
// SYNC-LAGER: byt/utöka transports för nätverkssynk (WebSocket/Firebase) senare.
const MK={KEY:'matchklocka_state_v1',transports:[],listeners:[]};
MK.LocalTransport={ // BroadcastChannel + localStorage (samma dator)
  init(onRemote){this.bc='BroadcastChannel'in window?new BroadcastChannel('matchklocka'):null;
    if(this.bc)this.bc.onmessage=e=>onRemote(e.data);
    addEventListener('storage',e=>{if(e.key===MK.KEY&&e.newValue)onRemote(JSON.parse(e.newValue))});},
  load(){try{return JSON.parse(localStorage.getItem(MK.KEY))}catch(e){return null}},
  publish(s){const raw=JSON.stringify(s);localStorage.setItem(MK.KEY,raw);if(this.bc){try{this.bc.postMessage(JSON.parse(raw))}catch(e){}}}
};
// Exempel på framtida transport: {init(onRemote){...ws.onmessage...}, load(){return null}, publish(s){ws.send(JSON.stringify(s))}}
MK.defaults=()=>({v:0,home:'Piteå HC',away:'Motståndare',goals:[0,0],shots:[0,0],period:'P1',
  len:{P:20,PAUS:18,PRE:60,WU:40,WUL:20,OT:5,PB:70,PBS:60,PBN:0,WUN:0,TO:30,TON:0},clock:{running:false,remain:20*60000,startedAt:0},pens:[[],[]],timeout:null,toUsed:[0,0],pbUsed:null,pbEnabled:true,locked:false,live:0,pid:1,ev:[]});
MK.init=function(transports){MK.transports=transports||[MK.LocalTransport];let s=null;
  for(const t of MK.transports){t.init(r=>{if(!MK.state||r.v>=MK.state.v){if(r.clock&&r.clock.running)r.penUndo=[[],[]];MK.state=r;MK.emit()}});s=s||t.load()}
  MK.state=Object.assign(MK.defaults(),s||{});if(!MK.state.len.v18){if(MK.state.len.PAUS===15)MK.state.len.PAUS=18;MK.state.len.v18=1};if(MK.state.len.TO==null)MK.state.len.TO=30;if(MK.state.len.TON==null)MK.state.len.TON=0;if(!Array.isArray(MK.state.toUsed))MK.state.toUsed=[0,0];if(MK.state.pbUsed===undefined)MK.state.pbUsed=null;if(MK.state.live==null){const s=MK.state;MK.state.live=!!(s.lastStop||s.clock.running||(s.ev&&s.ev.length)||(s.goals&&(s.goals[0]||s.goals[1]))||(s.period&&s.period!=='P1')||s.pbUsed||(s.toUsed&&(s.toUsed[0]||s.toUsed[1])));}MK.state.pens.forEach(a=>a.forEach(p=>{p.kind=p.kind||(p.min===10?'mis':p.min===5?'maj':'min')}));return MK.state};
MK.on=f=>MK.listeners.push(f);MK.emit=()=>MK.listeners.forEach(f=>f(MK.state));
MK.shotSync=s=>{const P=/^(P[1-9]|OT\d*)$/;if(!P.test(s.period))return;const o=s.shotPer||'P1';if(o===s.period)return;s.shotsBy=s.shotsBy||{};s.shotsBy[o]=s.shots.slice();s.shots=(s.shotsBy[s.period]||[0,0]).slice();s.shotPer=s.period};
MK.shotTot=(s,t)=>{const b=s.shotsBy||{},o=s.shotPer||'P1';let n=s.shots[t];for(const k in b)if(k!==o)n+=b[k][t];return n};
/* SOG på tavlan (Inställningar → SOG, Klocka 1.8.21). s.sogMode: 'match' (standard, matchens totala skott) eller 'per' (nollas vid periodbyte,
   först när pausen är slut – s.shots byter period först när nästa period börjar, se MK.shotSync). Vid SLUT i läget 'per' frågar Klocka om matchens
   totala skott ska visas (s.sogTot, s.sogAsked; nollas när perioden inte längre är SLUT). s.sogBoard={mode,v:[hemma,borta],tot} är det tavlan
   (Westerstrand-bryggan via /lan/snapshot) ska visa. Hur skott registreras ändras inte. */
MK.sogBoardOf=s=>{const per=s.sogMode==='per',tot=!per||(s.period==='SLUT'&&!!s.sogTot),sh=s.shots||[0,0];return{mode:per?'per':'match',v:tot?[MK.shotTot(s,0)|0,MK.shotTot(s,1)|0]:[sh[0]|0,sh[1]|0],tot:tot?1:0}};
MK.sogSync=s=>{if(s.period!=='SLUT'&&(s.sogTot||s.sogAsked)){s.sogTot=0;s.sogAsked=0}s.sogBoard=MK.sogBoardOf(s)};
MK.setSogMode=m=>{MK.state.sogMode=m==='per'?'per':'match';MK.save()};
MK.setSogTot=on=>{const s=MK.state;s.sogTot=on?1:0;s.sogAsked=1;MK.save()};
MK.save=function(){MK.state.v=Math.max(Date.now(),(MK.state.v||0)+1);try{MK.evSync(MK.state)}catch(e){};MK.shotSync(MK.state);try{MK.sogSync(MK.state)}catch(e){};MK.transports.forEach(t=>t.publish(MK.state));MK.emit()};
// Tidsberäkning (Date.now-baserad, ingen intervalldrift)
MK.elapsed=s=>s.clock.running?Date.now()-s.clock.startedAt:0;
MK.remain=s=>Math.max(0,s.clock.remain-MK.elapsed(s));
// ===== Utvisningsmotor enligt IIHF Official Rule Book 2026/27 (som Svenska Ishockeyförbundet tillämpar) =====
// Utvisning: {id,nr,min,kind:'min'|'maj'|'mis'|'gm',left(ms),coin(bool),after(id|null),lbl}
//  kind 'min' = mindre straff 2 min (R16) / del av dubbel 2+2 (R18), 'maj' = 5 min (R20),
//  'mis' = 10 min personligt (R22), 'gm' = matchstraff/game misconduct (R23, ingen tid – resten av matchen).
// Räknande (påverkar numerär): min/maj som inte är coin. Högst 2 räknande avtjänas samtidigt, övriga köas
//  och börjar när plats blir ledig (R26.1 Delayed Penalty); laget har alltid minst 3 utespelare (R26.1).
// Samtidiga lika straff (coin, R19.1/19.2): ersättare direkt -> ingen numerärändring, räknas inte i R26-regeln; tiden räknas.
// 10 min (R22.1/22.3): ersättare direkt, ingen numerärändring, egen tid. 'after' = startar när föregående del är avtjänad
//  (andra delen av 2+2 R18.1; 10:an i 2+10 R22.3; GM i 5+20 R20.4/R23).
MK.counts=p=>(p.kind==='min'||p.kind==='maj')&&!p.coin;
MK.penSim=(s,t,e)=>{const L=new Map(s.pens[t].map(p=>[p.id,p.left])),gone=new Set(s.pens[t].filter(p=>p.done).map(p=>p.id));let run=[],slot=[],used=0;const G=new Map();
  for(let g=0;g<50;g++){const elig=s.pens[t].filter(p=>!p.done&&!gone.has(p.id)&&(!p.after||gone.has(p.after)||!s.pens[t].some(q=>q.id===p.after)));
    slot=elig.filter(MK.counts).slice(0,2);run=slot.concat(elig.filter(p=>!MK.counts(p)&&p.kind!=='gm'));
    if(e<=0||!run.length)break;const dt=Math.min(e,...run.map(p=>L.get(p.id)));
    used+=dt;run.forEach(p=>{L.set(p.id,L.get(p.id)-dt);if(L.get(p.id)<=0){gone.add(p.id);G.set(p.id,used)}});e-=dt}
  return{L,gone,run,slot,G}};
MK.penNow=(s,t)=>MK.penSim(s,t,MK.penEl(s));
MK.activePens=(s,t)=>MK.penNow(s,t).slot; // räknande som avtjänas nu (max 2, R26.1)
MK.penRunning=(s,t,p)=>MK.penNow(s,t).run.includes(p);
MK.penEl=s=>s.period==='PAUS'||s.period==='SLUT'?0:MK.elapsed(s); // utvisningar står still i pausen, fortsätter i nästa period
MK.penLeft=(s,p,t)=>p.kind==='gm'?1:Math.max(0,MK.penNow(s,t).L.get(p.id)??0);
MK.penTxt=(s,p,t)=>p.kind==='gm'?'GM':MK.fmtP(MK.penLeft(s,p,t));
MK.fmt=ms=>{if(ms<60000&&ms>0){const t=Math.floor(ms/100);return Math.floor(t/10)+','+(t%10)}
  const sec=Math.ceil(ms/1000);return Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0')};
MK.fmtH=ms=>{const sec=Math.ceil(ms/1000);return sec>=3600?Math.floor(sec/3600)+':'+String(Math.floor(sec/60)%60).padStart(2,'0')+':'+String(sec%60).padStart(2,'0'):MK.fmtP(ms)};
MK.fmtP=ms=>{const sec=Math.ceil(ms/1000);return Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0')};
MK.pname=p=>{const o=MK.otNum(p);if(o)return'ÖT'+o;return ({P1:'1:a perioden',P2:'2:a perioden',P3:'3:e perioden',P4:'4:e perioden',P5:'5:e perioden',PAUS:'Paus',SLUT:'Slut'})[p]||p};
MK.pshort=p=>{const o=MK.otNum(p);if(o)return'ÖT'+o;return ({P1:'P1',P2:'P2',P3:'P3',P4:'P4',P5:'P5',PAUS:'PAUS',SLUT:'SLUT'})[p]||p};
// Mutationer (används av kontroll)
MK.commit=function(){const s=MK.state,e0=MK.elapsed(s),e=MK.penEl(s);if(!s.clock.running)return;
  for(const t of[0,1]){const r=MK.penSim(s,t,e);s.pens[t].forEach(p=>p.left=r.L.get(p.id));MK.stash(s,t,r,s.clock.remain);s.pens[t].forEach(p=>{if(p.coin&&r.gone.has(p.id)){p.left=0;p.done=true}});s.pens[t]=s.pens[t].filter(p=>p.done||!r.gone.has(p.id))}
  s.clock.remain=Math.max(0,s.clock.remain-e0);s.clock.startedAt=Date.now();};
MK.matchOn=s=>{s=s||MK.state;return !!s.live};
MK.start=()=>{const s=MK.state;if(s.clock.running||s.clock.remain<=0)return;s.penUndo=[[],[]];MK.snap();s.clock.running=true;s.clock.startedAt=Date.now();if(/^(P[1-9]|OT\d*)$/.test(s.period))s.live=1;MK.save()};
MK.stop=()=>{const s=MK.state;if(!s.clock.running)return;MK.commit();s.clock.running=false;s.lastStop={period:s.period,remain:s.clock.remain,len:MK.periodLen(s.period),at:Date.now()};MK.save()};
MK.toggle=()=>MK.state.clock.running?MK.stop():MK.start();
// ===== Recall Game Clock (ångra felstart, Daktronics-stil) =====
// Vid varje START (= läget vid föregående avblåsning, klockan står då still) sparas s.recall: periodens klocka, alla utvisningar (pens/pgone),
// lastStop och vilka utvisningshändelser som redan var avslutade. MK.recall() ställer tillbaka klocka + utvisningstider till det läget (klockan stoppas).
// Mål, skott, händelselista och utvisningar som lagts till EFTER starten (id >= recall.pid) lämnas orörda (nya utvisningar får full tid).
// Ogiltigt (knappen grå) när: ingen start gjorts, perioden bytts, eller klocka/utvisning redigerats manuellt (setTime/setPeriod/editPen/delPen/setCoin), eller efter en recall.
MK.cp=o=>JSON.parse(JSON.stringify(o));
MK.snap=()=>{const s=MK.state;s.recall={at:Date.now(),period:s.period,remain:s.clock.remain,pid:s.pid,pens:MK.cp(s.pens),pgone:MK.cp(s.pgone||[[],[]]),lastStop:s.lastStop?MK.cp(s.lastStop):null,ends:(s.ev||[]).filter(e=>e.end).map(e=>e.id)}};
MK.recallOk=s=>{s=s||MK.state;const r=s&&s.recall;return !!(r&&r.period===s.period&&typeof r.remain==='number')};
MK.recallShown=(s,remain)=>{const up=MK.dir(s)==='up'&&s.period!=='PAUS';return up?MK.fmtUp(MK.periodLen(s.period)-remain):MK.fmt(remain)};
// Vad en recall skulle ställa tillbaka: {per,now,to,pens:[[{nr,txt,q,kind}],[...]]}
MK.recallInfo=s=>{s=s||MK.state;if(!MK.recallOk(s))return null;const r=s.recall,tmp={period:r.period,clock:{running:false,remain:r.remain,startedAt:0},pens:r.pens,len:s.len};
  return{per:s.period,now:MK.fmtShown(s),to:MK.recallShown(s,r.remain),pens:[0,1].map(t=>r.pens[t].filter(p=>!p.done&&(p.kind==='gm'||p.left>0)).map(p=>({nr:p.nr,kind:p.kind,txt:p.kind==='gm'?'GM':MK.fmtP(p.left),q:!(MK.penRunning(tmp,t,p)||p.kind==='gm')})))}};
MK.recall=()=>{const s=MK.state;if(!MK.recallOk(s))return false;const r=s.recall,from=MK.fmtShown(s),to=MK.recallShown(s,r.remain);
  s.pgone=s.pgone||[[],[]];
  for(const t of[0,1]){const nw=s.pens[t].filter(p=>p.id>=r.pid).map(p=>{if(p.kind!=='gm')p.left=MK.fullLen(p);p.done=false;delete p.gAt;delete p.gP;return p});
    s.pens[t]=MK.cp(r.pens[t]).concat(nw);s.pgone[t]=MK.cp(r.pgone[t]||[])}
  s.clock.running=false;s.clock.remain=r.remain;s.clock.startedAt=0;
  if(r.lastStop)s.lastStop=MK.cp(r.lastStop);else delete s.lastStop;
  (s.ev||[]).forEach(e=>{if(e.typ==='Utvisning'&&e.end&&!(r.ends||[]).includes(e.id)&&e.pids&&e.pids.some(id=>s.pens[e.t].some(p=>p.id===id)))delete e.end});
  s.recallEv={id:'r'+Date.now().toString(36),ts:Date.now(),per:s.period,from,to};s.recall=null;MK.save();return true};
MK.adjust=ms=>{MK.commit();const s=MK.state,max=MK.periodLen(s.period);MK.setTime(Math.min(max,Math.max(0,s.clock.remain+ms)))};
MK.setTime=ms=>{MK.commit();const s=MK.state,old=s.clock.remain;s.recall=null;s.clock.remain=Math.max(0,ms);if(s.clock.remain>0)s.so=0;/* HOC-122 */
  if(/^(P\d|OT)$/.test(s.period)&&!MK.current(s))MK.shiftPens(old-s.clock.remain,old);MK.save()};
// Utvisningar lagras som återstående SPELTID (left, ms) och räknas ned med spelklockans förlupna tid (MK.commit/penSim),
// aldrig väggklocka. Vid redigerad matchtid flyttas de med samma delta d (förlupen speltid, + = framåt):
//  framåt: samma simulering som när klockan går (kö, 2+2-delar, slot som frigörs, kvittade -> 'done').
//  bakåt: pågående (avtjänas nu, inkl. kvittade och 'done' kvittade) får +|d|, max full längd. Är |d| större än vad en
//  pågående del hunnit avtjäna återställs inte redan avslutade/borttagna delar (de finns inte kvar) – kladdas till full längd.
MK.fullLen=p=>p.min*60000;
// Utvisningar som löper ut (naturligt eller via tidsredigering) sparas med speltiden de tog slut (gAt = kvarvarande periodtid),
// så att de återuppstår med rätt resttid om matchtiden redigeras bakåt.
MK.stash=(s,t,r,rem0)=>{s.pgone=s.pgone||[[],[]];r.G.forEach((u,id)=>{const p=s.pens[t].find(q=>q.id===id);if(!p||p.done)return;
  const at=rem0-u;if(p.coin){p.gAt=at;p.gP=s.period}else s.pgone[t].push({p:JSON.parse(JSON.stringify(p)),at,per:s.period})});
  s.pgone[t]=s.pgone[t].slice(-40)};
MK.shiftPens=(d,old)=>{const s=MK.state;if(!d)return;if(old==null)old=s.clock.remain+d;const nr=old-d;for(const t of[0,1]){
  if(d>0){const r=MK.penSim(s,t,d);MK.stash(s,t,r,old);s.pens[t].forEach(p=>{if(p.done)return;p.left=r.L.get(p.id);if(r.gone.has(p.id)&&p.coin){p.left=0;p.done=true}});
    s.pens[t]=s.pens[t].filter(p=>p.done||p.kind==='gm'||!r.gone.has(p.id))}
  else{const run=MK.penSim(s,t,0).run;s.pens[t].forEach(p=>{if(run.includes(p)){p.left=Math.min(MK.fullLen(p),Math.max(0,p.left-d))}
      else if(p.done&&p.coin){const back=p.gP===s.period&&p.gAt!=null?nr-p.gAt:-d;if(back>0){p.left=Math.min(MK.fullLen(p),back);p.done=false;delete p.gAt}}});
    s.pgone=s.pgone||[[],[]];const keep=[];s.pgone[t].forEach(g=>{if(g.per===s.period&&nr>g.at&&!s.pens[t].some(q=>q.id===g.p.id)){const p=g.p;p.left=Math.min(MK.fullLen(p),nr-g.at);s.pens[t].push(p)}else keep.push(g)});s.pgone[t]=keep}}};
MK.periodLen=p=>{const s=MK.state,l=s.len;return(p==='PAUS'?l.PAUS:MK.otNum(p)?l.OT:l.P)*60000};
// Förinställningar (min). Källor: SIF TB 2026/27 §1:6 (3x20, periodpaus 18 förbundsserie / 15 distrikt-region), §5:7 D (OT max 5 min, 3+1),
// SIF SB 2026/27 (U18/U19/U20 SM-slutspel: OT max 10 min, paus före OT max 3), IIHF R77.2 (paus 15), R84.1 (OT 5, paus 3).
// Paus före OT: domarstyrd (Daniels beslut) – öppen paus som räknar upp, avslutas med Avbryt.
MK.PRESETS={'Förbundsserie (Hockeyettan, U20, U18)':{P:20,PAUS:18,OT:5},
  
  'U16 (3×20, paus 15, OT 5)':{P:20,PAUS:15,OT:5},'U15 (3×20, paus 15, OT 5)':{P:20,PAUS:15,OT:5},'U14 (3×20, paus 15, OT 5)':{P:20,PAUS:15,OT:5},'U13 (3×15, paus 15, ingen OT)':{P:15,PAUS:15,OT:0}};
/* HOC-134: ett förval ställer även in antal perioder (alla förval: 3) och antal förlängningar (U13 'ingen OT' -> 0, övriga -> 1).
   Ligger utanför PRESETS så att MK.presetShown (jämför PRESETS-nycklarna mot s.len) fungerar som tidigare. */
MK.PRESETN={'Förbundsserie (Hockeyettan, U20, U18)':{nPeriods:3,nOT:1},'U16 (3×20, paus 15, OT 5)':{nPeriods:3,nOT:1},'U15 (3×20, paus 15, OT 5)':{nPeriods:3,nOT:1},'U14 (3×20, paus 15, OT 5)':{nPeriods:3,nOT:1},'U13 (3×15, paus 15, ingen OT)':{nPeriods:3,nOT:0}};
MK.preset=k=>{const l=MK.state.len,v=MK.PRESETS[k];if(!v)return;Object.assign(l,v);{const n=MK.PRESETN[k]||{nPeriods:3,nOT:(v.OT>0?1:0)};MK.state.nPeriods=n.nPeriods;MK.state.nOT=n.nOT}MK.state.preset=k;MK.state.presetLag='';MK.save()};
// Vilket förval som visas: valt förval om tiderna fortfarande stämmer, annars annat matchande förval, annars 'Anpassad'. Inget valt -> ''.
MK.presetShown=s=>{s=s||MK.state;if(!s.preset)return '';const ok=k=>{const v=MK.PRESETS[k];return v&&Object.keys(v).every(x=>s.len[x]===v[x])};if(ok(s.preset))return s.preset;return Object.keys(MK.PRESETS).find(ok)||'__custom';};

MK.matchInPlay=s=>{s=s||MK.state;if(!s)return false;if(s.clock&&s.clock.running)return true;if(s.period&&s.period!=='P1')return true;const full=(s.len&&s.len.P?s.len.P:20)*60000;if(s.clock&&typeof s.clock.remain==='number'&&s.clock.remain<full)return true;if((s.goals&&(s.goals[0]||s.goals[1])))return true;if((s.pens||[]).some(L=>L&&L.length))return true;if((s.ev||[]).length)return true;if(s.pre||s.pb||s.timeout)return true;return false};
MK.presetKeyFromSeries=(series,lag)=>{const t=(String(series||'')+' '+String(lag||'')).replace(/\u00a0/g,' ');const find=p=>Object.keys(MK.PRESETS).find(k=>k===p||k.startsWith(p+' ')||k.startsWith(p+' ('))||'';if(/\bU13\s*[-–]\s*U?1[4-6]\b/i.test(t)||/\bU13-16\b/i.test(t))return '';if(/\bU16\b/i.test(t))return find('U16');if(/\bU15\b/i.test(t))return find('U15');if(/\bU14\b/i.test(t))return find('U14');if(/\bU13\b/i.test(t))return find('U13');if(/\bU18\b|\bJ18\b/i.test(t))return find('Förbundsserie');if(/\bU20\b|\bJ20\b/i.test(t))return find('Förbundsserie');if(/\bhockeyettan\b/i.test(t))return find('Förbundsserie');if(String(lag||'').toUpperCase()==='A')return find('Förbundsserie');return ''};
MK.presetLabel=s=>{s=s||MK.state;if(!s)return '';const k=MK.presetShown(s);if(k==='__custom')return 'Förinställning: Anpassad (ändrade tider)';if(!k)return '';const v=MK.PRESETS[k],times=v?('3×'+v.P):'';const lag=String(s.presetLag||'').trim();let short=/^U\d+$/i.test(lag)?lag.toUpperCase():k.split(' (')[0];return 'Förinställning: '+short+(times?' ('+times+')':'')};
MK.applyPresetFromMatch=m=>{if(MK.matchInPlay())return '';const key=MK.presetKeyFromSeries(m&&m.series,m&&m.lag);if(!key||!MK.PRESETS[key])return '';const s=MK.state,full=(s.len&&s.len.P?s.len.P:20)*60000;const atStart=(!s.clock||!s.clock.running)&&(s.period==='P1'||!s.period)&&(s.clock.remain==null||s.clock.remain===full);MK.preset(key);s.presetLag=String((m&&m.lag)||'').trim();if(atStart){s.clock=s.clock||{};s.clock.remain=s.len.P*60000}MK.save();return key};
MK.setPeriod=p=>{MK.commit();const s=MK.state;s.recall=null;s.openSince=null;s.clock.running=false;if(/^(P[1-9]|OT\d*)$/.test(p)&&s.pbUsed&&s.pbUsed!==p)s.pbUsed=null;s.so=0;/* HOC-122: periodbyte avslutar straffläget */s.period=p;s.next=null;s.clock.remain=p==='SLUT'?0:MK.periodLen(p);s.penUndo=[[],[]];MK.save()};
// Mål släpper aldrig en utvisning automatiskt (mål kan dömas bort; spelaren ska sitta kvar tills klockskötaren tar bort utvisningen manuellt).
/* Händelser (källa till sanning för MÅL och UTVISNING): s.ev=[{id,typ:'Mål'|'Utvisning',t,per,el,rem,ts,del?,nr?,lbl?,min?,pids?,end?}] */
MK.evT=(s,rem)=>{const L=(MK.otNum(s.period)?s.len.OT||5:s.len.P||20)*60000,f=ms=>{const x=Math.round(Math.max(0,ms)/1000);return String(Math.floor(x/60)).padStart(2,'0')+':'+String(x%60).padStart(2,'0')};rem=rem==null?MK.remain(s):rem;return{per:s.period,el:f(L-rem),rem:f(rem)}};
MK.evAdd=(s,o)=>{s.ev=s.ev||[];const e=Object.assign({id:o.typ[0]+Date.now().toString(36)+Math.random().toString(36).slice(2,5),ts:Date.now()},MK.evT(s),o);if(s&&s.demo)e.demo=1;s.ev.push(e);return e};
MK.evSync=s=>{(s.ev||[]).forEach(e=>{if(e.typ!=='Utvisning'||e.del||e.end||!e.pids)return;const A=s.pens[e.t]||[];
  if(e.pids.some(id=>A.some(p=>p.id===id&&!p.done&&MK.penLeft(s,p,e.t)>0)))return;
  let at=null;((s.pgone||[])[e.t]||[]).forEach(g=>{if(e.pids.includes(g.p.id)&&g.per===s.period)at=at==null?g.at:Math.min(at,g.at)});
  e.end=MK.evT(s,at==null?MK.remain(s):at)})};
MK.goal=(t,d)=>{MK.commit();const s=MK.state;if(MK.runLive(s))return;/* Klocka: mål +/- spärrat medan matchklockan går (P1-P3, OT) */if(d<0&&s.goals[t]<=0)return;s.goals[t]=Math.max(0,s.goals[t]+d);
  if(d>0){if(!s.mid)s.mid=MK.newMid();MK.evAdd(s,{typ:'Mål',t,sH:s.goals[0],sA:s.goals[1],gid:s.gid||'',home:s.home,away:s.away,mid:s.mid})}else{const g=(s.ev||[]).filter(e=>e.typ==='Mål'&&e.t===t&&!e.del).pop();if(g){g.del=1;g.delTs=Date.now()}}
  MK.save()};
MK.shot=(t,d)=>{MK.state.shots[t]=Math.max(0,MK.state.shots[t]+d);MK.save()};
// Klocka v1.8: egen utvisningstid. Tolkar text från tidsfältet: förval (2, 2+2, 5, 10, 2+10, 5+20), m:ss (t.ex. 3:00, 1:23, 0:47)
//  eller hela minuter (t.ex. 4). "2:00"/"5:00"/"10:00" blir motsvarande förval med vanliga regler. Annan giltig tid blir ETT eget
//  straff (kind 'maj' = räknande, men avslutas aldrig av mål – mål avslutar bara kind 'min'). Ogiltigt -> null.
MK.PENLIST=['2','2+2','5','10','2+10','5+20'];
MK.parsePen=(v,presetOnly)=>{v=String(v==null?'':v).trim().replace(/\s+/g,'').replace(/[.\u00b7]/g,':');
  if(MK.PENTYPES[v])return{type:v};
  if(presetOnly)return null;
  let m=v.match(/^(\d{1,2}):(\d{1,2})$/),sec=null;
  if(m){const ss=+m[2];if(ss>59)return null;sec=(+m[1])*60+ss}
  else if((m=v.match(/^(\d{1,2})$/)))sec=(+m[1])*60;
  if(sec==null||sec<=0||sec>20*60)return null;
  if(sec%60===0&&MK.PENTYPES[String(sec/60)])return{type:String(sec/60)};
  return{custom:sec*1000,lbl:Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0')}};
MK.penUndoStack=(s,t)=>{s.penUndo=Array.isArray(s.penUndo)?s.penUndo:[[],[]];if(!Array.isArray(s.penUndo[t]))s.penUndo[t]=[];return s.penUndo[t]};
MK.PENTYPES={'2':[[2,'min']],'2+2':[[2,'min'],[2,'min']],'5':[[5,'maj']],'10':[[10,'mis']],'2+10':[[2,'min'],[10,'mis']],'5+20':[[5,'maj'],[20,'gm']]};
MK.addPen=(t,nr,type,coin)=>{const P=MK.parsePen(type);if(!P)return false;MK.commit();const s=MK.state;let prev=null;const ids=[];type=P.custom!=null?P.lbl:P.type;
  for(const[m,kind]of P.custom!=null?[[P.custom/60000,'maj']]:(MK.PENTYPES[type]||[[+type,'min']])){const p={id:s.pid++,nr,min:m,kind,left:m*60000,coin:!!coin&&kind!=='mis'&&kind!=='gm',after:prev,lbl:type};
    if(P.custom!=null)p.custom=1;
    if(prev){const i=s.pens[t].findIndex(q=>q.id===prev);s.pens[t].splice(i+1,0,p)}else s.pens[t].push(p);ids.push(p.id);prev=p.id}
  const PM={'2':2,'2+2':4,'5':5,'10':10,'2+10':12,'5+20':25};MK.evAdd(s,{typ:'Utvisning',t,nr:String(nr||'').replace(/\?/g,''),lbl:type,min:P.custom!=null?P.custom/60000:(PM[type]||+type||null),pids:ids,coin:!!coin,coinPids:coin?ids.slice():[]});MK.save();return true};
MK.noteDel=(t,id)=>{const s=MK.state;s.dels=(s.dels||[]).concat(t+':'+id).slice(-30)};
MK.delPen=(t,id)=>{MK.commit();MK.state.recall=null;MK.noteDel(t,id);{const s=MK.state,p0=s.pens[t].find(p=>p.id===id),e=(s.ev||[]).find(e=>e.pids&&e.pids.includes(id)&&!e.del&&!e.end);let marked=false;if(e&&e.pids.every(i=>{const p=s.pens[t].find(q=>q.id===i);return !p||p.left>=MK.fullLen(p)})){e.del=1;e.delTs=Date.now();marked=true}
// Klocka v1.8.4: Ångra återställer ALLA utvisningar som laget fått kryssade under den pågående avblåsningen (inte bara den senaste).
//  Varje kryssad utvisning återställs med den tid den skulle haft nu, beräknad från ögonblicksbilden vid just den borttagningen (samma regel som tidigare).
//  Utgångna utvisningar kommer inte tillbaka. Efter ett tryck töms bufferten för laget. Livslängd som v1.8.1: rensas när klockan startar, vid periodslut, periodbyte och Nollställ.
MK.penUndoEntries=(t,s)=>{s=s||MK.state;return MK.penUndoStack(s,t).filter(u=>u.period===s.period)};
MK.penUndoCalc=(t,s,u)=>{const el=u.clockRemain-MK.remain(s),tmp={pens:[MK.cp(u.pens[0]),MK.cp(u.pens[1])]},p=tmp.pens[t].find(q=>q.id===u.id);if(!p)return null;
  if(p.kind!=='gm'&&el>0){const r=MK.penSim(tmp,t,el);if(r.gone.has(p.id))return{u,expired:true};p.left=r.L.get(p.id)??p.left;if(p.left<=0)return{u,expired:true}}
  return{u,p,tmp}};
MK.penUndoInfo=(t,s)=>{s=s||MK.state;const E=MK.penUndoEntries(t,s);if(!E.length)return null;
  let exp=null;for(let i=E.length-1;i>=0;i--){const c=MK.penUndoCalc(t,s,E[i]);if(c&&!c.expired)return c;if(c)exp=c}
  return exp||{u:E[E.length-1],expired:true}};
MK.undoDelPen=t=>{MK.commit();const s=MK.state,E=MK.penUndoEntries(t,s);let res='none',nOk=0,nExp=0;
  if(E.length){
    // önskad ordning: lagets utvisningar i den första ögonblicksbilden i avblåsningen, därefter utvisningar som tillkommit senare (i den ordning de dyker upp)
    const order=[];E.forEach(u=>u.pens[t].forEach(q=>{if(!order.includes(q.id))order.push(q.id)}));
    const seen=new Set(),rest=[];
    E.forEach(u=>{if(seen.has(u.id))return;seen.add(u.id);if(s.pens[t].some(q=>q.id===u.id))return;
      const c=MK.penUndoCalc(t,s,u);if(!c)return;if(c.expired){nExp++;return}rest.push({u,p:MK.cp(c.p)})});
    rest.sort((a,b)=>order.indexOf(a.p.id)-order.indexOf(b.p.id));
    rest.forEach(({u,p})=>{
      // köplats: lägg den efter den närmast föregående utvisning i önskad ordning som finns (eller redan återställts), annars först
      const k=order.indexOf(p.id);let at=0;
      for(let j=k-1;j>=0;j--){const i=s.pens[t].findIndex(q=>q.id===order[j]);if(i>=0){at=i+1;break}}
      s.pens[t].splice(at,0,p);
      if(u.ev){const e=(s.ev||[]).find(e=>e.id===u.ev.id);if(e){if(u.ev.del){delete e.del;delete e.delTs}if(!u.ev.end)delete e.end}}
      if(Array.isArray(s.dels))s.dels=s.dels.filter(x=>x!==t+':'+u.id);
      nOk++});
    res=nOk?'ok':(nExp?'expired':'none')}
  MK.penUndoStack(s,t).length=0;
  MK.save();return res};
  if(p0&&!s.clock.running){const ev=(s.ev||[]).find(e=>e.pids&&e.pids.includes(id));const U=MK.penUndoStack(s,t);U.push({id,period:s.period,clockRemain:MK.remain(s),pens:MK.cp(s.pens),ev:ev?{id:ev.id,del:marked,end:!!ev.end}:null});MK.penUndoStack(s,t).splice(0,Math.max(0,MK.penUndoStack(s,t).length-20))}}
  MK.state.pens[t]=MK.state.pens[t].filter(p=>p.id!==id);MK.save()};
MK.toUsed=(t,s)=>{s=s||MK.state;return !!(s.toUsed&&s.toUsed[t])};
MK.pbSpent=s=>{s=s||MK.state;if(!s.pbUsed)return false;const p=s.period;if(/^(P[1-9]|OT\d*)$/.test(p))return p===s.pbUsed;return true};
/* HOC-97: Powerbreak spärras medan klockan går (P1-P3, OT). Timeout spärras medan klockan går, under PAUS och under en aktiv powerbreak (IIHF 87.1). */
MK.runLive=s=>{s=s||MK.state;return !!(s&&s.clock&&s.clock.running&&/^(P[1-9]|OT\d*)$/.test(s.period))};
MK.pbEnabled=s=>{s=s||MK.state;return s.pbEnabled!==false};
MK.setPbEnabled=on=>{MK.state.pbEnabled=!!on;MK.save()};
MK.pbBlocked=s=>!MK.pbEnabled(s)||MK.runLive(s);
MK.toBlocked=s=>{s=s||MK.state;return MK.runLive(s)||s.period==='PAUS'||MK.cd(s.pb)>0};
MK.setTimeout_=t=>{if(t==null){MK.state.timeout=null;MK.save();return}if(MK.toBlocked())return;MK.stop();const l=MK.state.len,s=MK.state;s.timeout={team:t,endsAt:Date.now()+(l.TO||30)*1000,sig:false};s.toUsed=Array.isArray(s.toUsed)?s.toUsed.slice():[0,0];s.toUsed[t]=1;MK.save()};
MK.clearToUsed=t=>{const s=MK.state;s.toUsed=Array.isArray(s.toUsed)?s.toUsed.slice():[0,0];s.toUsed[t]=0;MK.save()};
MK.clearPbUsed=()=>{MK.state.pbUsed=null;MK.save()};
MK.newMid=()=>'m'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);
MK.reset=()=>{const prev=MK.state,s=MK.defaults();s.mid=MK.newMid();s.home=prev.home;s.away=prev.away;s.len=prev.len;s.preset=prev.preset;s.gid=prev.gid;s.rosters=prev.rosters;s.dir=prev.dir;s.sogMode=prev.sogMode;s.nPeriods=prev.nPeriods;s.nOT=prev.nOT;s.pbEnabled=prev.pbEnabled!==false;s.locked=!!prev.locked;s.swName=prev.swName;s.short=prev.short;s.homeLogo=prev.homeLogo;s.awayLogo=prev.awayLogo;s.startTime=prev.startTime;s.startDate=prev.startDate;s.swStart=prev.swStart;s.demo=prev.demo;s.src=prev.src;s.homeColor=prev.homeColor;s.awayColor=prev.awayColor;s.clock.remain=s.len.P*60000;MK.state=s;MK.save()};
// Gemensam vy-hjälp för outputs
MK.view=function(render){MK.init();MK.on(render);const pull=()=>{try{const raw=localStorage.getItem(MK.KEY);if(!raw)return;const r=JSON.parse(raw);if(r&&r.v!=null&&(!MK.state||r.v>MK.state.v)){MK.state=r;MK.emit()}}catch(e){}};const loop=()=>{pull();render(MK.state);requestAnimationFrame(loop)};loop()};
MK.penLastName=(s,t,nr)=>{
  const no=String(nr||'').replace(/\D/g,'');
  if(!no)return '';
  const list=(s&&s.rosters&&s.rosters[t])||[];
  const pl=list.find(x=>String(x&&x.no||'').replace(/\D/g,'')===no);
  const raw=String((pl&&(pl.last||pl.name))||'').trim();
  if(!raw)return '';
  const i=raw.indexOf(' ');
  const last=i<0?raw:raw.slice(i+1);
  const up=last.toLocaleUpperCase('sv-SE').trim();
  return up.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
};
MK.pensHTML=(s,t,cls)=>s.pens[t].filter(p=>!p.coin&&MK.penLeft(s,p,t)>0).map(p=>{const a=MK.penRunning(s,t,p)||p.kind==='gm';
  const nm=MK.penLastName(s,t,p.nr);
  return `<div class="${cls}${nm?' named':''}${a?'':' q'}">#${p.nr} <span class="na">${nm}</span> <b>${MK.penTxt(s,p,t)}</b></div>`}).join('');
// Tillägg: räkna upp/ner, redigera utvisning, powerbreak
MK.dir=s=>s.dir||'down';
MK.shown=s=>MK.dir(s)==='up'&&s.period!=='PAUS'?MK.periodLen(s.period)-MK.remain(s):MK.remain(s);
MK.fmtShown=s=>MK.dir(s)==='up'&&s.period!=='PAUS'?MK.fmtUp(MK.shown(s)):MK.fmt(MK.shown(s));
MK.fmtUp=ms=>{const sec=Math.floor(ms/1000);return Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0')};
MK.setDir=d=>{MK.state.dir=d;MK.save()};
MK.setShown=ms=>{const s=MK.state;MK.setTime(MK.dir(s)==='up'&&s.period!=='PAUS'?MK.periodLen(s.period)-ms:ms)};
/* Klocka 1.8.22: en utvisning = en registerpost. Rätta spelarnumret på en befintlig (även pågående) utvisning: samma händelse-id, tid och kvarvarande tid. Alla delar (2+2, 2+10, 5+20), utsläppta (pgone) och händelsen (ev) får numret. e.nrTs = senaste ändringen (sista skrivning vinner mot Speakers nrfix), e.nrPrev/e.nrBy för spårbarhet. */
MK.setPenNr=(t,id,nr)=>{nr=String(parseInt(nr,10));if(nr==='NaN'||nr.length>3)return false;const s=MK.state;if(!s||!s.pens||!s.pens[t])return false;const p0=s.pens[t].find(p=>p.id===id),e=(s.ev||[]).find(x=>x.typ==='Utvisning'&&x.t===t&&!x.del&&x.pids&&x.pids.includes(id));if(!p0&&!e)return false;
 const ids=e?e.pids:[id],old=String(e?(e.nr||''):(p0.nr||''));if(old===nr&&ids.every(pid=>{const p=s.pens[t].find(q=>q.id===pid);return !p||String(p.nr)===nr}))return false;MK.commit();
 ids.forEach(pid=>{const p=s.pens[t].find(q=>q.id===pid);if(p)p.nr=nr;((s.pgone||[])[t]||[]).forEach(g=>{if(g.p&&g.p.id===pid)g.p.nr=nr})});
 if(e){e.nrPrev=old;e.nr=nr;e.nrTs=Math.max(Date.now(),(+e.nrTs||0)+1);e.nrBy='klocka'}MK.save();return true};
MK.editPen=(t,id,ms)=>{MK.commit();MK.state.recall=null;const p=MK.state.pens[t].find(p=>p.id===id);if(p){p.left=Math.max(0,ms);if(p.coin)p.done=p.left<=0}MK.state.pens[t]=MK.state.pens[t].filter(p=>p.left>0||p.kind==='gm'||p.done);MK.save()};
MK.powerbreak=on=>{if(on){if(MK.pbBlocked())return;MK.stop();const n=Date.now(),l=MK.state.len,s=MK.state;s.pb={start:n,endsAt:n+(l.PB||70)*1000,sigAt:n+(l.PBS??60)*1000,sig:false};s.pbUsed=s.period||'P1'}else MK.state.pb=null;MK.save()};
MK.cd=x=>x?Math.max(0,x.endsAt-Date.now()):0;
MK.overlay=s=>{const t=MK.cd(s.timeout),p=MK.cd(s.pb),f=MK.cd(s.pre);if(f>0){const w=MK.warm(s);return{k:'MATCHSTART OM',v:MK.fmtH(f),pre:1,w:w.txt,wph:w.ph}}
  if(t>0)return{k:'TIMEOUT '+(s.timeout.team?s.away:s.home).toUpperCase(),v:MK.fmtP(t)};if(p>0)return{k:'POWERBREAK',v:MK.fmtP(p)};return null};
// Laglistor via hubben (GET /api/lineup/<gid>). Klocka-enheten går inte själv mot Swehockey.
MK.fetchLineup=async gid=>{const id=String(gid||'').trim();if(!/^\d{6,7}$/.test(id))throw Error('Ogiltigt matchnummer');
  if(MK.state&&MK.state.demo&&window.MKDEMO&&id===MKDEMO.GID)return MKDEMO.lineupTeams();
  const r=await fetch('/api/lineup/'+id,{cache:'no-store'});let j=null;try{j=await r.json()}catch(e){j=null}
  const teams=((j&&j.teams)||[]).map(t=>({name:t.name,players:(t.players||[]).map(p=>({no:String(p.no),name:p.name||'',pos:p.pos||'–',ln:+p.ln||0}))}));
  teams.start=(j&&j.start)||null;if(teams.length<2)throw Error((j&&(j.error||j.message))||('HTTP '+r.status)||'Ingen laguppställning hittades');
  if(!j||j.ok===false||teams.some(t=>!t.players.length)){const err=Error((j&&(j.error||j.message))||'Väntar på laglista');err.waiting=true;err.teams=teams;throw err}
  teams.forEach(MK.luord);return teams};
/* Officiell uppställningsordning: målvakter, femma 1–4, övriga (aldrig tröjnummer). Spegelvänd bortaordning vänds rätt. */
MK.luord=t=>{const P=t.players,gk=P.filter(x=>x.pos==='M'),sk=P.filter(x=>x.pos!=='M'&&x.ln),ex=P.filter(x=>x.pos!=='M'&&!x.ln);if(sk.length>1&&sk[0].ln>sk[sk.length-1].ln){sk.reverse();gk.reverse()}t.players=gk.concat(sk,ex);return t};
MK.applyRosters=t=>{const s=MK.state;s.rosters=[((t&&t[0]&&t[0].players)||[]).slice(),((t&&t[1]&&t[1].players)||[]).slice()];if(t&&t[0]&&t[0].name&&t[1]&&t[1].name)s.swName=[t[0].name,t[1].name];MK.save();return s.rosters};
MK.rosterSig=r=>((r||[]).map(a=>(a||[]).map(p=>String(p.no)+'\t'+(p.name||'')).join('\n')).join('\f'));
MK.refreshRosters=async raw=>{const id=raw!=null&&String(raw).trim()?raw:(MK.state&&MK.state.gid)||'';const gid=(typeof GameId!=='undefined'&&GameId.resolveGameId)?await GameId.resolveGameId(id):String(id||'').trim();const t=await MK.fetchLineup(gid);MK.applyRosters(t);return t};
MK.loadGame=async raw=>{const gid=(typeof GameId!=='undefined'&&GameId.resolveGameId)?await GameId.resolveGameId(raw):String(raw||'').trim();
  if(!gid)throw Error('Ogiltigt matchnummer');
  let t=null,waiting=false;try{t=await MK.fetchLineup(gid)}catch(e){if(e&&e.teams&&e.teams.length>=2){t=e.teams;waiting=true}else{t=[{name:'',players:[]},{name:'',players:[]}];waiting=true}}
  const s=MK.state,same=s.gid===gid;if(!same){s.mid=MK.newMid();s.short=['',''];s.logoCleared={}}
  const sw=s.swName||[];if(t[0]&&t[0].name&&(!same||s.home===sw[0]||!sw[0]))s.home=t[0].name;if(t[1]&&t[1].name&&(!same||s.away===sw[1]||!sw[1]))s.away=t[1].name;
  s.gid=gid;if(t[0]&&t[0].name&&t[1]&&t[1].name)s.swName=[t[0].name,t[1].name];
  s.rosters=[((t[0]&&t[0].players)||[]).slice(),((t[1]&&t[1].players)||[]).slice()];
  if(t.start&&(!same||!s.startTime||s.startTime===s.swStart)){s.startTime=t.start.time;s.startDate=t.start.date}if(t.start)s.swStart=t.start.time;MK.save();
  t.waiting=waiting||!(t[0]&&t[0].players&&t[0].players.length);return t};
MK.pname2=(s,t,nr)=>{const p=((s.rosters||[])[t]||[]).find(p=>p.no==nr);return p?p.name:''};
// Automatiskt matchflöde: period slut -> paus (räknar ner) -> nästa period laddad, stoppad
/* HOC-111: antal ordinarie perioder (s.nPeriods 1-5, standard 3) och antal förlängningar (s.nOT: 0 = ingen, 1 standard, 2, 3 ... eller 'inf' = obegränsat tills någon leder). Efter sista ordinarie perioden: som efter P3 tidigare – förlängning vid oavgjort (om OT-längd > 0 och nOT > 0), annars SLUT. Efter en förlängning: SLUT om någon leder, annars nästa förlängning om det finns fler (eller obegränsat), annars SLUT. Förlängningar heter OT, OT2, OT3 ... och visas som ÖT1, ÖT2, ÖT3. */
MK.nPeriods=s=>{const n=Math.round(+((s||MK.state||{}).nPeriods));return n>=1&&n<=5?n:3};
MK.perNum=p=>{const m=/^P(\d+)$/.exec(p||'');return m?+m[1]:0};
MK.otNum=p=>p==='OT'?1:/^OT\d+$/.test(p||'')?+p.slice(2):0;
MK.nOT=s=>{s=s||MK.state||{};if(((s.len||{}).OT??5)<=0)return 0;const v=s.nOT;if(v==='inf')return Infinity;if(v==null||v==='')return 1;const n=Math.round(+v);return n>=0?n:1};
MK.nextOT=p=>MK.otNum(p)<=1&&p==='OT'?'OT2':'OT'+(MK.otNum(p)+1);
MK.nextOf=s=>{const k=MK.perNum(s.period);const tied=s.goals[0]===s.goals[1];
 if(k)return k<MK.nPeriods(s)?'P'+(k+1):(tied&&MK.nOT(s)>0?'OT':'SLUT');
 const o=MK.otNum(s.period);if(o){if(!tied)return'SLUT';return o<MK.nOT(s)?MK.nextOT(s.period):'SLUT'}
 return null};
MK.setNPeriods=n=>{n=Math.round(+n);if(!(n>=1&&n<=5))return false;MK.state.nPeriods=n;MK.save();return true};
MK.setNOT=v=>{if(v!=='inf'){v=Math.round(+v);if(!(v>=0&&v<=20))return false}MK.state.nOT=v;MK.save();return true};
// "Nästa steg i tidslinjen" – används både av automatik (nedräkning når 0) och Avbryt-knappen
// Uppvärmning (TB §1:6): startar len.WU min före matchstart, pågår len.WUL min. ph 0=före,1=pågår,2=efter
MK.warm=s=>{const f=MK.cd(s.pre),wu=(s.len.WU??40)*60000,we=wu-(s.len.WUL??20)*60000;return f>wu?{ph:0,txt:'UPPVÄRMNING OM '+MK.fmtH(f-wu)}:f>we?{ph:1,txt:'UPPVÄRMNING PÅGÅR'}:{ph:2,txt:''}};
MK.current=s=>MK.cd(s.pre)>0?'forematch':MK.cd(s.timeout)>0?'timeout':MK.cd(s.pb)>0?'powerbreak':s.period==='PAUS'?'paus':null;
MK.advance=function(){const s=MK.state,c=MK.current(s);
  if(c==='forematch'){s.pre=null;MK.setPeriod('P1')}else if(c==='timeout'){s.timeout=null;MK.save()}else if(c==='powerbreak'){s.pb=null;MK.save()}
  else if(c==='paus'){MK.setPeriod(s.next||'P2')}};
/* HOC-122: straffläge = en förlängning slut oavgjort, klockan står på 0:00 */
MK.soOn=s=>{s=s||MK.state;return !!(s&&s.so&&MK.otNum(s.period)===1&&!s.clock.running&&MK.remain(s)<=0)};
MK.autoTick=function(){const s=MK.state;if(s.pre&&MK.cd(s.pre)<=0){s.pre=null;MK.setPeriod('P1');return}
  if((s.timeout&&MK.cd(s.timeout)<=0)){s.timeout=null;MK.save()}if(s.pb&&MK.cd(s.pb)<=0){s.pb=null;MK.save()}
  if(!s.clock.running||MK.remain(s)>0)return;
  if(s.period==='PAUS'){MK.advance();return}
  MK.stop();const n=MK.nextOf(s);if(!n)return;
  if(n==='SLUT'){/* HOC-122: en enda förlängning (nOT===1) som tar slut oavgjort -> straffar: klockan står på 0:00 i förlängningen, inte SLUT */if(MK.otNum(s.period)===1&&MK.nOT(s)===1&&s.goals[0]===s.goals[1]){s.so=1;s.next=null;s.clock.remain=0;MK.save();return}s.so=0;s.period='SLUT';s.next=null;s.clock.remain=0;MK.save();return}
  if(MK.otNum(n)){s.period='PAUS';s.next=n;s.clock.remain=0;s.clock.running=false;s.openSince=Date.now();MK.save();return}
  s.period='PAUS';s.next=n;s.openSince=null;s.clock.remain=MK.periodLen('PAUS');s.clock.running=true;s.clock.startedAt=Date.now();s.penUndo=[[],[]];MK.save()};
MK.nextLabel=s=>s.period==='PAUS'&&s.next?'Nästa: '+MK.pshort(s.next):'';
MK.ab=n=>n.replace(/\s*HC$/,'').slice(0,3).toUpperCase();MK.short=(s,t)=>((s.short||[])[t]||MK.ab(t?s.away:s.home)).toUpperCase();
// Numerär: vem har powerplay (10-min räknas inte)
// Numerär: utespelare = max(3, 5 − aktiva räknande utvisningar). Används av tv, jumbotron och kontroll (mål-regeln).
MK.strength=s=>{const a=[0,1].map(t=>MK.activePens(s,t).filter(p=>MK.penLeft(s,p,t)>0));const n=a.map(x=>x.length);
  if(!n[0]&&!n[1])return null;const k=n.map(x=>Math.max(3,5-x));
  if(k[0]===k[1])return{pp:null,k,txt:k[0]<5?k[0]+' mot '+k[1]:''};
  const pp=k[0]>k[1]?0:1,left=Math.min(...a[1-pp].map(p=>MK.penLeft(s,p,1-pp)));return{pp,k,txt:k[pp]+' mot '+k[1-pp],left}};

// Öppen paus före OT (domarstyrd): räknar upp tills Avbryt
MK.openPause=s=>s.period==='PAUS'&&MK.otNum(s.next)>0&&!!s.openSince;
{const f=MK.fmtShown;MK.fmtShown=s=>MK.openPause(s)?MK.fmtUp(Date.now()-s.openSince):f(s)}
MK.pauseText=s=>MK.openPause(s)?'Paus – väntar på domare':'';

// Förmatch: nedräkning till matchstart (första steget i tidslinjen, före P1). Inga andra moment under nedräkningen.
// (b) mot klockslag s.startTime (dagens datum) om det finns och ligger i framtiden, annars (a) vald längd len.PRE min.
MK.startAtMs=s=>{if(!/^\d{1,2}:\d{2}$/.test(s.startTime||''))return null;const[h,m]=s.startTime.split(':').map(Number),d=new Date();d.setHours(h,m,0,0);return d.getTime()};
MK.preMode=s=>{const a=MK.startAtMs(s);return a&&a>Date.now()?'tid':'langd'};
MK.preStart=mode=>{const s=MK.state;MK.stop();mode=mode||MK.preMode(s);const a=MK.startAtMs(s);
  s.pre=mode==='tid'&&a>Date.now()?{endsAt:a,mode:'tid'}:{endsAt:Date.now()+(s.len.PRE||60)*60000,mode:'langd'};MK.save()};
MK.setStartTime=v=>{v=(v||'').trim().replace('.',':');MK.state.startTime=/^\d{1,2}:\d{2}$/.test(v)?v.padStart(5,'0'):'';MK.save()};

// Kvittade (coin) utvisningar visas aldrig på outputs. När tiden är slut ligger de kvar som done tills
// första avblåsning (klockan stoppad) -> varning på kontroll "Släpp ut", tas bort när operatören trycker OK.
MK.releases=s=>s.clock.running?[]:[0,1].flatMap(t=>s.pens[t].filter(p=>p.done&&p.coin&&!s.pens[t].some(q=>q.after===p.id)).map(p=>({t,p})));
MK.release=(t,id)=>MK.delPen(t,id);
MK.setCoin=(t,id,on)=>{MK.commit();const s=MK.state,p=s.pens[t].find(p=>p.id===id);if(!p)return;s.recall=null;
 p.coin=!!on&&p.kind!=='mis'&&p.kind!=='gm';if(!p.coin&&p.done){p.done=false}s.pens[t]=s.pens[t].filter(q=>q.left>0||q.kind==='gm'||q.done);
 // Spegla kvittningen på händelsen (s.ev) så att Domarskärmen/rapporter ser den även när straffet senare släpps ut/tas bort
 (s.ev||[]).forEach(e=>{if(e.typ==='Utvisning'&&e.t===t&&e.pids&&e.pids.includes(id)){const cp=e.pids.filter(i=>{const q=s.pens[t].find(x=>x.id===i);return q&&q.coin});e.coinPids=cp;e.coin=cp.length===e.pids.length&&cp.length>0}});MK.save()};

// ===== Time of day (s.tod): rent videolager. Skärmsidorna renderar som vanligt under; MK.idleLayer lägger klockslag överst.
// Påverkar ingen klock-/match-state, inga ljud eller sekvenser. Ren toggle via knappen. Matchklockan
// påverkas inte alls (kan gå/programmeras i bakgrunden); START stänger INTE av läget. Kontroll visar alltid matchtid.
MK.setTod=on=>{const s=MK.state;s.tod=on===undefined?!s.tod:!!on;MK.save()};
/* Klocka: automatisk Time of day 5 min efter avslutad match (period SLUT). Bygger på den befintliga Time of day (s.tod).
   s.slutAt = tidpunkt då matchen blev SLUT (sparas i state, så nedräkningen överlever omladdning). s.todAuto = Time of day slogs på automatiskt.
   s.todCancel = operatören har avbrutit nedräkningen eller gått tillbaka manuellt; då sker ingen automatisk växling förrän ny match/SLUT igen.
   Skärmarna räknar själva fram läget ur slutAt, så det fungerar även om Klocka är stängd. s.todDelayMs används bara i test (förkortad tid). */
MK.TOD_AUTO_MS=5*60000;
MK.todDelay=s=>{s=s||MK.state;return s&&s.todDelayMs>0?s.todDelayMs:MK.TOD_AUTO_MS};
MK.todAutoOn=s=>{s=s||MK.state;return !!(s&&s.period==='SLUT'&&s.slutAt&&!s.todCancel&&Date.now()>=s.slutAt+MK.todDelay(s))};
MK.todOn=s=>{s=s||MK.state;return !!(s&&(s.tod||MK.todAutoOn(s)))};
MK.todAutoLeft=s=>{s=s||MK.state;if(!s||s.period!=='SLUT'||!s.slutAt||s.todCancel)return null;return Math.max(0,s.slutAt+MK.todDelay(s)-Date.now())};
MK.todCancelAuto=()=>{const s=MK.state;s.todCancel=1;s.tod=false;s.todAuto=0;MK.save()};
MK.todTrack=()=>{const s=MK.state;if(!s)return;let ch=false;
  if(s.period==='SLUT'){if(!s.slutAt){s.slutAt=Date.now();ch=true}}
  else if(s.slutAt||s.todCancel||s.todAuto){s.slutAt=null;s.todCancel=0;if(s.todAuto){s.todAuto=0;s.tod=false}ch=true}
  if(s.todAuto&&!s.tod){s.todAuto=0;ch=true}
  if(MK.todAutoOn(s)&&!s.tod){s.tod=true;s.todAuto=1;ch=true}
  if(ch)MK.save()};

MK.todStr=()=>{const d=new Date();return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')};
MK.todTxt=blink=>{const d=new Date(),t=MK.todStr();return t.slice(0,2)+'<span style="opacity:'+(blink&&d.getMilliseconds()>=500?0.15:1)+'">:</span>'+t.slice(3)};
// ===== Mute (s.mute): tystar allt ljud ut. Sekvenser (powerbreak, periodslut m.m.) löper som vanligt.
// Ljudspelare ska fråga MK.muted() precis innan de spelar; avmute ger ljud från och med nu (inget efterspel).
MK.muted=()=>!!(MK.state&&MK.state.mute);MK.setMute=on=>{MK.state.mute=on===undefined?!MK.state.mute:!!on;MK.save()};
MK.idleLayer=o=>{o=o||{};const d=document.createElement('div');d.id='idlelayer';d.hidden=true;const st=document.createElement('style');
  st.textContent='#idlelayer{position:fixed;inset:0;z-index:9999;display:flex;flex-direction:column;align-items:center;justify-content:center;background:'+(o.bg||'#0d0d0d')+';color:#fff;text-align:center}'+(o.css||'')+'#idlelayer[hidden]{display:none}#idlelayer .idt{font-size:'+(o.big||'34vh')+';font-weight:900;line-height:1;font-variant-numeric:tabular-nums}#idlelayer .ids{font-size:'+(o.s||'7vh')+';font-weight:700;opacity:.8;margin-top:2vh}';
  document.head.appendChild(st);document.body.appendChild(d);let last='';const f=()=>{const s=MK.state;if(s){const showTod=MK.todOn(s)||(o.lockTod&&!!s.locked);const h=showTod?'<div class="idt">'+MK.todTxt(1)+'</div><div class="ids">'+(s.home||'Piteå HC')+'</div>':'';d.hidden=!h;if(h!==last){d.innerHTML=h;last=h}}requestAnimationFrame(f)};f()};
MK.todHide=id=>{const f=()=>{const e=document.getElementById(id);if(e&&MK.state)e.style.visibility=MK.todOn(MK.state)?'hidden':'';requestAnimationFrame(f)};f()};
// Utgångar: vilka skärmar som är aktiva (state.outputs[nyckel]===false => släckt)
// HIDDEN-SCREENS: skärmar som Daniel lagt åt sidan. De döljs i Klockas Utgångar-lista (och i startsidornas länkar, se index.html/matchklocka/index.html)
// men sidorna fungerar vid direkt URL och räknas alltid som PÅ. Ta bort en nyckel ur listan nedan för att få tillbaka den i Utgångar.
MK.HIDDEN_OUTPUTS=['tv','scorebug','mal','utv'];
MK.ALL_OUTPUTS=[['jumbo','Jumbotron'],['jumboNdi','NDI Jumbotron'],['tv','TV'],['scorebug','NDI Scorebug'],['mal','NDI Målgrafik'],['utv','NDI Utvisningsgrafik'],['omkl','Omklädningsrum'],['domare','Domarskärm'],['bas0','Båsskärm hemma'],['bas1','Båsskärm borta']];
MK.OUTPUTS=MK.ALL_OUTPUTS.filter(o=>!MK.HIDDEN_OUTPUTS.includes(o[0]));
MK.outOn=k=>{if(MK.HIDDEN_OUTPUTS.includes(k))return true;/* NDI Jumbotron är en sändare – av tills den kryssas i (övriga skärmar är på tills de kryssas ur) */if(k==='jumboNdi')return !!(MK.state&&MK.state.outputs&&MK.state.outputs[k]===true);return !(MK.state&&MK.state.outputs&&MK.state.outputs[k]===false)};
MK.setOutput=(k,on)=>{MK.state.outputs=Object.assign({},MK.state.outputs);MK.state.outputs[k]=!!on;MK.save()};
MK.patchOutputs=(partial,ts)=>{if(!partial||typeof partial!=='object')return;MK.state.outputs=Object.assign({},MK.state.outputs||{},partial);MK.state.outputsTs=ts||Date.now();if(typeof LANSYNC!=='undefined'&&LANSYNC.role==='klocka')MK.save();else MK.emit()};
(function(){let bc;try{bc=new BroadcastChannel('matchklocka')}catch(e){return}
  bc.addEventListener('message',e=>{const m=e.data;if(!m||m.t!=='outputs'||!m.outputs||!MK.state)return;
    const prev=JSON.stringify(MK.state.outputs||{});MK.patchOutputs(m.outputs,m.outputsTs);
    if(JSON.stringify(MK.state.outputs||{})===prev)return})})();

MK.gate=(k,mode)=>{const st=document.createElement('style');st.textContent=mode==='clear'?'html.mkoff body>*{visibility:hidden!important}':'#mkoff{position:fixed;inset:0;z-index:2147483647;background:#000;cursor:none}#mkoff[hidden]{display:none}';document.head.appendChild(st);
  let d=null;if(mode!=='clear'){d=document.createElement('div');d.id='mkoff';d.hidden=true;(document.body||document.documentElement).appendChild(d)}
  const f=()=>{if(!MK.state){try{MK.state=Object.assign(MK.defaults(),MK.LocalTransport.load()||{})}catch(e){}}const off=!MK.outOn(k);document.documentElement.classList.toggle('mkoff',off);if(d&&d.hidden===off)d.hidden=!off};const g=()=>{f();requestAnimationFrame(g)};g();setInterval(f,250);addEventListener('storage',()=>setTimeout(f,0))};

MK.lockOverlay=o=>{o=o||{};const d=document.createElement('div');d.id='mklockov';d.hidden=true;
  const st=document.createElement('style');
  st.textContent='#mklockov{position:fixed;inset:0;z-index:2147483500;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px 16px;background:rgba(0,0,0,.55);color:#fff;text-align:center;box-sizing:border-box}'+'#mklockov[hidden]{display:none!important}'+'#mklockov img{width:min(42vw,42vh,340px);height:auto;opacity:.95;filter:drop-shadow(0 4px 14px rgba(0,0,0,.7))}'+'#mklockov .lk-h{margin-top:22px;font:900 clamp(26px,6vw,60px)/1.1 system-ui,Arial,sans-serif;color:#fff;letter-spacing:.02em;text-shadow:0 2px 0 #000}'+'#mklockov .lk-s{margin-top:10px;font:700 clamp(15px,2.6vw,24px)/1.3 system-ui,Arial,sans-serif;color:#FFD35C;text-shadow:0 1px 0 #000}'
  document.head.appendChild(st);
  const img=document.createElement('img');img.alt='Piteå Hockey';
  const hdrImg=document.querySelector('header img, #hlg, #lg');
  const fallbackSrc=o.logo||(typeof PIT!=='undefined'&&PIT)||(hdrImg&&hdrImg.getAttribute('src'))||'';
  /* HOC-133: skarp PHC-logo (/publik/logos/pitea.png); den inbakade/header-logon är reserv om filen inte kan laddas */
  const phcHi=(()=>{try{const u=new URL(document.baseURI||location.href);let p=u.pathname;const i=p.indexOf('/matchklocka/');p=i>=0?p.slice(0,i+1):p.replace(/[^\/]*$/,'');return p.replace(/\/hub-demo\/$/,'/')+'publik/logos/pitea.png'}catch(e){return ''}})();
  let phcFailed=false;
  const lockFallback=()=>fallbackSrc||o.logo||(typeof PIT!=='undefined'&&PIT)||(hdrImg&&hdrImg.getAttribute('src'))||'';
  img.onerror=()=>{if(img.getAttribute('src')!==phcHi)return;phcFailed=true;const fb=lockFallback();if(fb&&fb!==phcHi)img.src=fb;else img.removeAttribute('src')};
  if(phcHi)img.src=phcHi;else if(fallbackSrc)img.src=fallbackSrc;
  /* HOC-134: samma stil som 'Ingen match laddad' (no-match.js): vit rubrik + gul undertext */
  const tx=document.createElement('div');tx.className='lk-h';tx.textContent='Systemet låst';
  const ts=document.createElement('div');ts.className='lk-s';ts.textContent='Lås upp via klockan';
  d.appendChild(img);d.appendChild(tx);d.appendChild(ts);d.setAttribute('role','dialog');d.setAttribute('aria-label','Systemet låst – lås upp via klockan');(document.body||document.documentElement).appendChild(d);
  const f=()=>{const s=MK.state;const on=!!(s&&s.locked);if(d.hidden===on)d.hidden=!on;
    if(on&&!img.getAttribute('src')){const src=(s&&s.homeLogo)||lockFallback()||(phcFailed?'':phcHi);if(src)img.src=src}
    requestAnimationFrame(f)};f()};
