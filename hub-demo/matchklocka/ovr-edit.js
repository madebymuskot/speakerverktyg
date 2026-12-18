/* HOC-131: OVR – redigera protokollet (mål, utvisningar, skott, tekningar, på isen, plus/minus).
   Skriver direkt till de delade nycklarna speakerapp_protokoll_<gid>, paisen_v1, skott_v1, zon_v1 (+ matchklocka_state_v1 för mål som är kopplade till Klockan),
   så lansync skickar ändringen vidare till Speaker, På isen, Skott och tekning m.fl. Använder OVR:s globala funktioner (goals, pens, roster, team ...). */
(()=>{
if(window.OVR_EDIT)return;window.OVR_EDIT=1;
const XK='skott_v1',PKA='paisen_v1',ZK='zon_v1';
const PERL=['P1','P2','P3','P4','P5','OT','OT2','OT3'];
const DOTS=(window.ZONCORE&&ZONCORE.DOTS)||['h1','h2','nh1','nh2','c','nb1','nb2','b1','b2'];
const rd=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}};
const wr=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
const E=s=>esc(s);
const plb=p=>p==='OT'?'ÖT1':/^OT\d+$/.test(p)?'ÖT'+p.slice(2):p;
const teamN=t=>{try{return team(t)}catch(e){return t?'Borta':'Hemma'}};
function spkKey(){const g=(A&&A.gid)||((rd(KEY)||{}).gid);let k=g&&localStorage.getItem('speakerapp_protokoll_'+g)!=null?'speakerapp_protokoll_'+g:null;
 if(!k){for(let i=0;i<localStorage.length;i++){const x=localStorage.key(i);if(x.startsWith('speakerapp_protokoll_')&&!x.endsWith('_m')){k=x;break}}}
 return k||('speakerapp_protokoll_'+(g||'ovr'))}
