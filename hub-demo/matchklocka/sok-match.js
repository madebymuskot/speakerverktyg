/* Sök match i Klockans startruta: lagnamn + datum mot Swehockey GamesByDate (All Games). */
(()=>{
if(window.SokMatch && window.SokMatch.__klocka) return;
const BASE='https://stats.swehockey.se';
const KEY='klocka_sok_lag_v1';
const $=id=>document.getElementById(id);
const ws=x=>String(x||'').replace(/\u00a0/g,' ').replace(/\s+/g,' ').trim();
function idag(){const d=new Date(),p=n=>String(n).padStart(2,'0');return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())}
function parseGames(html){
  const doc=new DOMParser().parseFromString(html,'text/html');
  const games=[]; let series='';
  for(const tr of doc.querySelectorAll('tr')){
    const tds=[...tr.querySelectorAll(':scope > td')];
    const a=tr.querySelector('a[href*="/ScheduleAndResults/"]');
    if(a && tds.length<4){series=ws(a.textContent);continue}
    if(tds.length<4) continue;
    const time=ws(tds[0].textContent), teams=ws(tds[1].textContent), arena=ws(tds[3].textContent);
    if(!teams || teams.indexOf(' - ')<0) continue;
    const ev=(String(tr.innerHTML).match(/\/Game\/(?:Events|LineUps)\/(\d+)/)||[])[1]||null;
    const i=teams.indexOf(' - '), home=ws(teams.slice(0,i)), away=ws(teams.slice(i+3));
    games.push({time,home,away,teams,series,arena,game_id:ev});
  }
  return games;
}
function sida(g,lag){
  const q=ws(lag).toLowerCase();
  const h=ws(g.home).toLowerCase(), a=ws(g.away).toLowerCase();
  const ih=h.indexOf(q)>=0, ia=a.indexOf(q)>=0;
  if(ih && !ia) return {tag:'Hemma', mot:'Hemma mot '+g.away, homeGame:true};
  if(ia && !ih) return {tag:'Borta', mot:'Borta mot '+g.home, homeGame:false};
  return {tag:'', mot:(g.home||'')+' – '+(g.away||''), homeGame:false};
}
function esc(s){return String(s||'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c])}

let cfg=null, wired=false;
function els(){
  return {
    form: (cfg&&cfg.form)||$('skSokForm'),
    lag: (cfg&&cfg.lag)||$('skSokLag'),
    datum: (cfg&&cfg.datum)||$('skSokDatum'),
    go: (cfg&&cfg.go)||$('skSokGo'),
    list: (cfg&&cfg.list)||$('skList'),
    status: (cfg&&cfg.status)||$('skListErr')
  };
}
function setStatus(t){
  const st=els().status;
  if(!st) return;
  if(t){st.hidden=false;st.textContent=t}else{st.hidden=true;st.textContent=''}
}
function prepare(){
  const e=els();
  if(e.datum && !e.datum.value) e.datum.value=idag();
  if(e.lag && !e.lag.value){
    try{e.lag.value=localStorage.getItem(KEY)||''}catch(err){}
  }
  if(e.list && !e.list.dataset.sokFilled){
    e.list.innerHTML='<div class="skEmpty">Sök på lagnamn för att se dagens matcher.</div>';
  }
  setStatus('');
}
function visa(lag, datum, games){
  const e=els();
  const list=e.list; if(!list) return;
  list.dataset.sokFilled='1';
  list.innerHTML='';
  if(!games.length){
    list.innerHTML='<div class="skEmpty">Inga matcher</div>';
    setStatus('Inga matcher registrerade för '+lag+' '+datum+'.');
    return;
  }
  setStatus('');
  const onPick=cfg && cfg.onPick;
  for(const g of games){
    const info=sida(g,lag);
    const b=document.createElement('button');
    b.type='button';
    b.className='skMatch'+(info.homeGame?'':' borta');
    const ok=!!g.game_id;
    if(!ok){b.disabled=true;b.setAttribute('aria-disabled','true')}
    else b.dataset.gid=g.game_id;
    const meta=document.createElement('span');
    meta.className='skMeta';
    meta.textContent=[g.time||'', info.tag].filter(Boolean).join(' · ');
    const teams=document.createElement('span');
    teams.textContent=(g.home||'')+' – '+(g.away||'');
    b.appendChild(meta);
    b.appendChild(teams);
    const rest=[g.series,g.arena].filter(Boolean).join(' · ');
    if(rest){
      const ser=document.createElement('span');
      ser.className='skSerie';
      ser.textContent=rest;
      b.appendChild(ser);
    }
    const nr=document.createElement('span');
    nr.className='skGid'+(ok?'':' saknas');
    nr.textContent=ok?g.game_id:'Saknas ännu';
    b.appendChild(nr);
    if(ok && typeof onPick==='function'){
      const picked=Object.assign({date:datum,lag:lag,homeGame:info.homeGame},g);
      b.addEventListener('click',()=>onPick(picked));
    }
    list.appendChild(b);
  }
}
async function sok(ev){
  if(ev) ev.preventDefault();
  const e=els();
  const lag=ws(e.lag && e.lag.value), datum=(e.datum && e.datum.value)||'';
  if(!lag){setStatus('Ange ett lagnamn, till exempel Rosvik IK.'); if(e.lag) e.lag.focus(); return}
  if(!datum){setStatus('Ange ett datum.'); return}
  try{localStorage.setItem(KEY,lag)}catch(err){}
  if(e.list){e.list.dataset.sokFilled='1';e.list.innerHTML='<div class="skEmpty">Hämtar matcher från Swehockey…</div>'}
  setStatus('');
  if(e.go) e.go.disabled=true;
  try{
    const r=await fetch(BASE+'/GamesByDate/'+datum+'/ByTime/null',{cache:'no-store'});
    if(!r.ok) throw new Error('HTTP '+r.status);
    const all=parseGames(await r.text());
    const q=lag.toLowerCase();
    visa(lag,datum,all.filter(g=>ws(g.teams).toLowerCase().indexOf(q)>=0));
  }catch(err){
    if(e.list) e.list.innerHTML='<div class="skEmpty">Kunde inte hämta matcher just nu.</div>';
    setStatus('Kunde inte hämta matcher från Swehockey'+(err&&err.message?' ('+err.message+')':'')+'.');
  }finally{if(e.go) e.go.disabled=false}
}
function mount(opts){
  cfg=opts||cfg||{};
  if(wired){prepare();return}
  const e=els();
  if(!e.form) return;
  wired=true;
  e.form.addEventListener('submit',sok);
  prepare();
}
window.SokMatch={
  __klocka:1,
  parseGames,
  idag,
  prepare,
  mount,
  sok
};
})();
