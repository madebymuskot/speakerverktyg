/* Kedjetest på serverskärmen (kedjetest-ui.js). Fyller <div id="ktbox"> under Systemdiagnostiken.
   Hubben kör testet (bridge/kedjetest.js, API /admin/kedjetest – admin-PIN, bara lokalt nät). Varje enhet kör sin sida i en osynlig sandlåda
   (matchklocka/kedjetest.js), så riktig matchdata rörs aldrig. Knappen är spärrad när klockan går eller en match pågår. I demon visas en simulerad körning. */
(()=>{
const box=document.getElementById('ktbox');if(!box)return;
const DEMO=!!window.__HUBDEMO_STUB;
const esc=x=>String(x==null?'':x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const TF=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Stockholm',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}),DF=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Stockholm',day:'numeric',month:'short'});
const when=t=>{const d=new Date(t),n=new Date();return(DF.format(d)===DF.format(n)?'':DF.format(d)+' ')+TF.format(d)};
const S={'ok':'OK','varning':'VARNING','fel':'FEL'};
const st=document.createElement('style');st.textContent=
'#ktbox .ktctl{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin:4px 0 8px}#ktbox #ktsum{color:#bbb;font-size:15px}#ktbox #ktbtn{border-color:#FFB000}#ktbox #ktbtn:disabled{opacity:.45;cursor:not-allowed}'+
'#ktbox .sm{font-size:14px;padding:5px 10px;border-color:#555}#ktbox #ktspar{font-size:14px;color:#ffcf66;margin:2px 0 6px}#ktbox #ktspar.no{color:#ff8a8e}'+
'#ktbox .ktbar{height:12px;background:#222;border-radius:6px;overflow:hidden;margin:8px 0}#ktbox .ktbar i{display:block;height:100%;background:#FFB000;transition:width .4s}'+
'#ktbox .ktfas{font-weight:800;color:#fff}#ktbox .ktlive{font-size:13px;color:#aaa;margin-top:6px;line-height:1.45}'+
'#ktbox table{border-collapse:collapse;width:100%;font-size:14px}#ktbox td{padding:4px 7px;border-bottom:1px solid #262626;vertical-align:top;color:#ddd}#ktbox td.s{width:1%;white-space:nowrap}#ktbox td.k{white-space:nowrap;color:#fff;font-weight:700}#ktbox td.ms{white-space:nowrap;color:#888;text-align:right;width:1%}'+
'#ktbox .st{display:inline-block;min-width:70px;text-align:center;padding:2px 7px;border-radius:10px;font-weight:800;font-size:11px;color:#fff}#ktbox .st.ok{background:#1f6f3a}#ktbox .st.varning{background:#FFB000;color:#000}#ktbox .st.fel{background:#AF2E32}'+
'#ktbox tr.fel td{background:#2a0f10}#ktbox tr.varning td{background:#2a2200}#ktbox details{border:1px solid #2a2a2a;border-radius:8px;margin:6px 0;background:#101010}#ktbox summary{cursor:pointer;padding:8px 10px;font-weight:800;color:#fff;display:flex;gap:10px;align-items:center;flex-wrap:wrap}'+
'#ktbox summary small{color:#999;font-weight:600}#ktbox .ktwarn{background:#2a2200;border:1px solid #FFB000;color:#ffe2a0;border-radius:8px;padding:8px 12px;margin:8px 0;font-weight:700}#ktbox .ktej{color:#bbb;font-size:14px;margin:6px 0}#ktbox .ktej b{color:#fff}'+
'#kedlg{position:fixed;inset:0;z-index:2147483100;background:rgba(0,0,0,.72);display:flex;align-items:center;justify-content:center;padding:16px}#kedlg[hidden]{display:none}'+
'#kedlg .bx{background:#151515;border:2px solid #FFB000;border-radius:14px;max-width:640px;width:100%;padding:18px 20px;color:#ddd;font-size:15px;line-height:1.45;max-height:92vh;overflow:auto}#kedlg h3{margin:0 0 8px;color:#fff;font-size:20px}#kedlg ul{margin:6px 0 10px 18px;padding:0}#kedlg .row{display:flex;gap:10px;justify-content:flex-end;margin-top:14px;flex-wrap:wrap}#kedlg .go{border-color:#FFB000;background:#3a2a00}#kedlg .dev{color:#aaa;font-size:13px}';
document.head.appendChild(st);
box.innerHTML='<h2>Kedjetest (omfattande)</h2>'+
 '<div class="plh" style="margin:0 0 8px">Skickar märkta testhändelser genom hela kedjan – klockstart/stopp, mål, utvisning, skott, tekning, zon och innehav, periodslut och periodbyte – och kontrollerar att varje ansluten modul tar emot, visar och räknar rätt (Speaker, OVR, På isen, jumbotron, båsskärmar, domarskärm, NDI/TV, datafeed, logg, Swehockey, PIN). Allt körs i en osynlig sandlåda på varje enhet: ingen riktig statistik, logg, klocka eller skärm ändras, och allt kontrolleras efteråt. Kör bara före match eller efter nollställning – inte i onödan.</div>'+
 '<div class="ctl ktctl"><button id="ktbtn" type="button" disabled>Kedjetest (omfattande)</button><span id="ktsum">Hämtar status…</span></div>'+
 '<div id="ktspar"></div><div class="ktctl" id="ktexp" hidden><button class="sm" id="ktshow" type="button">Visa rapport</button><button class="sm" id="ktjson" type="button">Exportera JSON</button><button class="sm" id="kttxt" type="button">Exportera text</button></div>'+
 '<div id="ktrun" hidden><div class="ktfas" id="ktfas"></div><div class="ktbar"><i id="ktpb" style="width:0"></i></div><button id="ktstop" type="button" class="sm" style="border-color:#AF2E32">Avbryt test (återställer allt)</button><div class="ktlive" id="ktlive"></div></div>'+
 '<div id="ktres"></div>';
const dlg=document.createElement('div');dlg.id='kedlg';dlg.hidden=true;dlg.setAttribute('role','dialog');dlg.setAttribute('aria-modal','true');document.body.appendChild(dlg);
const $=i=>document.getElementById(i);let ST=null,poll=null,shown=null,wasRunning=false;
function api(path,post,body){if(DEMO)return demoApi(path,post,body);return fetch('/admin/kedjetest'+path,{method:post?'POST':'GET',cache:'no-store',credentials:'same-origin',headers:post?{'Content-Type':'application/json'}:{},body:post?JSON.stringify(body||{}):undefined})
  .then(r=>{if(r.status===401){location.reload();throw new Error('PIN krävs')}return r.json()})}
function drawStatus(s){ST=s;const b=$('ktbtn'),sp=$('ktspar');
  if(s.running){b.disabled=true;$('ktrun').hidden=false;const p=s.progress||{};$('ktfas').textContent='Pågår: '+(p.fas||'')+' …';$('ktpb').style.width=Math.max(3,p.pct||0)+'%';
    $('ktlive').innerHTML=(p.senaste||[]).map(r=>'<div><span class="st '+esc(r.status)+'">'+(S[r.status]||'')+'</span> '+esc(r.modul)+' · '+esc(r.kontroll)+': '+esc(String(r.text).slice(0,110))+'</div>').join('');
    $('ktsum').textContent='Kedjetest pågår sedan '+when(p.start)+' (svensk tid) · '+((p.antal&&p.antal.fel)||0)+' fel hittills';sp.textContent='';wasRunning=true;return}
  $('ktrun').hidden=true;const g=s.spar||{};b.disabled=!g.ok;
  sp.className=g.ok?'':'no';sp.innerHTML=g.ok?(g.match?'⚠ '+esc(g.match.text):''):'Spärrad: '+esc((g.skal||[]).join(' · '));
  const L=s.senaste;$('ktexp').hidden=!L;
  $('ktsum').innerHTML=L?'Senast körd '+esc(when(L.start))+' (svensk tid) · <b style="color:'+(L.status==='ok'?'#6fe08f':L.status==='fel'?'#ff6b70':'#FFB000')+'">'+esc(L.status==='ok'?'allt OK':L.status==='fel'?'fel hittades':L.status==='avbruten'?'avbruten':'varningar')+'</b> · '+L.antal.ok+' OK · '+L.antal.varning+' varning'+(L.antal.varning===1?'':'ar')+' · '+L.antal.fel+' fel'+(DEMO?' · <b style="color:#FFB000">demo, simulerat</b>':''):'Aldrig körd på den här hubben.';
  if(wasRunning){wasRunning=false;showReport('senaste')}}
function refresh(){return api('').then(drawStatus).catch(e=>{$('ktsum').textContent='Kunde inte hämta status: '+e.message})}
function schedule(){clearTimeout(poll);poll=setTimeout(()=>refresh().then(schedule,schedule),ST&&ST.running?500:3000)}
/* ---------- bekräftelse ---------- */
$('ktbtn').onclick=()=>{api('').then(s=>{drawStatus(s);if(!s.spar.ok)return;const D=s.enheter||[];
  dlg.innerHTML='<div class="bx"><h3>Starta kedjetest?</h3>'+
   (s.spar.match?'<div class="ktwarn">⚠ '+esc(s.spar.match.text)+'</div>':'')+
   '<div>Testet tar <b>'+esc(s.tidUngefar||'cirka 1 minut')+'</b>. Så här går det till:</div><ul>'+
   '<li>Alla anslutna skärmar och moduler visar en liten skylt <b>"Systemtest pågår"</b>. NDI- och TV-grafik visar ingen skylt.</li>'+
   '<li>Varje enhet öppnar sin egen sida i en osynlig sandlåda och kör testmatchen <b>KT Hemma – KT Borta</b>: klockstart och -stopp, mål, utvisning #17, skott, tekning, zon och innehav, periodslut och period 2.</li>'+
   '<li>Klockans riktiga läge, statistik, Speaker-protokoll, logg och utvisningar ändras inte. Inget skickas till TV-utgångarna, och tutan låter inte.</li>'+
   '<li>Efteråt jämförs allt med läget före testet. Du kan avbryta när som helst, och då återställs allt.</li></ul>'+
   '<div class="dev">'+D.length+' anslutna enheter: '+esc(D.map(x=>x.namn).join(', ')||'inga')+'</div>'+
   '<div class="row"><button type="button" id="ktno">Avbryt</button><button type="button" class="go" id="ktgo">Starta kedjetest</button></div></div>';
  dlg.hidden=false;$('ktno').onclick=()=>{dlg.hidden=true};$('ktgo').onclick=()=>{$('ktgo').disabled=true;api('',true,{bekrafta:true}).then(r=>{dlg.hidden=true;if(!r.ok){alert('Kedjetestet startade inte: '+(r.fel||'okänt fel'));refresh();return}$('ktres').innerHTML='';refresh().then(schedule)}).catch(e=>{dlg.hidden=true;alert('Kedjetestet startade inte: '+e.message)})};
  setTimeout(()=>{const g=$('ktno');g&&g.focus()},30)})};
dlg.addEventListener('keydown',e=>{if(e.key==='Escape')dlg.hidden=true});
$('ktstop').onclick=()=>{if(!confirm('Avbryta kedjetestet? Allt återställs.'))return;api('/avbryt',true).then(()=>refresh())};
/* ---------- rapport ---------- */
function showReport(id){(DEMO?demoReport():api('/rapport?id='+encodeURIComponent(id||'senaste'))).then(R=>{if(!R||R.ok===false){$('ktres').innerHTML='<div class="plh">Ingen rapport.</div>';return}shown=R;drawReport(R)})}
function drawReport(R){const by=new Map();R.rader.forEach(r=>{const k=r.modul;if(!by.has(k))by.set(k,[]);by.get(k).push(r)});
  let h='<h3 style="color:#fff;margin:12px 0 4px">Rapport '+esc(when(R.start))+' (svensk tid) · '+(R.ms/1000).toFixed(0)+' s · '+(R.enheter||[]).length+' enheter</h3>';
  if(R.status==='avbruten')h+='<div class="ktwarn">Testet avbröts – allt är återställt.</div>';
  if(R.match)h+='<div class="ktwarn">⚠ '+esc(R.match.text)+'</div>';
  const ej=(R.ejAnslutna||[]);if(ej.length)h+='<div class="ktej"><b>Ej anslutna – kunde inte testas:</b> '+esc(ej.filter(x=>!x.valfri).map(x=>x.namn).join(', ')||'–')+(ej.some(x=>x.valfri)?' · <span style="color:#888">valfria: '+esc(ej.filter(x=>x.valfri).map(x=>x.namn).join(', '))+'</span>':'')+'</div>';
  by.forEach((L,mod)=>{const a={ok:0,varning:0,fel:0};L.forEach(r=>a[r.status]++);const worst=a.fel?'fel':a.varning?'varning':'ok';const en=[...new Set(L.map(r=>r.enhet).filter(Boolean))].join(', ');
    h+='<details'+(worst!=='ok'?' open':'')+'><summary><span class="st '+worst+'">'+S[worst]+'</span>'+esc(mod)+' <small>'+a.ok+' OK'+(a.varning?' · '+a.varning+' varning':'')+(a.fel?' · '+a.fel+' fel':'')+(en?' · '+esc(en):'')+'</small></summary><table>'+
    L.map(r=>'<tr class="'+esc(r.status)+'"><td class="s"><span class="st '+esc(r.status)+'">'+(S[r.status]||'')+'</span></td><td class="k">'+esc(r.steg?r.steg+' · ':'')+esc(r.kontroll)+'</td><td>'+esc(r.text)+'</td><td class="ms">'+(r.ms!=null?esc(r.ms)+' ms':'')+'</td></tr>').join('')+'</table></details>'});
  if((R.ejAutomatiskt||[]).length)h+='<details><summary><span class="st varning">INFO</span>Testas inte automatiskt</summary><ul style="margin:4px 0 10px 28px;color:#bbb">'+R.ejAutomatiskt.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul></details>';
  $('ktres').innerHTML=h}
$('ktshow').onclick=()=>showReport('senaste');
const dl=(name,type,body)=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([body],{type}));a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)};
$('ktjson').onclick=()=>{if(DEMO)return demoReport().then(R=>dl('kedjetest_'+R.id+'.json','application/json',JSON.stringify(R,null,1)));location.href='/admin/kedjetest/rapport?id=senaste&dl=1'};
$('kttxt').onclick=()=>{if(DEMO)return demoReport().then(R=>dl('kedjetest_'+R.id+'.txt','text/plain',R.rader.map(r=>'['+r.status.toUpperCase()+'] '+r.modul+' / '+(r.steg?r.steg+' / ':'')+r.kontroll+': '+r.text).join('\r\n')));location.href='/admin/kedjetest/rapport?id=senaste&format=txt'};
/* ---------- demo: simulerad körning (ingen hubb) ---------- */
let DS={running:false,t0:0,last:null};
function mstate(){try{return MK.state||{}}catch(e){return{}}}
function dguard(){const s=mstate(),c=s.clock||{},full=((s.len&&s.len.P)||20)*60000,R=[];if(c.running)R.push('Klockan går – stoppa klockan först');else if(/^(P[1-9]|OT)$/.test(s.period||'P1')&&c.remain>0&&c.remain<full)R.push('Match pågår: '+s.period+' är startad och inte slut');else if(s.period==='PAUS')R.push('Match pågår: paus mellan perioder');
  const gid=String(s.gid||'1112977'),home=s.home||'Piteå HC',away=s.away&&s.away!=='Motståndare'?s.away:'Kalix HC';return{ok:!R.length,skal:R,match:{gid,home,away,text:'Match laddad i klockan: '+home+' – '+away+' ('+gid+'). Kom ihåg att nollställa matchen efter testet.'}}}