const spkArr=()=>{const P=rd(spkKey());return Array.isArray(P)?P:[]};
const pais=()=>{const P=rd(PKA);return P&&typeof P==='object'?P:{log:[]}};
const sk=()=>{const X=rd(XK);return X&&typeof X==='object'?X:{per:'P1',d:{}}};
const fmtG=g=>{if(g==null||g==='')return '';const s=Math.floor(Math.max(0,+g)/1000);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const parseG=v=>{v=String(v||'').trim().replace('.',':');if(!v)return null;const m=/^(\d{1,2}):(\d{1,2})$/.exec(v);if(m)return (+m[1]*60+ +m[2])*1000;return undefined};
const okTid=v=>v===''||v==null||/^\d{1,2}[:.]\d{1,2}$/.test(String(v).trim());
const normTid=v=>{v=String(v||'').trim().replace('.',':');const m=/^(\d{1,2}):(\d{1,2})$/.exec(v);return m?+m[1]+':'+String(+m[2]).padStart(2,'0'):v};
const pname=(t,no)=>{if(no==null||no==='')return '';const p=roster(t).find(x=>String(x.no)===String(no));return p?(p.name||[p.first,p.last].filter(Boolean).join(' ')):''};
const cleanNo=v=>{v=String(v==null?'':v).trim();if(!v)return null;const n=parseInt(v,10);return isNaN(n)?v:String(n)};
const nums=a=>(a||[]).map(String).filter(Boolean);
const dotLab=d=>{if(!d)return '';if(d==='c')return 'Mittpunkten';const z=d[0]==='n'?'Neutral zon':'Försvarszon';const tm=d.includes('h')?teamN(0):teamN(1);return z+' '+tm+(d[0]==='n'?'s blå':'')+' – '+(d.endsWith('1')?'båssidan':'bortre sidan')};
const perOut=(np,sample)=>{np=String(np);if(sample!=null&&/^[1-5]$/.test(String(sample)))return np.replace(/^P/,'');return np};
const perSample=P=>{const e=(P||[]).find(x=>x&&x.per!=null&&x.per!=='');return e?e.per:null};
const same=(a,b)=>JSON.stringify(nums(a).slice().sort())===JSON.stringify(nums(b).slice().sort());

function shotList(){const X=sk(),out=[];Object.keys(X.d||{}).forEach(p=>{(X.d[p].sogPl||[]).forEach((e,i)=>out.push({p,i,e}))});
 out.sort((a,b)=>pk(a.p,a.e.g==null?null:a.e.g/1000)-pk(b.p,b.e.g==null?null:b.e.g/1000));return out}
function foList(){const X=sk(),out=[];Object.keys(X.d||{}).forEach(p=>{(X.d[p].foPl||[]).forEach((e,i)=>out.push({p,i,e}))});
 out.sort((a,b)=>pk(a.p,a.e.g==null?null:a.e.g/1000)-pk(b.p,b.e.g==null?null:b.e.g/1000));return out}
const foDot=(p,e)=>{if(e.dot)return e.dot;const Z=rd(ZK);if(!Z||!Array.isArray(Z.fo))return '';let z=null;if(e.k)z=Z.fo.find(x=>x.k===e.k);if(!z&&e.g!=null)z=Z.fo.find(x=>x.per===p&&x.w===e.t&&x.g===e.g);return z&&z.dot||''};
const hasSpk=()=>localStorage.getItem(spkKey())!=null;

/* pens(): id på Speaker-utvisningar så raderna kan hittas igen */
const _pens=pens;pens=function(){const r=_pens();try{if(r.src==='Speaker'){const L=spkArr().filter(e=>e.typ==='Utvisning');r.l.forEach((p,i)=>{if(L[i])p._id=L[i].id})}}catch(e){}return r};
const goalRef=g=>JSON.stringify({sp:g.sp&&g.sp.id!=null?g.sp.id:null,pi:g.pi?String(g.pi.id):null});
function pmOf(g){const s=g.sp;if(s&&((s.pos&&s.pos.length)||(s.neg&&s.neg.length)))return {pos:nums(s.pos),neg:nums(s.neg),src:'speaker'};
 if(g.pi)return {pos:nums(g.t?g.pi.b:g.pi.h),neg:nums(g.t?g.pi.h:g.pi.b),src:'paisen'};return {pos:[],neg:[],src:''}}

/* ---------- DOM-dekoration efter varje render ---------- */
const BTN=(kind,ref)=>'<button type="button" class="ovrEd np" data-k="'+kind+'" data-r="'+E(ref)+'">Ändra</button>';
function section(root,prefix){return [...root.querySelectorAll('h2')].find(h=>(h.textContent||'').replace('▾','').trim().startsWith(prefix))}
function bodyOf(h2){const n=h2&&h2.nextElementSibling;return n&&n.classList.contains('ovr-body')?n:null}
function addCol(table,cells){if(!table)return;const rows=[...table.rows];rows.forEach((r,i)=>{if(r.querySelector('.ovrEdTd'))return;const td=document.createElement(i===0&&r.querySelector('th')?'th':'td');td.className='ovrEdTd np';td.innerHTML=i===0?'':(cells[i-1]||'');r.appendChild(td)})}
let deco=false;
function decorate(){if(deco)return;deco=true;try{
 const m=$('m');if(!m)return;
 let h=section(m,'Mål'),b=bodyOf(h);
 if(b){const t=b.querySelector('table'),G=goals().filter(g=>pf(g.per)).slice().sort((a,c)=>pk(a.per,TS(a.tid))-pk(c.per,TS(c.tid)));
  if(t){const rows=[...t.rows].slice(1).filter(r=>!r.querySelector('td[colspan]'));addCol(t,rows.map((r,i)=>G[i]?BTN('goal',goalRef(G[i])):''))}
  b.insertAdjacentHTML('beforeend','<div class="bar np ovrAdd"><button type="button" class="sm" data-add="goal">+ Lägg till mål</button></div>')}
 h=section(m,'Utvisningar');b=bodyOf(h);
 if(b){const t=b.querySelector('table'),src=hasSpk();
  if(t&&src){const PE=pens().l.filter(p=>pf(p.per)).slice().sort((a,c)=>pk(a.per,a.s)-pk(c.per,c.s));const rows=[...t.rows].slice(1).filter(r=>!r.querySelector('td[colspan]'));
   addCol(t,rows.map((r,i)=>PE[i]&&PE[i]._id!=null?BTN('pen',PE[i]._id):''))}
  b.insertAdjacentHTML('beforeend','<div class="bar np ovrAdd"><button type="button" class="sm" data-add="pen">+ Lägg till utvisning</button>'+(src?'':'<span class="mut">Utvisningar från Klockan kan ändras först när Speaker-protokollet finns.</span>')+'</div>')}
 h=section(m,'Plus/minus');b=bodyOf(h);
 if(b){const G=goals().filter(g=>pf(g.per));
  b.insertAdjacentHTML('beforeend','<h3 class="ovrEdH">Plus/minus per mål</h3><table class="ovrEdT" id="ovrPmT"><tr><th>Tid</th><th>Lag</th><th>+ spelare</th><th>− spelare</th><th class="np"></th></tr>'+(G.map(g=>{const pm=pmOf(g);
   return '<tr>'+TM(g.per,g.tid)+'<td class="'+kc(g.t)+'"><span class="tl">'+E(teamN(g.t))+'</span></td><td>'+(pm.pos.length?E(pm.pos.map(n=>nm(g.t,n)).join(', ')):'<span class="mut">–</span>')+(pm.src==='paisen'?' <small class="mut">(från På isen)</small>':'')+'</td><td>'+(pm.neg.length?E(pm.neg.map(n=>nm(1-g.t,n)).join(', ')):'<span class="mut">–</span>')+'</td><td class="np ovrEdTd">'+BTN('pm',goalRef(g))+'</td></tr>'}).join('')||'<tr><td colspan=5 class="mut">Inga mål</td></tr>')+'</table>')}
 h=section(m,'Händelser (På isen)');b=bodyOf(h);
 if(b){const t=b.querySelector('table'),pa=rd(PKA),L=((pa&&pa.log)||[]).filter(e=>e.type!=='Mål'&&pf(NP(e.per))).slice().sort((a,c)=>pk(NP(a.per),TS(a.sp))-pk(NP(c.per),TS(c.sp)));
  if(t){const rows=[...t.rows].slice(1).filter(r=>!r.querySelector('td[colspan]'));addCol(t,rows.map((r,i)=>L[i]?BTN('pi',String(L[i].id))+(L[i].del?' <small class="mut">borttagen</small>':''):''))}
  b.insertAdjacentHTML('beforeend','<div class="bar np ovrAdd"><button type="button" class="sm" data-add="pi">+ Lägg till på isen-händelse</button></div>')}
 const SL=shotList().filter(x=>pf(x.p)),FL=foList().filter(x=>pf(x.p));
 const who=(t,e)=>(e.no==null||e.no==='')&&!e.name?'<span class="mut">Okänd</span>':E([e.no,e.name||pname(t,e.no)].filter(x=>x!=null&&x!=='').join('. '));
 const html='<h2>Skott och tekningar – protokoll <small class="mut">(från Skott och tekning)</small></h2>'+
  '<h3>Skott på mål</h3><table class="ovrEdT" id="ovrShotT"><tr><th>Tid</th><th>Lag</th><th>Skytt</th><th class="np"></th></tr>'+(SL.map(x=>'<tr>'+TM(plb(x.p),fmtG(x.e.g)||'–')+'<td class="'+kc(x.e.t)+'"><span class="tl">'+E(teamN(x.e.t))+'</span></td><td>'+who(x.e.t,x.e)+'</td><td class="np ovrEdTd">'+BTN('shot',x.p+'|'+x.i+'|'+(x.e.id||''))+'</td></tr>').join('')||'<tr><td colspan=4 class="mut">Inga skott registrerade</td></tr>')+'</table>'+
  '<div class="bar np ovrAdd"><button type="button" class="sm" data-add="shot">+ Lägg till skott</button></div>'+
  '<h3>Tekningar</h3><table class="ovrEdT" id="ovrFoT"><tr><th>Tid</th><th>Vinnande lag</th><th>Spelare</th><th>Tekningspunkt</th><th class="np"></th></tr>'+(FL.map(x=>'<tr>'+TM(plb(x.p),fmtG(x.e.g)||'–')+'<td class="'+kc(x.e.t)+'"><span class="tl">'+E(teamN(x.e.t))+'</span></td><td>'+who(x.e.t,x.e)+'</td><td>'+E(dotLab(foDot(x.p,x.e))||'–')+'</td><td class="np ovrEdTd">'+BTN('fo',x.p+'|'+x.i+'|'+(x.e.id||''))+'</td></tr>').join('')||'<tr><td colspan=5 class="mut">Inga tekningar registrerade</td></tr>')+'</table>'+
  '<div class="bar np ovrAdd"><button type="button" class="sm" data-add="fo">+ Lägg till tekning</button></div>';
 const hz=section(m,'Händelser (På isen)');
 if(hz)hz.insertAdjacentHTML('beforebegin',html);else m.insertAdjacentHTML('beforeend',html);
}catch(e){console.error('OVR redigera',e)}finally{deco=false}}
const _render=render;render=function(){const r=_render.apply(this,arguments);decorate();return r};

/* ---------- dialog ---------- */
let D_=null;
function ensureDlg(){if($('ovrEdDlg'))return;const d=document.createElement('div');d.id='ovrEdDlg';d.className='np';d.hidden=true;document.body.appendChild(d);
 d.addEventListener('click',e=>{if(e.target===d)closeDlg()});
 d.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.tagName!=='BUTTON')return;
  if(b.dataset.team!=null){readForm();const old=D_.t;D_.t=+b.dataset.team;if(old!==D_.t){D_.sc='';D_.a1='';D_.a2='';D_.no='';if(D_.kind==='goal'&&!D_.pmEdited){D_.pos=nums(D_.t?D_.b:D_.h);D_.neg=nums(D_.t?D_.h:D_.b);D_.posShown=D_.pos;D_.negShown=D_.neg}}paint()}
  else if(b.dataset.per){readForm();D_.per=b.dataset.per;paint()}
  else if(b.dataset.dot!=null){readForm();D_.dot=b.dataset.dot;paint()}
  else if(b.dataset.act==='save')saveDlg();else if(b.dataset.act==='cancel')closeDlg();else if(b.dataset.act==='del')delDlg()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&D_)closeDlg()})}
