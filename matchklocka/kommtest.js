/* Kommunikationstest i Klocka (kommtest.js). Snabbkoll: svarar varje ansluten enhet, och har den samma match laddad som Klockan?
   Knappen #kommtestb ber hubben pinga alla enheter (lansync.js → {t:'commtest'}); varje sida svarar med sin laddade match.
   Ändrar ingenting i matchdatan och kan köras när klockan går. Inga internetanrop. Resultatet loggas i hubbens systemlogg.
   I den statiska demon (ingen hubb) visas ett simulerat resultat. */
(()=>{
const $=id=>document.getElementById(id);
const esc=x=>String(x==null?'':x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const DEMO=!!window.__HUBDEMO_STUB;
let dlg=null,busy=false;
function css(){const st=document.createElement('style');st.textContent=
'#ktdlg{position:fixed;inset:0;z-index:2147482000;background:rgba(0,0,0,.72);display:flex;align-items:center;justify-content:center;padding:16px}'+
'#ktdlg .ktb{background:#151515;border:3px solid #AF2E32;border-radius:14px;padding:18px 22px;max-width:980px;width:96vw;max-height:90vh;overflow:auto;box-shadow:0 10px 40px #000;color:#fff;font-family:inherit}'+
'#ktdlg h2{margin:0 0 4px;font-size:24px}#ktdlg .kts{color:#bbb;font-size:14px;margin:0 0 10px}'+
'#ktdlg table{border-collapse:collapse;width:100%;font-size:16px}#ktdlg th{color:#999;font-weight:600;font-size:13px;text-align:left;padding:4px 8px;border-bottom:1px solid #333}#ktdlg td{padding:6px 8px;border-bottom:1px solid #262626;vertical-align:top}'+
'#ktdlg .kp{display:inline-block;min-width:96px;text-align:center;padding:3px 10px;border-radius:12px;font-weight:800;font-size:13px}#ktdlg .kp.ok{background:#1f6f3a}#ktdlg .kp.fel{background:#AF2E32}#ktdlg .kp.varning{background:#FFB000;color:#000}#ktdlg .kp.ingen{background:#555}'+
'#ktdlg .ktsum{font-size:18px;font-weight:800;margin:10px 0 4px}#ktdlg .ktbtn{margin-top:12px;text-align:right}#ktdlg .mut{color:#888;font-size:12px}#ktdlg td.n{white-space:nowrap}#ktdlg .kthub{margin:14px 0 0;padding-top:10px;border-top:1px solid #333;color:#bbb;font-size:14px}';
document.head.appendChild(st)}
function open(){if(!dlg){css();dlg=document.createElement('div');dlg.id='ktdlg';dlg.setAttribute('role','dialog');dlg.setAttribute('aria-modal','true');document.body.appendChild(dlg);
  dlg.addEventListener('mousedown',e=>{if(e.target===dlg)close()});
  dlg.addEventListener('click',e=>{const t=e.target;if(t.id==='ktagain')run();else if(t.id==='ktclose')close();else if(t.id==='ktpush'){try{if(typeof MK!=='undefined'&&MK.state){MK.state.matchPushSeq=(MK.state.matchPushSeq||0)+1;MK.state.matchPushAt=Date.now();MK.save();const m=$('ktpushMsg');if(m){const h=MK.state.home||'Hemma',a=MK.state.away||'Borta';m.textContent='Skickat till moduler ('+h+' – '+a+')';}}}catch(_){}}});
  addEventListener('keydown',e=>{if(dlg&&dlg.style.display!=='none'&&e.key==='Escape')close()})}
  dlg.style.display='flex'}
function close(){if(dlg)dlg.style.display='none';try{document.activeElement&&document.activeElement.blur()}catch(e){}}
const STAT={ok:'OK',fel:'FEL MATCH',varning:'KONTROLLERA',ingen:'INGEN KONTAKT'};
function matchTxt(m){if(!m)return '–';const lag=(m.home||m.away)?esc(m.home||'?')+' – '+esc(m.away||'?'):'';return (m.gid?'<b>'+esc(m.gid)+'</b>':'<span class="mut">inget nr</span>')+(lag?'<br><span class="mut">'+lag+'</span>':'')}
function hubLine(r){const h=r&&r.hubTid,tx=h&&(h.text||((h.datum||'')+(h.klockslag?(h.datum?', ':'')+h.klockslag:'')));return tx?'<div class="kthub" id="kthub">Hubbens systemtid: '+esc(tx)+'</div>':''}
function show(r,err){open();
  if(err){dlg.innerHTML='<div class="ktb"><h2>Kommunikationstest</h2><div class="ktsum" style="color:#ff6b70">'+esc(err)+'</div><div class="ktbtn" style="display:flex;gap:8px;align-items:center;justify-content:flex-end;flex-wrap:wrap"><span id="ktpushMsg" style="color:#FFB000;font-size:14px;font-weight:700;margin-right:auto"></span><button id="ktpush" type="button" style="font-size:14px;padding:4px 10px;background:#FFB000;color:#000;font-weight:800;border:0;border-radius:6px;cursor:pointer">Skicka match till moduler</button><button id="ktagain" style="font-size:14px;padding:4px 10px">Kör igen</button><button id="ktclose" style="font-size:14px;padding:4px 10px">Stäng</button></div>'+hubLine(r)+'</div>';return}
  const k=r.klocka,a=r.antal,list=r.enheter||[];
  const rows=list.map(e=>'<tr><td><b>'+esc(e.namn)+'</b>'+(e.sjalv?' <span class="mut">(denna enhet)</span>':'')+'<br><span class="mut">'+esc(e.enhet||'')+(e.ip?' · '+esc(e.ip):'')+'</span></td><td>'+matchTxt(e.match)+'</td><td class="n">'+(e.ms==null?'–':e.ms+' ms')+'</td><td><span class="kp '+esc(e.status)+'">'+(STAT[e.status]||esc(e.status))+'</span><br><span class="mut">'+esc(e.status==='ok'?'':e.text)+'</span></td></tr>').join('');
  const allOk=!a.fel&&!a.ingen&&!a.varning;
  dlg.innerHTML='<div class="ktb"><h2>Kommunikationstest</h2><p class="kts">'+list.length+' enhet'+(list.length===1?'':'er')+' · '+r.ms+' ms'+(DEMO?' · <b style="color:#FFB000">demo, simulerade svar</b>':'')+'</p>'+
   '<div>Klockans match: '+(k?matchTxt(k).replace('<br>',' &nbsp;'):'<span class="mut">ingen</span>')+'</div>'+
   '<div class="ktsum" style="color:'+(allOk?'#6fe08f':'#ffb000')+'">'+(allOk?'✓ Alla enheter svarar och har rätt match':a.ok+' OK'+(a.fel?' · '+a.fel+' fel match':'')+(a.varning?' · '+a.varning+' att kontrollera':'')+(a.ingen?' · '+a.ingen+' utan kontakt':''))+'</div>'+
   '<table><thead><tr><th>Enhet / modul</th><th>Laddad match</th><th>Svarstid</th><th>Status</th></tr></thead><tbody>'+(rows||'<tr><td colspan="4" class="mut">Inga enheter anslutna.</td></tr>')+'</tbody></table>'+
   '<p class="mut" style="margin-top:8px">Testet skickar bara en kontrollfråga via hubben – matchdata och klocka påverkas inte. Djupare kontroller finns i diagnostiken på serverskärmen.</p>'+
   '<div class="ktbtn" style="display:flex;gap:8px;align-items:center;justify-content:flex-end;flex-wrap:wrap"><span id="ktpushMsg" style="color:#FFB000;font-size:14px;font-weight:700;margin-right:auto"></span><button id="ktpush" type="button" style="font-size:14px;padding:4px 10px;background:#FFB000;color:#000;font-weight:800;border:0;border-radius:6px;cursor:pointer">Skicka match till moduler</button><button id="ktagain" style="font-size:14px;padding:4px 10px">Kör igen</button><button id="ktclose" style="font-size:14px;padding:4px 10px">Stäng</button></div>'+hubLine(r)+'</div>'}
function demo(cb){const s=(typeof MK!=='undefined'&&MK.state)||{},gid=String(s.gid||'1112977'),h=(typeof s.home==='string'&&s.home)||'Piteå HC',aw=(typeof s.away==='string'&&s.away&&s.away!=='Motståndare'&&s.away)||'Kalix HC',m={gid,home:h,away:aw};
  const E=(namn,enhet,ip,ms,st,mm,text,sj)=>({namn,enhet,ip,ms,status:st,match:mm,text:text||'',sjalv:!!sj});
  const list=[E('Klocka','iPad','192.168.1.20',4,'ok',m,'',1),E('Speaker','Mac','192.168.1.21',9,'ok',m),E('På isen (hemma)','iPad','192.168.1.22',12,'ok',m),E('På isen (borta)','iPad','192.168.1.23',14,'ok',m),
    E('Skott och tekning','iPad','192.168.1.24',11,'ok',m),E('Zon och innehav','iPad','192.168.1.25',10,'ok',m),E('OVR Rapport','Mac','192.168.1.26',8,'ok',m),
    E('Jumbotron','Windows','192.168.1.30',7,'ok',m),E('Domarskärm','Android','192.168.1.31',15,'ok',m),E('Utvisning (hemma)','Android','192.168.1.32',18,'fel',{gid:'1112950',home:'Piteå HC',away:'Brooklyn Tigers'},'Fel match: 1112950, Klocka har '+gid),
    E('Omklädningsrum','ChromeOS','192.168.1.33',null,'ingen',null,'Ingen kontakt (31 s tyst)')];
  const antal={ok:0,fel:0,varning:0,ingen:0};list.forEach(e=>antal[e.status]++);setTimeout(()=>cb({ms:212,klocka:m,enheter:list,antal}),350)}
function run(){if(busy)return;busy=true;const b=$('kommtestb');if(b){b.disabled=true;b.textContent='Testar…'}
  open();if(!dlg.innerHTML)dlg.innerHTML='<div class="ktb"><h2>Kommunikationstest</h2><p class="kts">Frågar alla enheter…</p></div>';
  const done=(r,err)=>{busy=false;if(b){b.disabled=false;b.textContent='Kommunikationstest'}show(r,err)};
  if(DEMO)return demo(done);
  if(!window.LANSYNC||!LANSYNC.commTest)return done(null,'Klockan är inte ansluten till hubben (öppna Klockan via hubbens adress).');
  LANSYNC.commTest(done)}
function bind(){const b=$('kommtestb');if(b&&!b.dataset.kt){b.dataset.kt=1;b.addEventListener('click',e=>{e.preventDefault();run();try{b.blur()}catch(_){}})}}
if(document.readyState==='loading')addEventListener('DOMContentLoaded',bind);else bind();
window.KOMMTEST={run,show};
})();
