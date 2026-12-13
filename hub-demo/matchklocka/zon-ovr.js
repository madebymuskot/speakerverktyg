/* OVR: Zon och innehav. Läser zon_v1 + skott_v1 (+ matchklocka_demo_state_v1 för lagnamn). Skriver ingenting. Följer OVR:s periodfilter (F). */
(()=>{const C=window.ZONCORE;if(!C)return;const el=document.getElementById('zonRep');if(!el)return;
const J=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}};
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
if(!document.getElementById('zonSt')){const st=document.createElement('style');st.id='zonSt';st.textContent='#zonRep table.num td:first-child,#zonRep table.num th:first-child{text-align:left}#zonRep .zb{display:inline-flex;justify-content:flex-end;gap:.4em;font-variant-numeric:tabular-nums;white-space:nowrap;text-align:right}#zonRep .zt{display:inline-block;min-width:3.6em;text-align:right}#zonRep .zp{display:inline-block;min-width:2.9em;text-align:right}#zonRep .zn{display:inline-block;min-width:2.5em;text-align:right;font-variant-numeric:tabular-nums}#zonRep svg.zfo{width:100%;max-width:640px;height:auto;display:block;margin:6px 0}#zonRep .zfo .zl{font-size:15px;fill:#555;font-weight:700}#zonRep .zfo .zv{font-size:17px;font-weight:800;font-variant-numeric:tabular-nums}#zonRep .zfo .z0{fill:#b00}#zonRep .zfo .z1{fill:#1f4fbf}#zonRep .zfo .zn2{font-size:14px;fill:#333;font-variant-numeric:tabular-nums}#zonRep .zleg{font-size:13px}#zonRep details.zdet{margin:4px 0 10px}@media print{#zonRep svg.zfo{max-width:520px;break-inside:avoid}#zonRep details.zdet{display:none}}';document.head.appendChild(st)}
const B=(t,p,bold)=>`<span class="zb"><span class="zt">${bold?'<b>'+t+'</b>':t}</span>${p==null?'':`<small class="mut zp">${p}</small>`}</span>`,N=(v,bold)=>`<span class="zn">${bold?'<b>'+v+'</b>':v}</span>`;
const mm=ms=>{const s=Math.round(ms/1000);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const pc=(a,b)=>b?Math.round(a*100/b)+'%':'–';
let last='';
function draw(){const Z=J('zon_v1'),X=J('skott_v1'),S=J('matchklocka_demo_state_v1');
 const tm=t=>(S&&(S.short&&S.short[t]||(t?S.away:S.home)))||(t?'Borta':'Hemma');
 const Fv=typeof F!=='undefined'?F:'Alla',PP=Fv==='Alla'?['P1','P2','P3','OT']:[Fv];
 const key=JSON.stringify([Z&&Z.acc,Z&&Z.fo,X&&X.d,Fv,tm(0),tm(1)]);if(key===last)return;last=key;
 if(!Z){el.innerHTML='<h2>Zoner</h2><p class="mut">Zonmodulen har ingen data för den här matchen.</p>';return}
 const R=C.report(Z,X,PP),zn={hd:'Försvarszon '+tm(0),nz:'Neutral zon',bd:'Försvarszon '+tm(1),u:'Ej markerad zon'};
 const used=PP.filter(p=>Z.acc[p]&&C.ZN.some(z=>Z.acc[p][z].some(v=>v>0)));
 const row=(lab,a,T)=>{const s=a[0]+a[1]+a[2];return `<tr><td>${esc(lab)}</td><td>${B(mm(s),pc(s,T),1)}</td><td>${B(mm(a[0]),pc(a[0],a[0]+a[1]))}</td><td>${B(mm(a[1]),pc(a[1],a[0]+a[1]))}</td><td class="mut">${B(mm(a[2]),'')}</td></tr>`};
 const tab=(lab,o)=>{const T=C.ZN.reduce((x,z)=>x+o[z][0]+o[z][1]+o[z][2],0);return `<h3>${esc(lab)}</h3><table class="num"><tr><th>Zon</th><th>Speltid (andel)</th><th>Innehav ${esc(tm(0))}</th><th>Innehav ${esc(tm(1))}</th><th>Inget/okänt innehav</th></tr>`+C.ZN.filter(z=>z!=='u'||o.u.some(v=>v>0)).map(z=>row(zn[z],o[z],T)).join('')+`<tr class="tot"><td>Totalt</td><td>${B(mm(T),'',1)}</td><td>${B(mm(C.ZN.reduce((x,z)=>x+o[z][0],0)),'')}</td><td>${B(mm(C.ZN.reduce((x,z)=>x+o[z][1],0)),'')}</td><td class="mut">${B(mm(C.ZN.reduce((x,z)=>x+o[z][2],0)),'')}</td></tr></table>`};
 let h='<h2>Zoner <small class="mut">(speltid m:ss, bara när klockan gick · innehav från Zon och innehav · % innehav = lagets andel av lagens innehav i zonen)</small></h2>';
 if(!used.length)h+='<p class="mut">Ingen zontid registrerad'+(Fv==='Alla'?'':' i '+esc(Fv))+'.</p>';
 else{if(PP.length>1)h+=tab('Hela matchen',R.tot);used.forEach(p=>h+=tab(p,R.per[p]))}
 const DN={c:'Mittpunkten',h1:'Försv.zon '+tm(0)+' – båssidan',h2:'Försv.zon '+tm(0)+' – bortre sidan',b1:'Försv.zon '+tm(1)+' – båssidan',b2:'Försv.zon '+tm(1)+' – bortre sidan',nh1:'Neutral vid '+tm(0)+'s blå – båssidan',nh2:'Neutral vid '+tm(0)+'s blå – bortre sidan',nb1:'Neutral vid '+tm(1)+'s blå – båssidan',nb2:'Neutral vid '+tm(1)+'s blå – bortre sidan',ospec:'Ingen punkt angiven'};
 const fot=(lab,o)=>{const ks=C.DOTS.concat(['ospec']).filter(k=>o[k]);if(!ks.length)return'';return `<h3>${esc(lab)}</h3><table class="num"><tr><th>Tekningspunkt</th><th>${esc(tm(0))}</th><th>${esc(tm(1))}</th><th>Totalt</th></tr>`+ks.map(k=>`<tr><td>${esc(DN[k])}</td><td>${N(o[k][0])}</td><td>${N(o[k][1])}</td><td>${N(o[k][0]+o[k][1],1)}</td></tr>`).join('')+'</table>'};
 /* Rink-karta: hemmalagets försvarszon till vänster, spelarbås nere (samma punkter som Zon-sidan). Vinstprocent per lag och antal tekningar per punkt. */
 const ab=t=>{const n=String(tm(t)).trim();return (n.split(/\s+/)[0]||n).slice(0,3).toUpperCase()};let A0=ab(0),A1=ab(1);if(A0===A1){A0+='1';A1+='2'}
 const DP={h1:[105,195],h2:[105,75],nh1:[235,195],nh2:[235,75],c:[300,135],nb1:[365,195],nb2:[365,75],b1:[495,195],b2:[495,75]};
 const pcts=v=>{const n=v[0]+v[1];if(!n)return null;const a=Math.round(v[0]*100/n);return [a,100-a,n]};
 const map=(lab,o)=>{const any=C.DOTS.some(k=>o[k]);if(!any&&!o.ospec)return'';
  let g='<svg viewBox="0 0 600 270" class="zfo" role="img" aria-label="Tekningar per punkt '+esc(lab)+'"><defs><clipPath id="zc'+esc(lab).replace(/\W/g,'')+'"><rect x="5" y="10" width="590" height="250" rx="70"/></clipPath></defs>';
  g+='<rect x="5" y="10" width="590" height="250" rx="70" fill="#fff"/><g clip-path="url(#zc'+esc(lab).replace(/\W/g,'')+')" fill="none">'+[[210,'#1f4fbf',6],[390,'#1f4fbf',6],[300,'#c00',3],[35,'#c00',2],[565,'#c00',2]].map(([x,c,w])=>`<line x1="${x}" y1="10" x2="${x}" y2="260" stroke="${c}" stroke-width="${w}" opacity=".45"/>`).join('')+'</g><rect x="5" y="10" width="590" height="250" rx="70" fill="none" stroke="#000" stroke-width="3"/>';
  g+=`<text x="105" y="140" class="zl" text-anchor="middle">${esc(A0)} försv.zon</text><text x="495" y="140" class="zl" text-anchor="middle">${esc(A1)} försv.zon</text><text x="300" y="255" class="zl" text-anchor="middle">spelarbås</text>`;
  C.DOTS.forEach(k=>{const [x,y]=DP[k],v=o[k]||[0,0],q=pcts(v);
   g+=`<circle cx="${x}" cy="${y}" r="${q?6:4}" fill="${q?'#c00':'#bbb'}"/>`;
   g+=q?`<text x="${x}" y="${y-28}" text-anchor="middle" class="zv"><tspan class="z0">${esc(A0)} ${q[0]}%</tspan></text><text x="${x}" y="${y-11}" text-anchor="middle" class="zv"><tspan class="z1">${esc(A1)} ${q[1]}%</tspan></text><text x="${x}" y="${y+24}" text-anchor="middle" class="zn2">${q[2]} st</text>`:`<text x="${x}" y="${y+22}" text-anchor="middle" class="zn2">–</text>`});
  g+='</svg>';
  const u=o.ospec;const det=fot(lab,o).replace(/^<h3>[^<]*<\/h3>/,'');
  return `<h3>${esc(lab)}</h3>${g}<p class="mut zleg">${esc(A0)} = ${esc(tm(0))} · ${esc(A1)} = ${esc(tm(1))} · % = vunna av tekningarna på punkten · st = antal tekningar${u?` · <b>Ingen punkt angiven:</b> ${esc(tm(0))} ${u[0]}, ${esc(tm(1))} ${u[1]} (ej med i kartan)`:''}</p>`+(det?`<details class="zdet"><summary>Visa som tabell</summary>${det}</details>`:'')};
 let f=(PP.length>1?map('Hela matchen',R.fo.tot):'')+PP.map(p=>map(p,R.fo.per[p]||{})).join('');
 h+='<h2>Tekningar per punkt <small class="mut">(vinnare från Skott och tekning, punkt från Zon och innehav)</small></h2>'+(f||'<p class="mut">Inga tekningar registrerade.</p>');
 /* HOC-93: bygg om bara när data ändrats, men behåll utfällda Visa som tabell över omritningen (annars fälls de ihop direkt av klick- och 2 s-omritningen). */
 const hk=()=>{const o=[];let hd='';Array.prototype.forEach.call(el.children,c=>{if(/^H[23]$/.test(c.tagName))hd=c.textContent;else if(c.tagName==='DETAILS'&&c.classList.contains('zdet')&&c.open)o.push(hd)});return o};
 const was=hk();el.innerHTML=h;
 if(was.length){let hd='';Array.prototype.forEach.call(el.children,c=>{if(/^H[23]$/.test(c.tagName))hd=c.textContent;else if(c.tagName==='DETAILS'&&c.classList.contains('zdet')&&was.indexOf(hd)>=0)c.open=true})}}
draw();setInterval(draw,2000);addEventListener('storage',e=>{if(e.key==='zon_v1'||e.key==='skott_v1')draw()});
document.addEventListener('click',()=>setTimeout(()=>{last='';draw()},50));
})();