function closeDlg(){D_=null;const d=$('ovrEdDlg');if(d)d.hidden=true}
const teamBtns=t=>'<div class="ovrRow">'+[0,1].map(x=>'<button type="button" data-team="'+x+'" class="'+(x===t?'on':'')+'">'+E(teamN(x))+'</button>').join('')+'</div>';
const perBtns=cur=>{const L=PERL.includes(cur)||!cur?PERL:[...PERL,cur];return '<div class="ovrRow">'+L.map(x=>'<button type="button" data-per="'+x+'" class="'+(x===cur?'on':'')+'">'+plb(x)+'</button>').join('')+'</div>'};
const inp=(id,lab,v,ph)=>'<label class="ovrF"><span>'+lab+'</span><input id="'+id+'" value="'+E(v==null?'':v)+'" placeholder="'+E(ph||'')+'" autocomplete="off"></label>';
/* HOC-137: spelarna i Ändra-dialogernas dropdowns listas i nummerordning (1, 2, 7, 10, 21); spelare utan nummer sist. */
const noKey=p=>{const s=String(p&&p.no!=null?p.no:'').trim();const m=s.match(/\d+/);return m?parseInt(m[0],10):Infinity};
const byNo=(a,b)=>{const ka=noKey(a),kb=noKey(b);if(ka!==kb)return ka<kb?-1:1;return String(a&&a.no||'').localeCompare(String(b&&b.no||''),'sv',{numeric:true})};
function plSel(id,lab,t,no){const r=roster(t).slice().sort(byNo),has=r.some(p=>String(p.no)===String(no));
 return '<label class="ovrF"><span>'+lab+'</span><select id="'+id+'"><option value="">– ingen –</option>'+r.map(p=>'<option value="'+E(p.no)+'"'+(String(p.no)===String(no)?' selected':'')+'>'+E(p.no)+'. '+E(p.name||[p.first,p.last].filter(Boolean).join(' '))+'</option>').join('')+(no!=null&&no!==''&&!has?'<option value="'+E(no)+'" selected>'+E(no)+'.</option>':'')+'</select></label>'}
