/* Systemdiagnostik på serverskärmen (diag-ui.js). Fyller <div id="diagbox"> med knappen Kör diagnostik och resultatet per modul.
   Hubben kör kontrollerna (bridge/diagnostik.js) via POST /admin/diag (admin-PIN, bara lokalt nät); GET ger senaste resultat.
   Diagnostiken läser bara och testar anslutningar – den skriver aldrig i matchdatan. I den statiska demon visas ett simulerat resultat. */
(()=>{
const box=document.getElementById('diagbox');if(!box)return;
const DEMO=!!window.__HUBDEMO_STUB;
const esc=x=>String(x==null?'':x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const TF=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Stockholm',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
const st=document.createElement('style');st.textContent=
'#diagbox .dgctl{display:flex;flex-wrap:wrap;gap:12px;align-items:center;margin:4px 0 10px}#diagbox #dgsum{color:#bbb;font-size:15px}'+
'#diagbox table{border-collapse:collapse;width:100%;font-size:15px}#diagbox td{padding:5px 8px;border-bottom:1px solid #262626;vertical-align:top;color:#ddd}'+
'#diagbox tr.dgm td{background:#0f0f0f;color:#999;font-weight:700;font-size:12px;letter-spacing:.4px;text-transform:uppercase;padding-top:10px;border-bottom:1px solid #333}'+
'#diagbox .st{display:inline-block;min-width:78px;text-align:center;padding:3px 8px;border-radius:10px;font-weight:800;font-size:12px;color:#fff}#diagbox .st.ok{background:#1f6f3a}#diagbox .st.varning{background:#FFB000;color:#000}#diagbox .st.fel{background:#AF2E32}'+
'#diagbox tr.fel td{background:#2a0f10}#diagbox tr.varning td{background:#2a2200}#diagbox td.k{white-space:nowrap;font-weight:700;color:#fff}#diagbox td.s{white-space:nowrap;width:1%}'+
'#diagbox #dgbtn{border-color:#2e9e44}#diagbox #dgbtn:disabled{opacity:.6;cursor:wait}';
document.head.appendChild(st);
box.innerHTML='<h2>Systemdiagnostik</h2><div class="dgctl"><button id="dgbtn" type="button">Kör diagnostik</button><span id="dgsum">Inte körd sedan hubben startade.</span></div>'+
 '<table><tbody id="dgres"></tbody></table>'+
 '<div class="plh" style="margin-top:8px">Funktionstest av hela systemet: server, modulsidor, realtidskanal (alla anslutna enheter och deras match), utgångar/NDI, Swehockey, logg/disk och inställningar. Diagnostiken läser bara och testar anslutningar, och skriver aldrig i matchdatan. Den kan köras under match, men helst i en paus. Resultatet loggas i adminloggen (typ diagnostik). Swehockey testas från servern; Klocka-enheten går aldrig själv ut på internet.</div>';
const $=i=>document.getElementById(i),S={'ok':'OK','varning':'VARNING','fel':'FEL'};
function draw(r){if(!r||r.ingen||!r.resultat)return;let last='',h='';const a=r.antal||{};
  r.resultat.forEach(x=>{if(x.modul!==last){last=x.modul;h+='<tr class="dgm"><td colspan="3">'+esc(x.modul)+'</td></tr>'}
    h+='<tr class="'+esc(x.status)+'"><td class="s"><span class="st '+esc(x.status)+'">'+(S[x.status]||esc(x.status))+'</span></td><td class="k">'+esc(x.kontroll)+'</td><td>'+esc(x.text)+'</td></tr>'});
  $('dgres').innerHTML=h;
  $('dgsum').innerHTML='Körd '+TF.format(new Date(r.tid))+' (svensk tid) på '+(r.ms/1000).toFixed(1).replace('.',',')+' s · <b style="color:#6fe08f">'+(a.ok||0)+' OK</b> · <b style="color:#FFB000">'+(a.varning||0)+' varning'+((a.varning||0)===1?'':'ar')+'</b> · <b style="color:#ff6b70">'+(a.fel||0)+' fel</b>'+(r.klockanGar?' · <b style="color:#FFB000">klockan gick under testet</b>':'')+(r.demo?' · <b style="color:#FFB000">demo, simulerat resultat</b>':'')}
function running(){try{return !!(typeof MK!=='undefined'&&MK.state&&MK.state.clock&&MK.state.clock.running)}catch(e){return false}}
function fetchDiag(post){return fetch('/admin/diag',{method:post?'POST':'GET',cache:'no-store',credentials:'same-origin'}).then(r=>{if(r.status===401){location.reload();throw new Error('PIN krävs')}return r.json()})}
function demo(){let s={};try{s=MK.state||{}}catch(e){}const m=(s.home||'Piteå HC')+' – '+(s.away&&s.away!=='Motståndare'?s.away:'Kalix HC'),g=String(s.gid||'1112977'),run=running(),R=[];
  const a=(mo,k,st,t)=>R.push({modul:mo,kontroll:k,status:st,text:t});
  a('Hubben','Servern svarar','ok','/status svarar på 3 ms · version demo · igång 42 min');a('Hubben','Synkhubb (LAN)','ok','WebSocket /lan igång, puls varje sekund · 11 anslutningar');
  a('Klocka','Ansluten','ok','En Klocka ansluten, hörd för 1 s sedan');a('Klocka','Klockläge','ok','Läget går att läsa · match '+g+' · '+m);
  a('Klocka','Pågående match',run?'varning':'ok',run?'Klockan går. Diagnostiken skriver inget i matchdatan, men kör den helst i en paus.':'Klockan står still');
  [['Klocka','/matchklocka/kontroll.html',1],['Speaker','/speaker.html',1],['På isen','/matchklocka/paisen.html',1],['Skott och tekning','/matchklocka/skott.html',1],['Zon och innehav','/matchklocka/zon.html',1],['OVR Rapport','/matchklocka/ovr.html',1],['Jumbotron','/screens/jumbotron',0],['Domarskärm','/screens/domare',0],['Utvisning (hemma)','/screens/bas-hemma?lag=hemma',0],['Utvisning (borta)','/screens/bas-borta?lag=borta',0],['Omklädningsrum','/screens/omkladningsrum',0],['Serverskärm','/server',1],['Modulmeny','/',0],['Skärmmeny','/screens/',1]].forEach((p,i)=>a('Moduler',p[0],'ok',p[1]+(p[2]?' svarar (PIN-skyddad), skripten finns':' laddas med skript')+' · '+(3+i%4)+' ms'));
  a('Moduler','Gemensamma skript','ok','8 skript och stilmall laddas (lansync, clock, gameid-resolve m.fl.)');
  a('Realtidskanal','Svar från enheter','ok','11 av 11 svarade · svarstid 2–19 ms');
  [['Klocka',4],['Speaker',9],['På isen (hemma)',12],['På isen (borta)',14],['Skott och tekning',11],['Zon och innehav',10],['OVR Rapport',8],['Jumbotron',7],['Domarskärm',15],['Utvisning (hemma)',18],['Serverskärm',5]].forEach(e=>a('Enheter',e[0],'ok',e[1]+' ms · '+g+' · '+m));
  a('Enheter','Senast sedda','ok','11 anslutna · alla hörda senaste 8 s');
  a('Utgångar','CasparCG (TCP)','varning','Grafikdatorns port svarar inte (ECONNREFUSED) – grafiksystemet kanske inte är igång');a('Utgångar','Companion (OSC)','ok','UDP har ingen kvittens, kan inte testas utan att skicka');
  a('Utgångar','TV-utgång','ok','Av');a('Utgångar','NDI Jumbotron','ok','Av');
  a('Swehockey','Nåbarhet','ok','stats.swehockey.se svarar (212 ms) – matchhämtning fungerar');a('Swehockey','LF Arena-matchladdning','ok','aktuell.js svarade på 0,4 s · status ready');
  a('Logg och disk','Loggmapp','ok','Skrivbar · 1.2 MB i 9 filer, tak 500 MB, sparas 180 dagar');a('Logg och disk','Diskutrymme','ok','212 GB ledigt');
  a('Inställningar','Hubbens konfig','ok','config.json giltig · port 8787 · PIN satt');a('Inställningar','Mottagen utgångskonfig','ok','config.received.json giltig · 2 utgångar');
  a('Inställningar','Sparat synkläge','ok','lan-state.json giltig · 9 nycklar');a('Inställningar','Matchnummer-cache','ok','gameid_cache.json giltig');a('Inställningar','Sessionsnyckel','ok','session.secret finns');
  const n={ok:0,varning:0,fel:0};R.forEach(x=>n[x.status]++);
  return new Promise(res=>setTimeout(()=>res({ok:true,demo:true,tid:Date.now(),ms:1840,klockanGar:run,antal:n,resultat:R}),900))}
$('dgbtn').onclick=function(){const b=this;if(running()&&!confirm('Klockan går. Diagnostiken ändrar ingen matchdata, men kör den helst i en paus. Köra ändå?'))return;
  b.disabled=true;b.textContent='Kör diagnostik…';$('dgsum').textContent='Testar alla moduler…';
  (DEMO?demo():fetchDiag(true)).then(r=>{if(!r||!r.ok)throw new Error((r&&(r.fel||r.error))||'okänt fel');draw(r)})
   .catch(e=>{$('dgsum').innerHTML='<b style="color:#ff6b70">Diagnostiken kunde inte köras: '+esc(e.message)+'</b>'})
   .then(()=>{b.disabled=false;b.textContent='Kör diagnostik'})};
if(!DEMO)fetchDiag(false).then(draw).catch(()=>{});
})();
