/* Visningsversion: inga anrop till Swehockey, NDI-hjälpare eller LAN-hubb. */
(()=>{
if(window.__HUBDEMO_STUB)return;window.__HUBDEMO_STUB=1;
const pl=(no,name,pos,ln)=>({no:String(no),name,pos:pos||'–',ln:ln||0});
const U18={
  start:{date:'2026-11-29',time:'15:30'},
  teams:[
    {name:'Piteå HC',players:[
      pl(1,'Albin Holmgren','M',0),pl(30,'Noah Berg','M',0),
      pl(4,'Liam Andersson','B',1),pl(8,'Hugo Nilsson','B',1),pl(10,'Elias Lindgren','F',1),pl(16,'Melvin Karlsson','F',1),pl(19,'Axel Pettersson','F',1),
      pl(5,'Viktor Holm','B',2),pl(7,'Filip Bergström','B',2),pl(11,'Isak Johansson','F',2),pl(17,'Noel Lind','F',2),pl(21,'Theo Sandström','F',2)
    ]},
    {name:'Lycksele SK',players:[
      pl(1,'Oscar Nygren','M',0),pl(31,'Wilmer Ek','M',0),
      pl(3,'Hugo Lindahl','B',1),pl(6,'Alfred Ström','B',1),pl(9,'Elliot Holm','F',1),pl(14,'Leo Wikström','F',1),pl(22,'Nils Forsberg','F',1),
      pl(2,'Melker Åberg','B',2),pl(8,'Anton Lund','B',2),pl(12,'Gustav Holmgren','F',2),pl(15,'Samuel Berg','F',2),pl(18,'William Norberg','F',2)
    ]}
  ]
};
window.__HUBDEMO_LINEUP=function(gid){
  gid=String(gid||'');
  const pack=(teams,start)=>{const t=teams.map(tm=>({name:tm.name,players:tm.players.slice()}));t.start=start||null;return t};
  const A=window.AKTUELL;
  if(A&&String(A.gid)===gid&&A.teams&&A.teams.length>=2)return pack(A.teams,{date:A.date,time:A.time});
  if(gid==='1116171')return pack(U18.teams,U18.start);
  return null;
};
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