function plChecks(id,lab,t,sel){const r=roster(t).slice(),s=new Set(nums(sel));r.forEach(p=>s.delete(String(p.no)));const ss=nums(sel);
 return '<div class="ovrF ovrChk" data-chk="'+id+'"><span>'+lab+'</span><div>'+(r.map(p=>'<label><input type="checkbox" value="'+E(p.no)+'"'+(ss.includes(String(p.no))?' checked':'')+'>'+E(p.no)+'. '+E(p.name||'')+'</label>').join('')||'<span class="mut">Ingen laguppställning – skriv nummer nedan.</span>')+'</div><input class="ovrExtra" id="'+id+'x" value="'+E([...s].join(', '))+'" placeholder="Andra nr, t.ex. 4, 17" autocomplete="off"></div>'}
const chkVals=id=>{const box=document.querySelector('#ovrEdDlg [data-chk="'+id+'"]');if(!box)return null;const a=[...box.querySelectorAll('input[type=checkbox]:checked')].map(x=>x.value);const x=$(id+'x');if(x)String(x.value).split(/[,\s]+/).filter(Boolean).forEach(n=>{n=cleanNo(n);if(n&&!a.includes(n))a.push(n)});return a};
function paint(){ensureDlg();const d=$('ovrEdDlg'),x=D_;if(!x){d.hidden=true;return}
 const title={goal:'mål',pen:'utvisning',shot:'skott',fo:'tekning',pi:'på isen-händelse',pm:'plus/minus'}[x.kind];
 let h='<div class="ovrBox" role="dialog" aria-modal="true" aria-label="'+(x.isNew?'Lägg till ':'Ändra ')+title+'"><h3>'+(x.isNew?'Lägg till ':'Ändra ')+title+'</h3><div id="ovrErr" class="ovrErr" hidden></div>';
 if(x.kind==='pm'){const g=findGoal(x.ref);h+='<p class="mut">Mål '+(g?E((g.per||'')+' '+g.tid+' '+teamN(g.t)):'')+'</p>'}
 else{
  h+='<div class="ovrLab">Lag'+(x.kind==='fo'?' (vinnare)':'')+'</div>'+teamBtns(x.t);
  h+='<div class="ovrLab">Period</div>'+perBtns(x.per);
  h+='<div class="ovrGrid">'+inp('oeTid',x.kind==='shot'||x.kind==='fo'?'Matchtid i perioden (M:SS)':'Tid (M:SS)',x.tid,'t.ex. 12:34');
  if(x.kind==='goal'){h+=plSel('oeSc','Målskytt',x.t,x.sc)+plSel('oeA1','Assist 1',x.t,x.a1)+plSel('oeA2','Assist 2',x.t,x.a2);
   const PTs=['','EQ','PP','PP1','PP2','SH','SH1','EN','PS'];
   h+='<label class="ovrF"><span>Spelform</span><select id="oePt">'+PTs.concat(x.pt&&!PTs.includes(x.pt)?[x.pt]:[]).map(v=>'<option value="'+v+'"'+(v===(x.pt||'')?' selected':'')+'>'+(v||'– ej angiven –')+'</option>').join('')+'</select></label>'}
  if(x.kind==='pen'){h+=plSel('oePl','Spelare',x.t,x.no)+inp('oeMin','Minuter',x.min,'t.ex. 2 min')+inp('oePt','Orsak',x.pt,'t.ex. Tripping')}
  if(x.kind==='shot'||x.kind==='fo'){h+=plSel('oePl',x.kind==='fo'?'Spelare (vinnare)':'Skytt',x.t,x.no)}
  if(x.kind==='pi'){h+=inp('oeTyp','Händelse',x.typ,'t.ex. Utvisning')}
  h+='</div>';
  if(x.kind==='fo'){h+='<div class="ovrLab">Tekningspunkt</div><div class="ovrRow">'+DOTS.map(dd=>'<button type="button" data-dot="'+dd+'" class="'+(x.dot===dd?'on':'')+'">'+E(dotLab(dd))+'</button>').join('')+'<button type="button" data-dot="" class="'+(!x.dot?'on':'')+'">Ingen punkt</button></div>'}
  if(x.kind==='goal'){h+=plChecks('oeH','På isen '+teamN(0),0,x.h)+plChecks('oeB','På isen '+teamN(1),1,x.b);
   h+='<details class="ovrPm"'+(x.pmOpen?' open':'')+'><summary>Plus/minus (följer På isen om inget ändras här)</summary>'+plChecks('oePos','+ '+teamN(x.t),x.t,x.pos)+plChecks('oeNeg','− '+teamN(1-x.t),1-x.t,x.neg)+'</details>'}
  if(x.kind==='pi'){h+=plChecks('oeH','På isen '+teamN(0),0,x.h)+plChecks('oeB','På isen '+teamN(1),1,x.b)}
 }
 if(x.kind==='pm'){h+=plChecks('oePos','+ '+teamN(x.t)+' (fick plus)',x.t,x.pos)+plChecks('oeNeg','− '+teamN(1-x.t)+' (fick minus)',1-x.t,x.neg)+'<p class="mut">Plus/minus sparas i Speaker-protokollet och uppdaterar även spelarna på isen vid målet.</p>'}
 h+='<div class="ovrActs"><button type="button" class="pri" data-act="save">Spara</button><button type="button" data-act="cancel">Avbryt</button>'+(!x.isNew&&x.kind!=='pm'?'<button type="button" class="del" data-act="del">Ta bort</button>':'')+'</div></div>';
 d.innerHTML=h;d.hidden=false}
