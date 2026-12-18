/* Synliga modulversioner (HOC-65). Källa: modver.json och changelog.json, med inbakad kopia som reserv. */
(()=>{
if(window.ModVer&&window.ModVer.__ok)return;
const FALLBACK={"hub":"1.7.24","modules":{"klocka":{"name":"Klocka","v":"1.8.42"},"speaker":{"name":"Speaker","v":"1.9.9"},"speaker-fristaende":{"name":"Speaker fristående","v":"1.9.3"},"kommentator":{"name":"Kommentator","v":"1.2"},"paisen":{"name":"På isen","v":"1.9"},"skott":{"name":"Skott och tekning","v":"1.7"},"zon":{"name":"Zon och innehav","v":"1.6"},"ovr":{"name":"OVR Rapport","v":"1.10"},"resolume":{"name":"Resolume","v":"1.7"},"bas":{"name":"Båsskärm","v":"1.7"},"jumbotron":{"name":"Jumbotron","v":"1.5"},"tv":{"name":"TV-skärm","v":"1.3"},"ndi-scorebug":{"name":"NDI Scorebug","v":"1.3"},"ndi-mal":{"name":"NDI Mål","v":"1.2"},"ndi-utvisning":{"name":"NDI Utvisning","v":"1.3"},"domare":{"name":"Domarskärm","v":"1.7"},"omkladningsrum":{"name":"Omklädningsrum","v":"1.4"},"admin":{"name":"Admin","v":"1.5.1"},"server":{"name":"Serverskärm","v":"1.2"},"start":{"name":"Startsida","v":"1.1"},"publik":{"name":"Publik","v":"1.0"}},"pages":{"kontroll":"klocka","klocka":"klocka","speaker":"speaker","speaker-fristaende":"speaker-fristaende","kommentator":"kommentator","paisen":"paisen","skott":"skott","zon":"zon","ovr":"ovr","resolume":"resolume","bas":"bas","jumbotron":"jumbotron","jumbotron-forslag":"jumbotron","jumbotron-gammal":"jumbotron","tv":"tv","ndi-scorebug":"ndi-scorebug","ndi-mal":"ndi-mal","ndi-utvisning":"ndi-utvisning","domare":"domare","omkladningsrum":"omkladningsrum","admin":"admin","server":"server","index":"start","publik":"publik"}};
let DATA=FALLBACK, LOG={hub:[],modules:{}};
const appv=()=>String((typeof window!=='undefined'&&window.APPV)||'').trim();
function pageFile(){
  const path=(location.pathname||'/').replace(/\/+$/,'')||'/';
  const parts=path.split('/').filter(Boolean);
  let file=(parts[parts.length-1]||'index').replace(/\.html$/,'');
  if(file==='index'){
    const parent=parts.length>=2?parts[parts.length-2]:'';
    if(parent==='speaker')return 'speaker';
    if(parent==='publik')return 'publik';
    if(parent==='klocka')return 'klocka';
    if(parent==='hub-demo')return 'index';
    return 'index';
  }
  return file;
}
function moduleId(){
  const p=pageFile(), map=DATA.pages||{};
  return map[p]||p;
}
function info(){
  const id=moduleId();
  const m=(DATA.modules&&DATA.modules[id])||{name:id,v:'1.0'};
  return{id,name:m.name||id,ver:m.v||'1.0',hub:DATA.hub||'1.0',appv:appv()};
}
function hello(){
  const i=info();
  return{module:i.id,moduleName:i.name,ver:i.ver,appv:i.appv,hub:i.hub};
}
function label(i){
  i=i||info();
  const hub=i.hub?(' · hubb '+i.hub):'';
  return i.name+' v'+i.ver+hub;
}
function css(){
  if(document.getElementById('modverCss'))return;
  const st=document.createElement('style');
  st.id='modverCss';
  st.textContent=
    '.modver-badge{display:inline-flex;align-items:baseline;gap:6px;flex-wrap:wrap;font:400 11px/1.3 system-ui,Arial,sans-serif;color:#888;letter-spacing:.01em;cursor:pointer;user-select:none;-webkit-tap-highlight-color:transparent;border:0;background:none;padding:0;margin:0;vertical-align:middle}'+
    '.modver-badge:hover{color:#bbb}'+
    '.modver-badge .modver-appv{font-size:10px;color:#666;font-weight:400;letter-spacing:0}'+
    '#lanlamp .modver-badge{margin-left:4px}'+
    '#modverCorner{position:fixed;right:max(8px,env(safe-area-inset-right));bottom:max(8px,env(safe-area-inset-bottom));z-index:2147483000;padding:4px 6px;pointer-events:auto}'+
    '#modverDlg{position:fixed;inset:0;z-index:2147483601;display:flex;align-items:center;justify-content:center;padding:16px;box-sizing:border-box}'+
    '#modverDlg[hidden]{display:none}'+
    '#modverDlg .mvBack{position:absolute;inset:0;background:#000;opacity:.55}'+
    '#modverDlg .mvPanel{position:relative;width:min(560px,100%);max-height:min(80vh,640px);overflow:auto;background:#1a1a1a;color:#ddd;border:1px solid #444;border-radius:10px;padding:18px 18px 14px;box-sizing:border-box;font:15px/1.45 system-ui,Arial,sans-serif}'+
    '#modverDlg h2{margin:0 0 4px;font-size:18px;color:#fff}'+
    '#modverDlg .mvSub{color:#888;font-size:12px;margin:0 0 12px}'+
    '#modverDlg h3{margin:14px 0 6px;font-size:13px;color:#bbb;text-transform:uppercase;letter-spacing:.04em}'+
    '#modverDlg .mvItem{margin:0 0 8px;padding:8px 0;border-top:1px solid #333}'+
    '#modverDlg .mvItem b{color:#fff;margin-right:8px}'+
    '#modverDlg .mvItem .mvDate{color:#888;font-size:12px}'+
    '#modverDlg .mvItem p{margin:4px 0 0}'+
    '#modverDlg button{appearance:none;background:#222;color:#fff;border:1px solid #444;border-radius:8px;padding:6px 12px;font:600 14px system-ui,Arial,sans-serif;cursor:pointer}'+
    '@media print{.modver-badge,#modverCorner,#modverDlg{display:none!important}}';
  document.head.appendChild(st);
}
function entriesFor(id){
  const mods=LOG.modules||{};
  return{hub:LOG.hub||[],mod:mods[id]||[]};
}
function renderLog(i){
  i=i||info();
  const e=entriesFor(i.id);
  const item=arr=>arr.map(x=>'<div class="mvItem"><b>v'+esc(x.v)+'</b><span class="mvDate">'+esc(x.date||'')+'</span><p>'+esc(x.text||'')+'</p></div>').join('')||'<div class="mvItem"><p>Ingen historik ännu.</p></div>';
  return '<h2>Versionshistorik</h2><p class="mvSub">'+esc(label(i))+(i.appv?' · bygg '+esc(i.appv):'')+'</p>'+
    '<h3>'+esc(i.name)+'</h3>'+item(e.mod)+
    '<h3>Hubb</h3>'+item(e.hub)+
    '<div style="margin-top:14px"><button type="button" id="modverClose">Stäng</button></div>';
}
function esc(s){return String(s||'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}
function showLog(){
  css();
  let dlg=document.getElementById('modverDlg');
  if(!dlg){
    dlg=document.createElement('div');
    dlg.id='modverDlg';
    dlg.innerHTML='<div class="mvBack"></div><div class="mvPanel" role="dialog" aria-modal="true" aria-labelledby="modverTit"></div>';
    document.body.appendChild(dlg);
    dlg.querySelector('.mvBack').addEventListener('click',()=>dlg.hidden=true);
    dlg.addEventListener('click',e=>{if(e.target&&e.target.id==='modverClose')dlg.hidden=true});
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&dlg&&!dlg.hidden)dlg.hidden=true});
  }
  dlg.querySelector('.mvPanel').innerHTML=renderLog();
  dlg.hidden=false;
}
function makeBadge(){
  const i=info();
  const b=document.createElement('button');
  b.type='button';
  b.className='modver-badge';
  b.title=(i.appv?('Bygg '+i.appv+' · '):'')+'Visa versionshistorik';
  b.setAttribute('aria-label',label(i)+(i.appv?', bygg '+i.appv:'') );
  b.innerHTML=esc(label(i))+(i.appv?' <span class="modver-appv">'+esc(i.appv)+'</span>':'');
  b.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();showLog()});
  return b;
}
function place(){
  css();
  const i=info();
  const title=(i.appv?('Bygg '+i.appv+' · '):'')+'Visa versionshistorik';
  const html=esc(label(i))+(i.appv?' <span class="modver-appv">'+esc(i.appv)+'</span>':'');
  const existing=document.querySelectorAll('.modver-badge');
  /* skriv bara när texten ändrats: en omskrivning ger en ny DOM-ändring som väcker observern igen (oändlig loop i Chrome när synklampan monteras efter hörnbrickan) */
  existing.forEach(el=>{
    if(el.title!==title)el.title=title;
    if(el.dataset.mv!==html){el.dataset.mv=html;el.innerHTML=html}
  });
  const lamp=document.getElementById('lanlamp');
  if(existing.length){
    if(lamp&&!lamp.querySelector('.modver-badge')){
      const mv=Array.prototype.find.call(existing,e=>!e.classList.contains('modver-hubrel'));
      if(mv){
        lamp.appendChild(mv);
        const c=document.getElementById('modverCorner');
        if(c&&!c.firstChild)c.remove();
      }
    }
    return;
  }
  if(lamp){
    lamp.appendChild(makeBadge());
    return;
  }
  if(!document.body)return;
  let corner=document.getElementById('modverCorner');
  if(!corner){
    corner=document.createElement('div');
    corner.id='modverCorner';
    document.body.appendChild(corner);
  }
  if(!corner.querySelector('.modver-badge'))corner.appendChild(makeBadge());
}
function decorateHub(){
  const i=info();
  const hdr=document.getElementById('hdr');
  if(hdr&&/Hubb\s/.test(hdr.textContent||'')&&hdr.textContent.indexOf('Hubb '+i.hub)<0){
    /* admin sätter texten själv när data kommer; lämna en data-attr */
    hdr.dataset.hubRelease=i.hub;
  }
  if(i.id==='server'||i.id==='admin'){
    const h=document.querySelector('h1');
    if(h&&!h.querySelector('.modver-hubrel')){
      const s=document.createElement('span');
      s.className='modver-badge modver-hubrel';
      s.style.marginLeft='10px';
      s.style.fontWeight='400';
      s.textContent='Hubb '+i.hub;
      s.title=i.appv?('Bygg '+i.appv):('Hubb '+i.hub);
      s.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();showLog()});
      h.appendChild(s);
    }
  }
}
let booted=false, tries=0;
function boot(){
  if(!document.body){addEventListener('DOMContentLoaded',boot,{once:true});return}
  decorateHub();
  place();
  if(!booted){
    booted=true;
    const mo=new MutationObserver(()=>{if(document.getElementById('lanlamp')&&!document.querySelector('#lanlamp .modver-badge'))place()});
    try{mo.observe(document.body,{childList:true,subtree:true})}catch(e){}
    setInterval(()=>{if(tries++<20)place()},500);
  }
}
function jsonUrls(name){
  const out=[];
  const add=u=>{if(u&&out.indexOf(u)<0)out.push(u)};
  try{
    const sc=document.currentScript;
    if(sc&&sc.src)add(new URL(name,sc.src).href);
  }catch(e){}
  try{add(new URL(name,location.href).href)}catch(e){}
  try{add(new URL('../'+name,location.href).href)}catch(e){}
  add(name);add('../'+name);
  return out;
}
async function loadJson(name){
  for(const u of jsonUrls(name)){
    try{
      const r=await fetch(u,{cache:'no-store'});
      if(r.ok)return await r.json();
    }catch(e){}
  }
  return null;
}
async function refresh(){
  try{
    const j=await loadJson('modver.json');
    if(j&&j.hub&&j.modules)DATA=j;
  }catch(e){}
  try{
    const c=await loadJson('changelog.json');
    if(c)LOG=c;
  }catch(e){}
  boot();
}
window.ModVer={__ok:1,info,hello,label,boot,showLog,place,appv,refresh};
if(document.body)boot();else addEventListener('DOMContentLoaded',boot);
refresh();
})();