const DFAS=[[0,'Ögonblicksbild av hubbens läge',3],[600,'Kontaktar alla enheter',8],[2200,'Klocka kör testmatchen (start, stopp, mål, utvisning, periodslut)',18],[5200,'Skott och tekning, Zon och innehav, På isen registrerar testhändelser',38],[7600,'Alla moduler tar emot stegen och visar/räknar',55],[11600,'TV-utgång, datafeed och NDI (torrkörning)',76],[12300,'Loggen',82],[12700,'Swehockey och laguppställning (läsning)',86],[13400,'PIN och spärrar',92],[13900,'Återställer',97]];
function demoRows(){const R=[],a=(modul,enhet,steg,kontroll,status,text,ms)=>R.push({modul,enhet,steg,kontroll,status,text,ms:ms==null?null:ms});
  a('Hubben','','','Ögonblicksbild','ok','11 nycklar sparade före testet (klocka, Skott, Zon, På isen, Speaker …)');
  a('Klocka','','','Laddad match','varning',dguard().match.text);
  const E=[['Klocka','iPad 10.0.1.21',41],['Speaker','iPad 10.0.1.22',58],['Skott och tekning','iPad 10.0.1.23',37],['Zon och innehav','iPad 10.0.1.24',35],['På isen – hemma','iPhone 10.0.1.25',49],['På isen – borta','iPhone 10.0.1.26',52],['OVR Rapport','Mac 10.0.1.10',12],['Jumbotron','Mac 10.0.1.10',9],['Jumbotron (NDI)','Mac 10.0.1.10',8],['Utvisning (hemma)','Raspberry Pi 10.0.1.31',63],['Utvisning (borta)','Raspberry Pi 10.0.1.32',61],['Domarskärm','iPad 10.0.1.27',44],['Omklädningsrum','Raspberry Pi 10.0.1.33',66]];
  E.forEach(([m,e,ms])=>a(m,e,'','Kvittens','ok','Svarade på '+ms+' ms · sidan laddad isolerat på '+(ms*21)+' ms'+(/Skott|Zon|På isen|OVR/.test(m)?' · periodslut-lås finns':''),ms));
  const K='iPad 10.0.1.21';[['Testmatch laddad','Läge sparat','P1 20:00 · KT Hemma – KT Borta'],['Klocka start','Klockan går','Startad, 19:59 kvar'],['Klocka stopp','Klockan står','Stoppad på 19:59'],['Mål hemma','Ställning','Ställning 1–0'],['Mål hemma','Målhändelse','Mål i händelselistan (00:01)'],['Utvisning borta #17 (2 min)','Utvisning','#17 2 min, 2:00'],['Utvisning borta #17 (2 min)','Numerär','5 mot 4'],['Utvisningstiden räknar','Utvisningstid','#17 har 1:59 kvar'],['Skott på mål (Klocka)','Skott','Skott 1–0'],['Periodslut (P1 → paus)','Periodbyte','Klockan nådde 0:00 och gick till paus, nästa P2'],['Periodslut (P1 → paus)','Buzzer','Buzzern startade (inget ljud ut i testet)'],['Period 2 startad','Period','Period P2 · 19:59 (startad och stoppad)']].forEach(x=>a('Klocka',K,x[0],x[1],'ok',x[2]));
  a('Klocka',K,'','Svarstid','ok','Hela klockserien på 7420 ms (rundtur 7466 ms)',7466);
  a('Skott och tekning','iPad 10.0.1.23','','Skott registrerat','ok','SOG P1 1–0 · skytt 99 KT Testspelare');a('Skott och tekning','iPad 10.0.1.23','','Tekning registrerad','ok','Tekningar 0–1 (vinnare KT Tekning)');a('Skott och tekning','iPad 10.0.1.23','','Kvittens (grön knapp)','ok','Tekningsknappen blev grön');
  a('Zon och innehav','iPad 10.0.1.24','','Zontid','ok','Bortazon med hemmapuck 1,6 s');a('Zon och innehav','iPad 10.0.1.24','','Puckinnehav','ok','Hemma 1,6 s');
  a('På isen – hemma','iPhone 10.0.1.25','','Mål från Klocka loggat','ok','Målet kopplades till På isen-loggen (P1 00:01)');
  const V=[['Jumbotron','Mac 10.0.1.10',[['Testmatch laddad','Ställning','Visar 0–0'],['Testmatch laddad','Matchklocka','Visar 20:00 (läget 20:00)'],['Klockan går','Klockan räknar','19:58 → 19:57'],['Mål hemma','Ställning','Visar 1–0'],['Utvisning borta #17','Utvisning på jumbotron','Bortalaget: 17 1:59'],['Skott, tekning, zon och innehav','Skott (Klocka)','Skott hemma 1'],['Periodslut (lås + paus)','Paus visas','Visar PAUS · NÄSTA P2'],['Period 2 (upplåst)','Period','Visar P2']]],
    ['Utvisning (borta)','Raspberry Pi 10.0.1.32',[['Utvisning borta #17','Utvisningstid i båset','Visar: #17 1:59']]],['Utvisning (hemma)','Raspberry Pi 10.0.1.31',[['Utvisning borta #17','Utvisningstid i båset','Hemmabåset visar inte bortalagets utvisning (rätt)']]],
    ['Speaker','iPad 10.0.1.22',[['Mål hemma','Händelselogg (mål)','Målet från Klocka väntar på målskytt'],['Utvisning borta #17','Händelselogg (utvisning)','Mål + utvisning från Klocka väntar'],['Periodslut (lås + paus)','Periodslut-lås','Låst: "Slut period 1"'],['Period 2 (upplåst)','Upplåst i P2','Knapparna är upplåsta igen']]],
    ['OVR Rapport','Mac 10.0.1.10',[['Mål hemma','Mål i rapporten','1 mål i OVR'],['Utvisning borta #17','Utvisning i rapporten','1 utvisning i OVR'],['Skott, tekning, zon och innehav','Skott per spelare','99 KT Testspelare: 1 skott'],['Skott, tekning, zon och innehav','Tekningar','Tekning vunnen av 98 KT Tekning'],['Skott, tekning, zon och innehav','Zon och innehav','Zonrapport: Bortazon 100 % hemma'],['Periodslut (lås + paus)','Periodslut-lås','Låst: "Slut period 1"']]],
    ['Skott och tekning','iPad 10.0.1.23',[['Skott, tekning, zon och innehav','SOG','Visar 1 skott för hemma'],['Periodslut (lås + paus)','Periodslut-lås','Låst: "Slut period 1"'],['Period 2 (upplåst)','Upplåst i P2','Knapparna är upplåsta igen']]],
    ['Zon och innehav','iPad 10.0.1.24',[['Periodslut (lås + paus)','Periodslut-lås','Låst: "Slut period 1"'],['Periodslut (lås + paus)','Pausklocka','Paus: PAUS 17:59 – nästa P2']]],
    ['Domarskärm','iPad 10.0.1.27',[['Utvisning borta #17','Utvisning på domarskärmen','Visar: KT Borta #17 2 min']]],['Omklädningsrum','Raspberry Pi 10.0.1.33',[['Testmatch laddad','Matchklocka','Visar 20:00 (läget 20:00)'],['Periodslut (lås + paus)','Paus visas','Visar PAUS']]]];
  V.forEach(([m,e,L])=>{L.forEach(x=>a(m,e,x[0],x[1],'ok',x[2]));a(m,e,'','Svarstid','ok','8 steg på 9'+String(m.length%9)+'40 ms',null)});
  a('TV-utgång','','','Händelser från Klocka','ok','Klocka skickade 7 händelser: clockStart, clockStop, goalHome, penaltyAdded, periodEnd');a('TV-utgång','','','Kopplingar (torrkörning)','ok','12 utskick skulle ha gått till 2 utgångar – inget skickades i testet');
  a('Datafeed','','','Feed-JSON','ok','Feeden byggs rätt: KTH 1–0 KTB, period PAUS, klocka 17:59 · datafeed av');a('NDI Jumbotron','','','Sändare','ok','Sänder (Matchklocka Jumbotron) · 1 mottagare');
  a('Logg','','','Skriva och läsa','ok','Testposten skrevs i dagens loggfil och gick att läsa tillbaka');a('Logg','','','Matchhändelser','ok','Testposter är märkta (typ kedjetest) och syns inte bland matchhändelserna');
  a('Swehockey','','','Dagens matcher','ok','1 Piteå-matcher idag hämtade (318 ms)',318);a('Swehockey','','','Laguppställning 1112977','ok','Piteå HC 21 spelare · Kalix HC 21 spelare (402 ms, bara läst)',402);
  a('PIN','','','Admin-API utan inloggning','ok','Nekas (401) – kedjetest och diagnostik kräver admin-PIN');a('PIN','','','Operatörssida utan inloggning','ok','Skickas till inloggningen (/login)');a('Spärrar','','','Bara Klocka skriver klockan','ok','Hubben avvisar klockläge från andra sidor än Klocka');
  a('Enheter','','','Sandlådor borttagna','ok','13 av 13 enheter bekräftade · ingen testdata i enheternas riktiga lagring');a('Hubben','','','Hubbens läge','ok','Identiskt med ögonblicksbilden – inga testhändelser i statistik, klocka, utvisningar eller Speaker');a('Klocka','','','Klockläge efter','ok','P1 · 0–0 · klockan står – exakt som före testet');a('Klocka','','','Påminnelse','varning',dguard().match.text);
  return R}