function readForm(){const x=D_;if(!x)return;const v=id=>{const e=$(id);return e?e.value:undefined};
 if(v('oeTid')!==undefined)x.tid=v('oeTid');
 if(x.kind==='goal'){x.sc=v('oeSc');x.a1=v('oeA1');x.a2=v('oeA2');x.pt=v('oePt');const h=chkVals('oeH'),b=chkVals('oeB');if(h)x.h=h;if(b)x.b=b;
  const det=document.querySelector('#ovrEdDlg details.ovrPm');
  if(det&&det.open){const p=chkVals('oePos'),n=chkVals('oeNeg');x.pmOpen=true;if(p&&!same(p,x.posShown)){x.pos=p;x.pmEdited=true}if(n&&!same(n,x.negShown)){x.neg=n;x.pmEdited=true}}
  if(!x.pmEdited){x.pos=nums(x.t?x.b:x.h);x.neg=nums(x.t?x.h:x.b)}
  x.posShown=x.pos;x.negShown=x.neg}
 if(x.kind==='pm'){const p=chkVals('oePos'),n=chkVals('oeNeg');if(p)x.pos=p;if(n)x.neg=n}
 if(x.kind==='pen'){x.no=v('oePl');x.min=v('oeMin');x.pt=v('oePt')}
 if(x.kind==='shot'||x.kind==='fo'){x.no=v('oePl')}
 if(x.kind==='pi'){x.typ=v('oeTyp');const h=chkVals('oeH'),b=chkVals('oeB');if(h)x.h=h;if(b)x.b=b}}
function err(m){const e=$('ovrErr');if(e){e.textContent=m;e.hidden=false}}

function findGoal(ref){const G=goals();return G.find(g=>(ref.sp!=null&&g.sp&&String(g.sp.id)===String(ref.sp))||(ref.sp==null&&ref.pi!=null&&g.pi&&String(g.pi.id)===String(ref.pi)))}
function openGoal(ref,kind){const g=findGoal(ref);if(!g)return;const s=g.sp,pi=g.pi,pm=pmOf(g);
 const h=pi?nums(pi.h):[],b=pi?nums(pi.b):[];
 const onPos=g.t?b:h,onNeg=g.t?h:b;
 const pmEdited=pm.src==='speaker'&&pi&&!(same(pm.pos,onPos)&&same(pm.neg,onNeg));
 D_={kind:kind||'goal',ref,isNew:false,t:g.t,per:g.per||'P1',tid:g.tid||'',sc:s&&s.sc&&s.sc.no!=null?String(s.sc.no):'',a1:s&&s.a1&&s.a1.no!=null?String(s.a1.no):'',a2:s&&s.a2&&s.a2.no!=null?String(s.a2.no):'',pt:s&&s.pt||'',h,b,pos:pm.pos,neg:pm.neg,pmOpen:kind==='pm',pmEdited:!!pmEdited,origT:g.t};
 D_.posShown=D_.pos;D_.negShown=D_.neg;paint()}
function openPen(id){const e=spkArr().find(x=>x.typ==='Utvisning'&&String(x.id)===String(id));if(!e)return;const L=LN(e);
 D_={kind:'pen',id:e.id,isNew:false,t:+e.lag,per:NP(e.per)||'P1',tid:e.tid||'',no:L.no==null?'':String(L.no),min:e.min||'',pt:e.pt||''};paint()}
function findSk(kind,ref){const [p,i,id]=ref.split('|'),X=sk(),key=kind==='fo'?'foPl':'sogPl',a=(X.d&&X.d[p]&&X.d[p][key])||[];let j=id?a.findIndex(e=>String(e.id)===id):-1;if(j<0&&a[+i])j=+i;return j<0?null:{X,p,i:j,e:a[j],key}}
function openSk(kind,ref){const f=findSk(kind,ref);if(!f)return;const e=f.e;D_={kind,ref,isNew:false,t:e.t===1?1:0,per:f.p,tid:fmtG(e.g),no:e.no==null?'':String(e.no),dot:kind==='fo'?foDot(f.p,e):''};paint()}
function openPi(id){const L=(pais().log||[]).find(e=>String(e.id)===String(id));if(!L)return;D_={kind:'pi',id:L.id,isNew:false,t:L.t===0||L.t===1?L.t:(/borta/i.test(L.team||'')?1:0),per:NP(L.per)||'P1',tid:L.sp||'',typ:L.type||'',h:nums(L.h),b:nums(L.b)};paint()}
function openNew(kind){const S0=rd(KEY),per=S0&&/^P\d$|^OT\d*$/.test(S0.period||'')?S0.period:'P1';
 D_={kind,isNew:true,t:0,per,tid:'',sc:'',a1:'',a2:'',pt:'',h:[],b:[],pos:[],neg:[],no:'',min:kind==='pen'?'2 min':'',typ:kind==='pi'?'Händelse':'',dot:'',pmEdited:false};paint()}

