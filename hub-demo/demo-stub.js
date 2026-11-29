/* Visningsversion: inga anrop till Swehockey, NDI-hjälpare eller LAN-hubb. */
(()=>{
if(window.__HUBDEMO_STUB)return;window.__HUBDEMO_STUB=1;
const raw=window.fetch.bind(window);
window.fetch=function(input,init){
  const url=String((input&&input.url)||input||'');
  if(/version\.json/i.test(url))return raw(input,init);
  if(/stats\.swehockey\.se|\/api\/ndi|127\.0\.0\.1|localhost:\d+/i.test(url)){
    const html=/swehockey\.se/i.test(url);
    return Promise.resolve(new Response(html?'':'{}',{status:200,headers:{'Content-Type':html?'text/html;charset=utf-8':'application/json'}}));
  }
  const js=b=>Promise.resolve(new Response(JSON.stringify(b),{status:200,headers:{'Content-Type':'application/json'}}));
  if(/\/api\/outputs/i.test(url)){
    window.__HUBDEMO_OUT=window.__HUBDEMO_OUT||{};
    const method=String((init&&init.method)||'GET').toUpperCase();
    if(method==='POST'&&init&&init.body){try{Object.assign(window.__HUBDEMO_OUT,JSON.parse(init.body))}catch(e){}}
    return js({ok:true,outputs:window.__HUBDEMO_OUT});
  }
  if(/\/config(\?|$)/i.test(url)){
    window.__HUBDEMO_CFG=window.__HUBDEMO_CFG||{outputs:[],events:{},feed:{on:false}};
    const method=String((init&&init.method)||'GET').toUpperCase();
    if(method==='POST'&&init&&init.body){try{Object.assign(window.__HUBDEMO_CFG,JSON.parse(init.body))}catch(e){}}
    return js(Object.assign({ok:true},window.__HUBDEMO_CFG));
  }
  if(/\/api\/dagens-matcher/i.test(url))return js({ok:true,date:'2026-11-29',demo:true,matches:[
    {lag:'A',series:'Hockeyettan Norra',time:'16:00',home:'Piteå HC',away:'Kalix HC',homeGame:true,game_id:'1112977',schedule_id:null,arena:'Isstadion LF Arena'},
    {lag:'U18',series:'U18 Div 1 Norr A',time:'15:30',home:'Piteå HC',away:'Lycksele SK',homeGame:true,game_id:'1116171',schedule_id:'96761061',arena:'Isstadion LF Arena'}
  ]});
  if(/\/status(\?|$)/i.test(url))return js({ok:true,version:'demo',lan:false,lanEnheter:0,utgangar:0,feed:false});
  return raw(input,init);
};
window.WebSocket=function(url){
  return {url:String(url||''),readyState:3,bufferedAmount:0,extensions:'',protocol:'',
    close(){},send(){},addEventListener(){},removeEventListener(){},dispatchEvent(){return true},
    onopen:null,onclose:null,onerror:null,onmessage:null};
};
window.WebSocket.CONNECTING=0;window.WebSocket.OPEN=1;window.WebSocket.CLOSING=2;window.WebSocket.CLOSED=3;
})();
