/* Utgångar – aktiva skärmar. Samma MK.state.outputs som tidigare i Klocka.
   Skriver inte hela klockläget (det får bara Klocka göra). Patchar outputs via /api/outputs,
   BroadcastChannel och, om Klocka körs i samma webbläsare, en sammanslagning som Klocka sedan sparar. */
(()=>{
const O=document.getElementById("outs");
if(!O||typeof MK==="undefined")return;
const NDI_KEY="jumboNdi";
let ndiStatusTxt="",ndiBusy=false;
const ndiProxy="";
const ndiDirect="";
const BC_NAME="matchklocka_demo";
let bc=null;try{bc=new BroadcastChannel(BC_NAME)}catch(e){}

function currentOutputs(){return Object.assign({},(MK.state&&MK.state.outputs)||{})}

function applyLocal(partial){
  if(!MK.state)return;
  MK.state.outputs=Object.assign({},MK.state.outputs||{},partial);
  MK.state.outputsTs=Date.now();
  if(typeof MK.emit==="function")MK.emit();
}

async function patchOutputs(partial){
  applyLocal(partial);
  try{if(bc)bc.postMessage({t:"outputs",outputs:MK.state.outputs,outputsTs:MK.state.outputsTs})}catch(e){}
  try{
    const r=await fetch("/api/outputs",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(partial),cache:"no-store"});
    if(r.ok){const j=await r.json();if(j&&j.outputs)applyLocal(j.outputs);return}
  }catch(e){}
}

async function ndiFetch(qs){return {ndi:{on:false,available:false,status:"Demo – ingen NDI"}}}
async function ndiPoll(){if(ndiBusy)return;ndiBusy=true;
  try{const j=await ndiFetch("");
    if(!j||!j.ndi){ndiStatusTxt=MK.outOn(NDI_KEY)?"Demo – ingen NDI":"Av";return}
    const n=j.ndi;ndiStatusTxt=n.status||(n.on||n.running?"Sänder":"Av");
    if(n.available===false)ndiStatusTxt=n.status||"NDI Runtime saknas – installera NDI Tools/Runtime från ndi.video"}
  finally{ndiBusy=false}}

O.innerHTML=MK.OUTPUTS.map(([k,n])=>`<label data-k="${k}"><input type="checkbox" data-k="${k}"><span>${n}</span></label>`).join("")
  +`<div id="ndiJumboStatus" style="margin-top:10px;font-size:14px;color:#aaa">NDI Jumbotron: …</div>`;
O.onchange=e=>{const k=e.target.dataset.k;if(!k)return;patchOutputs({[k]:!!e.target.checked});if(k===NDI_KEY){ndiStatusTxt=e.target.checked?"Startar …":"Stoppar …";ndiPoll()}};
const f=()=>{O.querySelectorAll("label").forEach(l=>{const on=MK.outOn(l.dataset.k),i=l.firstChild;if(i.checked!==on)i.checked=on;l.classList.toggle("off",!on);l.lastChild.textContent=MK.OUTPUTS.find(x=>x[0]===l.dataset.k)[1]+(on?"":" – AV")});
  const st=document.getElementById("ndiJumboStatus");if(st)st.textContent="NDI Jumbotron: "+(ndiStatusTxt||(MK.outOn(NDI_KEY)?"Startar …":"Av"))};
if(typeof MK.on==="function")MK.on(f);f();setInterval(f,500);setInterval(()=>{ndiPoll().catch(()=>{})},2500);ndiPoll().catch(()=>{});
if(bc)bc.addEventListener("message",ev=>{const m=ev.data;if(m&&m.t==="outputs"&&m.outputs){applyLocal(m.outputs);f()}});
})();