document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('.ovrEd, [data-add]');if(!b)return;
 if(b.dataset.add){openNew(b.dataset.add);return}
 const k=b.dataset.k,r=b.dataset.r;
 if(k==='goal'||k==='pm')openGoal(JSON.parse(r),k);else if(k==='pen')openPen(r);else if(k==='shot'||k==='fo')openSk(k,r);else if(k==='pi')openPi(r)});

/* ---------- spara ---------- */
function saveClock(S0){S0.v=Math.max(Date.now(),(S0.v||0)+1);wr(KEY,S0);try{new BroadcastChannel('matchklocka').postMessage(S0)}catch(e){}}
function recalcScores(){const S0=rd(KEY);if(!S0||!Array.isArray(S0.ev))return;const g=[0,0];S0.ev.filter(e=>e.typ==='Mål').slice().sort((a,b)=>(a.ts||0)-(b.ts||0)).forEach(e=>{if(e.del)return;if(e.t===0||e.t===1)g[e.t]++;e.sH=g[0];e.sA=g[1]});
 const PA=pais();let ch=0;(PA.log||[]).forEach(L=>{if(L.ev){const c=S0.ev.find(e=>String(e.id)===String(L.ev));if(c&&c.sH!=null&&L.csc!==c.sH+'–'+c.sA&&!c.del){L.csc=c.sH+'–'+c.sA;ch=1}}});if(ch)wr(PKA,PA);saveClock(S0)}
const plObj=(t,no)=>{no=cleanNo(no);return no==null?null:{no,name:pname(t,no)}};
function saveGoal(x,del){const P=spkArr(),PA=pais(),key=spkKey();PA.log=PA.log||[];let sp=null,pi=null,S0=rd(KEY),clockCh=false;
 if(!x.isNew){const g=findGoal(x.ref);if(!g){err('Målet finns inte längre.');return false}
  if(g.sp)sp=P.find(e=>e.typ==='Mål'&&String(e.id)===String(g.sp.id));
  if(g.pi)pi=PA.log.find(e=>String(e.id)===String(g.pi.id))}
 const evId=(sp&&sp.ev)||(pi&&pi.ev)||null,cev=evId&&S0&&Array.isArray(S0.ev)?S0.ev.find(e=>String(e.id)===String(evId)):null;
 if(del){if(sp)P.splice(P.indexOf(sp),1);
  if(pi){if(cev){pi.del=1}else PA.log.splice(PA.log.indexOf(pi),1)}
  if(cev&&!cev.del){cev.del=1;cev.delTs=Date.now();if(S0.goals&&(cev.t===0||cev.t===1))S0.goals[cev.t]=Math.max(0,(S0.goals[cev.t]|0)-1);clockCh=true}
  wr(key,P);wr(PKA,PA);if(clockCh){saveClock(S0);recalcScores()}return true}
 const t=x.t,tm=normTid(x.tid);
 if(sp){sp.lag=t;sp.per=perOut(x.per,sp.per);sp.tid=tm;sp.sc=plObj(t,x.sc);sp.a1=plObj(t,x.a1);sp.a2=plObj(t,x.a2);if(x.pt)sp.pt=x.pt;else if('pt' in sp)sp.pt=''}
 else{sp={id:Date.now(),typ:'Mål',lag:t,per:perOut(x.per,perSample(P)),tid:tm,sc:plObj(t,x.sc),a1:plObj(t,x.a1),a2:plObj(t,x.a2)};if(x.pt)sp.pt=x.pt;if(cev)sp.ev=cev.id;P.push(sp)}
 let pos=nums(x.pos),neg=nums(x.neg);
 if(x.kind==='goal'&&!x.pmEdited){pos=nums(t?x.b:x.h);neg=nums(t?x.h:x.b)}
 if(pos.length||neg.length||sp.pos||sp.neg){sp.pos=pos;sp.neg=neg}
 let H,B;
 if(x.kind==='pm'){H=t?neg:pos;B=t?pos:neg}else{H=nums(x.h);B=nums(x.b)}
 if(pi){pi.h=H;pi.b=B;pi.t=t;pi.team=teamN(t);if(x.kind!=='pm'){if(x.per&&NP(pi.per)!==x.per)pi.per=perOut(x.per,pi.per);if(tm&&pi.sp!==tm)pi.sp=tm}}
 else if(H.length||B.length){pi={id:Date.now()+Math.random(),type:'Mål',team:teamN(t),t,per:x.per,tid:'',sp:tm,ts:new Date().toLocaleTimeString('sv-SE'),h:H,b:B,man:1};if(cev){pi.ev=cev.id;pi.man=0}PA.log.push(pi)}
 if(cev&&!cev.del&&cev.t!==t){if(S0.goals){S0.goals[cev.t]=Math.max(0,(S0.goals[cev.t]|0)-1);S0.goals[t]=(S0.goals[t]|0)+1}cev.t=t;clockCh=true}
 wr(key,P);wr(PKA,PA);if(clockCh){saveClock(S0);recalcScores()}return true}