function demoReport(){if(DS.last)return Promise.resolve(DS.last);const t=Date.now()-3600e3;return Promise.resolve(mkDemo(t))}
function mkDemo(t){const rows=demoRows(),an={ok:0,varning:0,fel:0};rows.forEach(r=>an[r.status]++);
  return{ok:true,id:'ktdemo',start:t,slut:t+14200,ms:14200,status:an.fel?'fel':'varningar',antal:an,match:dguard().match,rader:rows,enheter:new Array(13).fill(0).map((x,i)=>({namn:'enhet '+i})),ejAnslutna:[{namn:'NDI scorebug',valfri:true},{namn:'NDI målgrafik',valfri:true},{namn:'NDI utvisningsgrafik',valfri:true},{namn:'TV-grafik',valfri:true}],
    ejAutomatiskt:['Att ljudet/tutan faktiskt hörs (spelas aldrig i testet – bara att den skulle ha ljudit)','Att TV-utgångarna och datafeeden tar emot – kopplingarna torrkörs, inget skickas','Att NDI-bilden syns i mottagaren (vMix/OBS)','Fysiska skärmar: rätt plats, ljusstyrka och helskärm','Tryck och scroll på pekskärm','Fristående Speaker och KommentatorApp (ingen LAN-synk)','Manus-bilder (sparas lokalt per enhet)'],demo:true}}
