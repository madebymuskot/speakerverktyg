/* Admin: Spelarbilder (HOC-88) – uppladdning av hemmalagets spelarbilder på adminsidan. Bilderna ligger i localStorage-nyckeln speakerapp_lineup_fotos_demo_v1 (speglas mellan enheter av lansync) och visas i Speakers flik Spelare.
   Matchas mot Klockans laglista (hemmalaget) på tröjnummer. */
(function(){
/* Spelarbilder (HOC-88): filer namngivna efter tröjnummer (17.jpg, 17.png) eller en zip med sådana. Skalas till max 300 px (JPEG) och sparas som data-URL i localStorage.
   Allt sker i webbläsaren – ingen CDN, ingen server. Matchas mot laglistans nummer. */
(function(){'use strict';if(window.SPFOTO)return;
var KEY='speakerapp_lineup_fotos_demo_v1',MAXD=300,Q=0.85;
var norm=function(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'')};
var raw=null,cache=null;
function load(){var r=null;try{r=localStorage.getItem(KEY)}catch(e){}if(cache&&r===raw)return cache;raw=r;var o=null;try{o=JSON.parse(r)}catch(e){}if(!o||typeof o!=='object'||!o.photos||typeof o.photos!=='object')o={v:1,club:'',photos:{},ts:0};cache=o;return o}
function save(o){o.v=1;o.ts=Date.now();var s=JSON.stringify(o);localStorage.setItem(KEY,s);raw=s;cache=o}
function count(){return Object.keys(load().photos).length}
function teamIdx(names,club){var c=norm(club);if(!c)return -1;var nn=names.map(norm),i=nn.indexOf(c);if(i>=0)return i;for(i=0;i<nn.length;i++){if(nn[i]&&(nn[i].indexOf(c)>=0||c.indexOf(nn[i])>=0))return i}return -1}
function url(no,t,names){var o=load(),u=o.photos[String(parseInt(no,10))];if(!u)return null;var ix=teamIdx(names||[],o.club);return(ix<0?t===0:ix===t)?u:null}
var MIME={jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',webp:'image/webp',gif:'image/gif',heic:'image/heic',heif:'image/heif',avif:'image/avif',bmp:'image/bmp'};
function mimeOf(n){var m=/\.([a-z0-9]+)$/i.exec(n||'');return m?MIME[m[1].toLowerCase()]||null:null}
function numFromName(p){var b=String(p||'').split(/[\\/]/).pop().replace(/\.[^.]+$/,'');var m=/^\D*?(\d{1,2})\D*$/.exec(b);return m?String(+m[1]):null}
async function zipEntries(buf){var u=new Uint8Array(buf),dv=new DataView(buf),e=-1;
 for(var i=u.length-22;i>=Math.max(0,u.length-22-65535);i--){if(dv.getUint32(i,true)===0x06054b50){e=i;break}}
 if(e<0)throw new Error('inte en giltig zip-fil');
 var n=dv.getUint16(e+10,true),cd=dv.getUint32(e+16,true),out=new Map(),p=cd;
 if(n===0xFFFF||cd===0xFFFFFFFF)throw new Error('Zip64 stöds inte');
 for(var k=0;k<n;k++){if(p+46>u.length||dv.getUint32(p,true)!==0x02014b50)throw new Error('skadad zip-katalog');
  var method=dv.getUint16(p+10,true),csize=dv.getUint32(p+20,true),nl=dv.getUint16(p+28,true),xl=dv.getUint16(p+30,true),cl=dv.getUint16(p+32,true),lho=dv.getUint32(p+42,true);
  out.set(new TextDecoder().decode(u.subarray(p+46,p+46+nl)),{method:method,csize:csize,lho:lho});p+=46+nl+xl+cl}
 return{u:u,dv:dv,out:out}}
async function zipRead(z,name){var en=z.out.get(name);if(!en)return null;var u=z.u,dv=z.dv,h=en.lho;
 if(h+30>u.length||dv.getUint32(h,true)!==0x04034b50)throw new Error('skadad zip-fil');
 var start=h+30+dv.getUint16(h+26,true)+dv.getUint16(h+28,true),data=u.subarray(start,start+en.csize);
 if(en.method===0)return data;
 if(en.method===8){if(typeof DecompressionStream!=='function')throw new Error('webbläsaren kan inte packa upp zip – ladda upp bilderna direkt');
  var s=new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'));return new Uint8Array(await new Response(s).arrayBuffer())}
 throw new Error('okänd komprimering ('+en.method+')')}
async function scale(blob){var bmp=null;
 try{bmp=await createImageBitmap(blob,{imageOrientation:'from-image'})}catch(e){try{bmp=await createImageBitmap(blob)}catch(e2){bmp=null}}
 var closeUrl=null;
 if(!bmp){bmp=await new Promise(function(ok,no){var u=URL.createObjectURL(blob),im=new Image();closeUrl=u;im.onload=function(){ok(im)};im.onerror=function(){no(new Error('kunde inte läsa bilden'))};im.src=u})}
 var w=bmp.width||bmp.naturalWidth,h=bmp.height||bmp.naturalHeight;if(!w||!h)throw new Error('tom bild');
 var k=Math.min(1,MAXD/Math.max(w,h)),cw=Math.max(1,Math.round(w*k)),ch=Math.max(1,Math.round(h*k)),c=document.createElement('canvas');c.width=cw;c.height=ch;
 var g=c.getContext('2d');g.fillStyle='#202020';g.fillRect(0,0,cw,ch);g.imageSmoothingQuality='high';g.drawImage(bmp,0,0,cw,ch);
 if(bmp.close)bmp.close();if(closeUrl)URL.revokeObjectURL(closeUrl);
 return c.toDataURL('image/jpeg',Q)}
async function addFiles(list,club,prog){var res={ok:[],bad:[],skip:[]},items=[];
 for(var fi=0;fi<list.length;fi++){var f=list[fi],n=f.name||'';
  if(/\.zip$/i.test(n)||/zip/.test(f.type||'')){
   try{var z=await zipEntries(await f.arrayBuffer());
    for(var ent of z.out.keys()){if(/\/$/.test(ent)||/(^|\/)(__MACOSX\/|\._)/.test(ent)||!mimeOf(ent))continue;var d=await zipRead(z,ent);items.push({name:ent,blob:new Blob([d],{type:mimeOf(ent)})})}}
   catch(e){res.bad.push(n+': '+e.message)}}
  else if(mimeOf(n)||/^image\//.test(f.type||''))items.push({name:n,blob:f});else res.skip.push(n)}
 var o=load(),draft={v:1,club:o.club,photos:Object.assign({},o.photos),ts:o.ts},i=0;
 for(var it of items){i++;if(prog)prog(i,items.length);var no=numFromName(it.name);if(no==null){res.skip.push(it.name);continue}
  try{draft.photos[no]=await scale(it.blob);res.ok.push(no)}catch(e){res.bad.push(it.name+': '+e.message)}}
 if(res.ok.length){if(club)draft.club=club;save(draft)}
 return res}
function setClub(c){var o=load(),d={v:1,club:c,photos:o.photos,ts:o.ts};save(d)}
function remove(no){var o=load();if(!(String(no) in o.photos))return;var p=Object.assign({},o.photos);delete p[String(no)];save({v:1,club:o.club,photos:p,ts:o.ts})}
function clear(){var o=load();save({v:1,club:o.club,photos:{},ts:o.ts})}
var CSS='.spf{font-size:16px;color:#ddd}.spf .spfh{font-size:20px;font-weight:800;color:#fff;margin:0 0 6px}.spf .spfr{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin:6px 0}.spf .spfst{color:#bbb;font-size:14px}.spf .spfm{margin:8px 0;font-size:15px;color:#FFB000}.spf .spfm.ok{color:#7ddc7d}.spf .spfg{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0}.spf .spft{position:relative;width:78px;background:#151515;border:1px solid #333;border-radius:8px;padding:4px;text-align:center}.spf .spft img{width:70px;height:92px;object-fit:cover;border-radius:4px;display:block}.spf .spft b{display:block;font-size:16px;color:#fff}.spf .spft small{display:block;font-size:11px;color:#aaa;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.spf .spft.x{border-color:#AF2E32}.spf .spft button{position:absolute;right:2px;top:2px;width:22px;height:22px;padding:0;line-height:1;border-radius:11px;font-size:15px;background:#000a;color:#fff;border:1px solid #666}.spf select{font-size:16px}';
function panel(root,opt){
 if(!document.getElementById('spfCss')){var st=document.createElement('style');st.id='spfCss';st.textContent=CSS;document.head.appendChild(st)}
 root.innerHTML='<div class="spf"><div class="spfh">'+(opt.title||'Spelarbilder')+'</div><div style="color:#aaa;font-size:14px">Filer namngivna efter tröjnummer (17.jpg, 17.png …) eller en zip med sådana. Skalas till 300 px och sparas i den här webbläsaren.</div><div class="spfr"><button type="button" class="spfup">Ladda upp bilder eller zip…</button><input type="file" class="spffile" multiple accept="image/*,.zip,application/zip" hidden><span class="spfcl"></span><span class="spfst"></span></div><div class="spfm"></div><div class="spfg"></div><div class="spfr"><button type="button" class="spfclr">Ta bort alla bilder</button></div></div>';
 var q=function(c){return root.querySelector('.'+c)},btn=q('spfup'),fi=q('spffile'),st=q('spfst'),mm=q('spfm'),gg=q('spfg'),cl=q('spfcl'),clr=q('spfclr'),sel=null,last='';
 if(opt.clubs){sel=document.createElement('select');cl.appendChild(document.createTextNode('Bilderna gäller lag: '));cl.appendChild(sel);sel.onchange=function(){try{setClub(sel.value)}catch(e){}refresh()}}
 function names(){return opt.clubs?opt.clubs():[]}
 function curClub(){var o=load();if(sel)return sel.value||o.club;return opt.clubName?(opt.clubName()||o.club):o.club}
 function refresh(force){var o=load(),club=sel?(sel.value||o.club):(o.club||(opt.clubName&&opt.clubName())||''),R=opt.roster?opt.roster(club):[];
  var sg=o.ts+'|'+club+'|'+R.map(function(p){return p.no+p.name}).join(',')+'|'+(sel?names().join(','):'');if(!force&&sg===last)return;last=sg;
  if(sel){var nn=names(),keep=o.club||sel.value;sel.innerHTML='';nn.forEach(function(n){var op=document.createElement('option');op.textContent=n;op.value=n;sel.appendChild(op)});var ix=teamIdx(nn,keep);sel.value=nn[ix<0?0:ix]||''}
  else cl.textContent=club?'Bilderna gäller: '+club:'';
  var nos=Object.keys(o.photos).sort(function(a,b){return a-b}),inR=new Map(R.map(function(p){return[String(parseInt(p.no,10)),p.name]}));
  gg.innerHTML='';nos.forEach(function(n){var d=document.createElement('div');d.className='spft'+(R.length&&!inR.has(n)?' x':'');var im=document.createElement('img');im.src=o.photos[n];im.alt='';var b=document.createElement('b');b.textContent='#'+n;var s=document.createElement('small');s.textContent=inR.has(n)?inR.get(n):(R.length?'ej i laglistan':'');var x=document.createElement('button');x.type='button';x.textContent='×';x.title='Ta bort bild '+n;x.onclick=function(){remove(n);refresh(true);if(opt.onChange)opt.onChange()};d.appendChild(im);d.appendChild(b);d.appendChild(s);d.appendChild(x);gg.appendChild(d)});
  if(!nos.length){mm.className='spfm';mm.textContent=R.length?'Inga bilder uppladdade än – '+R.length+' spelare i laglistan saknar bild.':'Inga bilder uppladdade än.'}
  else if(!R.length){mm.className='spfm';mm.textContent=nos.length+' bilder sparade. Ingen laglista att jämföra med än.'}
  else{var miss=R.filter(function(p){return!o.photos[String(parseInt(p.no,10))]});
   if(!miss.length){mm.className='spfm ok';mm.textContent='Alla '+R.length+' spelare i laglistan har bild.'}
   else{mm.className='spfm';mm.textContent='Saknar bild ('+miss.length+' av '+R.length+'): '+miss.map(function(p){return'#'+parseInt(p.no,10)+' '+p.name}).join(' · ')}}
  clr.disabled=!nos.length}
 btn.onclick=function(){fi.value='';fi.click()};
 fi.onchange=async function(){var fl=[].slice.call(fi.files||[]);if(!fl.length)return;btn.disabled=true;st.style.color='#bbb';st.textContent='Läser in…';
  try{var r=await addFiles(fl,curClub(),function(i,n){st.textContent='Skalar bild '+i+' av '+n+'…'});
   st.style.color=r.bad.length?'#FF6B70':'#7ddc7d';st.textContent=r.ok.length+' bilder sparade'+(r.skip.length?' · '+r.skip.length+' hoppades över (inget nummer i filnamnet): '+r.skip.slice(0,4).join(', ')+(r.skip.length>4?' …':''):'')+(r.bad.length?' · fel: '+r.bad.join('; '):'')}
  catch(e){st.style.color='#FF6B70';st.textContent='Kunde inte spara: '+(e&&e.name==='QuotaExceededError'?'webbläsarens lagringsutrymme är fullt – ta bort bilder först.':e.message)}
  btn.disabled=false;refresh(true);if(opt.onChange)opt.onChange()};
 clr.onclick=function(){if(!confirm('Ta bort alla spelarbilder?'))return;clear();st.style.color='#bbb';st.textContent='Alla bilder borttagna.';refresh(true);if(opt.onChange)opt.onChange()};
 addEventListener('storage',function(e){if(e.key===KEY)refresh()});
 refresh(true);return{refresh:refresh}}
window.SPFOTO={key:KEY,load:load,save:save,count:count,url:url,teamIdx:teamIdx,addFiles:addFiles,remove:remove,clear:clear,panel:panel,numFromName:numFromName,setClub:setClub};
})();
/* Adminsidan (/admin på hubben, hub-demo/admin.html i demon): kortet läggs efter kortet Klocka. Laglistan läses ur Klockans state i localStorage (samma origo; på hubben speglas den av LAN-synken). */
var P=null,DEMO=/\/hub-demo\//.test(location.pathname),CKEYS=DEMO?['matchklocka_demo_state_v1','matchklocka_state_v1']:['matchklocka_state_v1','matchklocka_demo_state_v1'];
function rdClock(){for(var i=0;i<CKEYS.length;i++){try{var s=JSON.parse(localStorage.getItem(CKEYS[i]));if(s&&typeof s==='object')return s}catch(e){}}return null}
function mount(){
 if(document.getElementById('spfBox'))return;
 var kc=[].slice.call(document.querySelectorAll('.card>h2')).filter(function(h){return h.textContent.trim()==='Klocka'})[0];
 if(!kc)return;
 var nb=document.createElement('div');nb.className='card';nb.id='spfBox';
 var anchor=kc.parentElement,nx=anchor.nextElementSibling;if(nx&&nx.classList.contains('sub'))anchor=nx;
 anchor.after(nb);
 var names=function(){var S=rdClock()||{};return[(S.swName&&S.swName[0])||S.home||'',(S.swName&&S.swName[1])||S.away||'']};
 P=SPFOTO.panel(nb,{title:'Spelarbilder (hemmalaget) – laddas upp en gång per säsong',clubName:function(){return names()[0]},roster:function(club){var S=rdClock(),R=S&&S.rosters;if(!R||!R.length)return[];var ix=SPFOTO.teamIdx(names(),club);return(R[ix<0?0:ix]||[]).map(function(q){return{no:q.no,name:q.name}})}});
 setInterval(function(){if(P&&P.refresh)P.refresh()},3000);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);else mount();
})();