function savePen(x,del){const P=spkArr(),key=spkKey();
 if(x.isNew&&!del){P.push({id:Date.now(),typ:'Utvisning',lag:x.t,per:perOut(x.per,perSample(P)),tid:normTid(x.tid),pl:plObj(x.t,x.no),min:x.min||'',pt:x.pt||''});wr(key,P);return true}
 const e=P.find(y=>y.typ==='Utvisning'&&String(y.id)===String(x.id));if(!e){err('Utvisningen finns inte längre.');return false}
 if(del){P.splice(P.indexOf(e),1);wr(key,P);return true}
 e.lag=x.t;e.per=perOut(x.per,e.per);e.tid=normTid(x.tid);e.pl=plObj(x.t,x.no);e.min=x.min||'';e.pt=x.pt||'';
 if(e.ev&&!/#/.test(String(e.ev))){const S0=rd(KEY);const c=S0&&Array.isArray(S0.ev)?S0.ev.find(y=>String(y.id)===String(e.ev)):null;const n=cleanNo(x.no);
  if(c&&n!=null&&String(c.nr)!==String(n)){c.nr=String(n);saveClock(S0)}e.nr=n}
 wr(key,P);return true}
function adj(X,p,key,t,d){X.d[p]=X.d[p]||{sog:[0,0],pos:[0,0],fo:[0,0],foPl:[],sogPl:[]};const r=X.d[p];r[key]=Array.isArray(r[key])?r[key]:[0,0];r[key][t]=Math.max(0,(r[key][t]|0)+d)}
function zonFo(oldPer,oldE,newE,newPer,removed,X,isNew){const Z=rd(ZK);if(!Z)return;Z.fo=Z.fo||[];const fo=Z.fo;let j=-1;const e=oldE;
 if(!isNew){if(e.k){j=fo.findIndex(z=>z.k===e.k&&z.per===oldPer&&z.w===e.t);if(j<0)j=fo.findIndex(z=>z.k===e.k)}
  if(j<0&&e.g!=null&&e.g!=='')j=fo.findIndex(z=>z.per===oldPer&&z.w===e.t&&z.g===e.g);
  if(j<0){for(let i=fo.length-1;i>=0;i--)if(fo[i].per===oldPer&&fo[i].w===e.t){j=i;break}}}
 if(removed){if(j>=0)fo.splice(j,1)}else if(j>=0){const z=fo[j];z.w=newE.t;z.per=newPer;if(newE.g!=null)z.g=newE.g;z.dot=newE.dot||null}else fo.push({k:newE.k||null,per:newPer,w:newE.t,dot:newE.dot||null,g:newE.g,amb:newE.k?0:1});
 Z.foSeen=Z.foSeen||{};Object.keys(X.d||{}).forEach(p=>{Z.foSeen[p]=[((X.d[p]||{}).fo||[0,0])[0]|0,((X.d[p]||{}).fo||[0,0])[1]|0]});wr(ZK,Z)}
function saveSk(x,del){const kind=x.kind,cnt=kind==='fo'?'fo':'sog',lk=kind==='fo'?'foPl':'sogPl';let X,f=null;
 if(!x.isNew){f=findSk(kind,x.ref);if(!f){err('Posten finns inte längre.');return false}X=f.X}else X=sk();
 X.d=X.d||{};
 if(del){const old={t:f.e.t,g:f.e.g,k:f.e.k,dot:f.e.dot};X.d[f.p][f.key].splice(f.i,1);adj(X,f.p,cnt,f.e.t===1?1:0,-1);if(kind==='fo')zonFo(f.p,old,old,f.p,true,X);wr(XK,X);return true}
 const g=parseG(x.tid);if(g===undefined){err('Ogiltig tid. Ange M:SS, till exempel 12:34.');return false}
 if(x.isNew){const e={t:x.t,no:cleanNo(x.no),name:pname(x.t,cleanNo(x.no)),g:g,k:null,id:'ovr'+Date.now().toString(36)+Math.random().toString(36).slice(2,5)};if(kind==='fo'&&x.dot)e.dot=x.dot;
  X.d[x.per]=X.d[x.per]||{sog:[0,0],pos:[0,0],fo:[0,0],foPl:[],sogPl:[]};const r=X.d[x.per];r[lk]=r[lk]||[];r[lk].push(e);adj(X,x.per,cnt,x.t,1);
  if(kind==='fo')zonFo(x.per,{t:-1},e,x.per,false,X,true);wr(XK,X);return true}
 const e=f.e,old={t:e.t,g:e.g,k:e.k,dot:e.dot},oldPer=f.p,ot=e.t===1?1:0;
 e.t=x.t;e.g=g;e.no=cleanNo(x.no);e.name=e.no==null?'':(pname(x.t,e.no)||'');if(kind==='fo'){if(x.dot)e.dot=x.dot;else delete e.dot}
 if(x.per!==oldPer){X.d[oldPer][f.key].splice(f.i,1);X.d[x.per]=X.d[x.per]||{sog:[0,0],pos:[0,0],fo:[0,0],foPl:[],sogPl:[]};X.d[x.per][f.key]=X.d[x.per][f.key]||[];X.d[x.per][f.key].push(e);adj(X,oldPer,cnt,ot,-1);adj(X,x.per,cnt,x.t,1)}
 else if(ot!==x.t){adj(X,oldPer,cnt,ot,-1);adj(X,oldPer,cnt,x.t,1)}
 if(kind==='fo')zonFo(oldPer,old,e,x.per,false,X);
 wr(XK,X);return true}