function demoApi(path,post){const g=dguard();
  if(path==='/avbryt'){DS.running=false;DS.last=mkDemo(DS.t0);DS.last.status='avbruten';return Promise.resolve({ok:true})}
  if(post&&!path){if(!g.ok)return Promise.resolve({ok:false,fel:g.skal.join(' · ')});DS.running=true;DS.t0=Date.now();return Promise.resolve({ok:true,id:'ktdemo'})}
  const el=Date.now()-DS.t0;if(DS.running&&el>14200){DS.running=false;DS.last=mkDemo(DS.t0)}
  const rows=demoRows();let f=DFAS[0];DFAS.forEach(x=>{if(el>=x[0])f=x});const n=Math.min(rows.length,Math.floor(rows.length*el/14200));
  const L=DS.last||mkDemo(Date.now()-3600e3);
  return Promise.resolve({ok:true,running:DS.running,progress:DS.running?{id:'ktdemo',fas:f[1],pct:f[2],start:DS.t0,antal:{ok:n,varning:1,fel:0},senaste:rows.slice(Math.max(0,n-5),n)}:null,spar:DS.running?{ok:false,skal:['Ett kedjetest pågår redan']}:g,
    enheter:['Klocka','Speaker','Skott och tekning','Zon och innehav','På isen (hemma)','På isen (borta)','OVR Rapport','Jumbotron','Jumbotron (NDI)','Utvisning (hemma)','Utvisning (borta)','Domarskärm','Omklädningsrum','Serverskärm'].map(namn=>({namn})),tidUngefar:'cirka 1 minut (demon: 15 s)',senaste:{id:L.id,start:L.start,status:L.status,antal:L.antal,match:L.match}})}
refresh().then(schedule,schedule);
})();