function savePi(x,del){const PA=pais();PA.log=PA.log||[];
 if(x.isNew&&!del){PA.log.push({id:Date.now()+Math.random(),type:x.typ||'Händelse',team:teamN(x.t),t:x.t,per:x.per,tid:'',sp:normTid(x.tid),ts:new Date().toLocaleTimeString('sv-SE'),h:nums(x.h),b:nums(x.b),man:1});wr(PKA,PA);return true}
 const L=PA.log.find(e=>String(e.id)===String(x.id));if(!L){err('Händelsen finns inte längre.');return false}
 if(del){if(L.ev){L.del=1;L.ovrDel=1/* HOC-131: borttagen i OVR – På isen ska inte återställa den från klockan */}else PA.log.splice(PA.log.indexOf(L),1);wr(PKA,PA);return true}
 L.type=x.typ||L.type;L.t=x.t;L.team=teamN(x.t);if(NP(L.per)!==x.per)L.per=perOut(x.per,L.per);L.sp=normTid(x.tid);L.h=nums(x.h);L.b=nums(x.b);wr(PKA,PA);return true}
function saveDlg(){readForm();const x=D_;if(!x)return;
 if(!okTid(x.tid)){err('Ogiltig tid. Ange M:SS, till exempel 12:34.');return}
 let ok=false;try{
  if(x.kind==='goal'||x.kind==='pm')ok=saveGoal(x,false);else if(x.kind==='pen')ok=savePen(x,false);else if(x.kind==='shot'||x.kind==='fo')ok=saveSk(x,false);else if(x.kind==='pi')ok=savePi(x,false);
 }catch(e){console.error(e);err('Kunde inte spara: '+e.message);return}
 if(!ok)return;closeDlg();try{S=rd(KEY)||S}catch(e){}render()}
function delDlg(){const x=D_;if(!x)return;const title={goal:'målet',pen:'utvisningen',shot:'skottet',fo:'tekningen',pi:'händelsen'}[x.kind]||'posten';
 if(!confirm('Ta bort '+title+' ur protokollet?'))return;let ok=false;
 try{if(x.kind==='goal')ok=saveGoal(x,true);else if(x.kind==='pen')ok=savePen(x,true);else if(x.kind==='shot'||x.kind==='fo')ok=saveSk(x,true);else if(x.kind==='pi')ok=savePi(x,true)}catch(e){console.error(e);err('Kunde inte ta bort: '+e.message);return}
 if(!ok)return;closeDlg();try{S=rd(KEY)||S}catch(e){}render()}

const st=document.createElement('style');st.textContent=[
'.ovrEd{background:#2a2a2a;color:#fff;border:1px solid #FFB000;border-radius:7px;padding:6px 10px;font-size:13px;font-weight:700;cursor:pointer;white-space:nowrap}',
'td.ovrEdTd,th.ovrEdTd{width:1%;white-space:nowrap;vertical-align:middle}',
'.ovrAdd{margin:8px 0 4px}.ovrEdH{font-size:17px;margin:16px 0 6px}',
'#ovrEdDlg{position:fixed;inset:0;background:rgba(0,0,0,.65);z-index:9999;display:flex;align-items:flex-start;justify-content:center;overflow:auto;padding:20px 10px}',
'#ovrEdDlg[hidden]{display:none}',
'.ovrBox{background:#1b1b1b;color:#fff;border:1px solid #444;border-radius:12px;padding:16px 18px;width:min(720px,100%);box-shadow:0 10px 40px #000}',
'.ovrBox h3{margin:0 0 10px;font-size:22px}.ovrLab{font-size:13px;color:#aaa;font-weight:800;text-transform:uppercase;margin:10px 0 4px}',
'.ovrRow{display:flex;flex-wrap:wrap;gap:6px}.ovrRow button{background:#2a2a2a;color:#ddd;border:1px solid #444;border-radius:8px;padding:8px 12px;font-size:15px;font-weight:700;cursor:pointer}',
'.ovrRow button.on{background:#FFB000;color:#111;border-color:#c90}',
'.ovrGrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:8px 12px;margin-top:10px}',
'.ovrF{display:flex;flex-direction:column;gap:3px;font-size:13px;color:#aaa;font-weight:700}',
'.ovrF input,.ovrF select{background:#111;color:#fff;border:1px solid #444;border-radius:7px;padding:8px;font-size:16px}',
'.ovrChk{margin-top:10px}.ovrChk>div{display:flex;flex-wrap:wrap;gap:4px 10px;background:#111;border:1px solid #333;border-radius:7px;padding:6px;max-height:170px;overflow:auto}',
'.ovrChk label{color:#eee;font-weight:600;font-size:14px;display:inline-flex;gap:4px;align-items:center}',
'.ovrExtra{margin-top:4px}',
'.ovrActs{display:flex;gap:8px;margin-top:16px;flex-wrap:wrap}.ovrActs button{background:#2a2a2a;color:#fff;border:1px solid #555;border-radius:8px;padding:10px 18px;font-size:16px;font-weight:800;cursor:pointer}',
'.ovrActs button.pri{background:#FFB000;color:#111;border-color:#c90}.ovrActs button.del{margin-left:auto;border-color:#a33;color:#f99}',
'.ovrErr{background:#3a1010;border:1px solid #a33;color:#fbb;border-radius:7px;padding:6px 10px;margin-bottom:8px}',
'.ovrPm{margin-top:10px}.ovrPm summary{cursor:pointer;color:#FFB000;font-weight:700}',
'@media print{.ovrEd,.ovrAdd,td.ovrEdTd,th.ovrEdTd,#ovrEdDlg{display:none!important}}'
].join('\n');document.head.appendChild(st);
render();
})();
