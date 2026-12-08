"use strict";
// All data and network responses in this test are synthetic. No market connection.
async function runTests(coreSource,appSource) {
  const R=new Function(coreSource+"\nreturn BFLResearch;")(),passed=[];
  const check=(name,ok)=>{if(!ok)throw Error("FAIL: "+name);passed.push(name);};
  const start=Math.floor(1700000000/14400)*14400;
  let clock=(start+3*14400+100)*1000;
  const sec=()=>Math.floor(clock/1000);
  const id=t=>new Date(t*1000).toISOString().slice(0,16).replace(/[-:]/g,"")+"Z-retro";
  function record(t){
    const series=p=>Array.from({length:16},(_,i)=>({time:t+i*900,open:100,high:p?104:103,low:p?98:99,close:p?102:101,volume:10}));
    return {schema_version:1,id:id(t),kind:"retrospective",symbol:"BTCUSDT",interval_seconds:900,
      window_start:t,window_end:t+14400,data_cutoff:t,created_utc:new Date(clock).toISOString(),
      model:"synthetic",methodology_version:"0.2",sources:["synthetic"],limitations:["not market data"],
      baseline_close:100,actual:series(false),estimated:series(true)};
  }
  const a=record(start),b=record(start+14400),c=record(start+28800),future=record(start+3*14400);
  check("valid completed fixture",R.completed(a,sec()));
  check("future rejected",!R.completed(future,sec()));
  check("other kind rejected",!R.completed({...a,kind:"prospective"},sec()));
  check("missing baseline rejected",!R.completed({...a,baseline_close:null},sec()));
  check("cutoff after start rejected",!R.completed({...a,data_cutoff:start+1},sec()));
  check("invalid OHLC rejected",!R.completed({...a,actual:a.actual.map((c,i)=>i?c:{...c,low:105})},sec()));
  check("invalid timestamp rejected",!R.completed({...a,estimated:a.estimated.map((c,i)=>i?c:{...c,time:c.time+900})},sec()));
  check("missing candle rejected",!R.completed({...a,actual:a.actual.slice(1)},sec()));
  check("null candle rejected",!R.completed({...a,actual:[null,...a.actual.slice(1)]},sec()));
  check("missing provenance rejected",!R.completed({...a,sources:null},sec()));
  const p=R.partition([b,a]);
  check("sorted non-overlap",p.included[0]===a&&p.included.length===2);
  const conflict=R.partition([a,b,{...a,id:a.id+"-v2"}]);
  check("overlap excluded explicitly",conflict.included.length===1&&conflict.conflicts.length===2);
  const m=R.score(p.included),n=R.score(p.included,true);
  check("AI metrics",m.n===32&&m.closeMAE===1&&m.closeRMSE===1&&Math.abs(m.closeMAPE-100/101)<1e-12&&m.directionAgreement===100&&m.highMAE===1&&m.lowMAE===1&&m.rangeCoverage===100&&m.closeBias===1);
  check("naive metrics",n.n===32&&n.closeMAE===1&&n.closeRMSE===1&&n.directionAgreement===0&&n.highMAE===3&&n.lowMAE===1&&n.rangeCoverage===0&&n.closeBias===-1);
  check("all 16 horizons",m.horizons.length===16&&m.horizons.every((h,i)=>h.horizon===i+1&&h.n===2&&h.closeMAE===1&&h.closeRMSE===1&&h.closeBias===1));
  check("empty score",R.score([])===null);
  const combined=R.overlay([a,b],[{...a.actual[0],close:999},{...b.actual[15],time:b.window_end}]);
  check("overlay sorted, unique, archive precedence",combined.actual.length===33&&combined.estimated.length===32&&combined.actual[0].close===101&&combined.actual.at(-1).time===b.window_end);
  const els=new Map(),sockets=[],timers=[],frames=[],series=[];
  function el(k){if(!els.has(k))els.set(k,{textContent:"",value:"",children:[],append(x){this.children.push(x);},addEventListener(k,fn){this[k]=fn;}});return els.get(k);}
  const doc={getElementById:el,createElement:()=>({})};
  let visibleRange=null,fitCount=0;
  const chart={addSeries(){const s={data:[],setData(x){this.data=[...x];},update(c){const t=this.data.at(-1);if(t&&t.time>c.time)throw Error("out of order chart update");if(t&&t.time===c.time)this.data[this.data.length-1]=c;else this.data.push(c);}};series.push(s);return s;},timeScale(){return {fitContent(){fitCount++;},getVisibleRange(){return visibleRange;},setVisibleRange(r){visibleRange=r;}};}};
  const win={LightweightCharts:{createChart:()=>chart,CandlestickSeries:{}}};
  class WS{constructor(){this.readyState=0;sockets.push(this);}close(){this.readyState=3;this.onclose?.();}}
  class FakeDate extends Date{static now(){return clock;}}
  const row=t=>[t*1000,"100","103","99","101","10"];
  let tail=Math.floor(sec()/900)*900,rows=[row(tail-900),row(tail)],restCalls=0,fail=false;
  const data=new Map([[a.id,a],[b.id,b],[c.id,c],[future.id,future]]);
  let indexIds=[a.id,b.id,future.id],indexFail=false,archiveFetches=0;
  const response=x=>({ok:true,json:async()=>x});
  async function fetchMock(url){
    if(url.startsWith("https://")){restCalls++;return fail?{ok:false,status:503}:response(rows);}
    if(url==="data/index.json")return indexFail?{ok:false,status:503}:response({schema_version:1,windows:indexIds});
    archiveFetches++;
    const r=data.get(url.split("/").at(-1).replace(".json",""));return r?response(r):{ok:false,status:404};
  }
  const app=new Function("BFLResearch","window","document","fetch","WebSocket","setInterval","setTimeout","requestAnimationFrame","Date","AbortSignal",appSource+"\nreturn {watchdog,parseREST,loadWindows};")(
    R,win,doc,fetchMock,WS,()=>0,fn=>{timers.push(fn);return timers.length;},fn=>{frames.push(fn);return frames.length;},FakeDate,{timeout:()=>null});
  async function flush(){for(let i=0;i<30;i++)await Promise.resolve();while(frames.length)frames.shift()();}
  await flush();
  check("REST plus archive displayed",series[0].data.length===34&&series[1].data.length===32);
  check("future record hidden",series[1].data.length===32&&el("study").textContent.includes("1 invalid"));
  check("pooled metrics displayed",el("metrics").textContent.includes("32 matched candles")&&el("metrics").textContent.includes("Naive"));
  check("REST fallback labelled",el("quote-source").textContent.includes("REST candle close"));
  let ws=sockets.at(-1);ws.readyState=1;await ws.onopen();await flush();
  function kline(t,closed,eventTime=clock,vol="11"){ws.onmessage({data:JSON.stringify({data:{e:"kline",s:"BTCUSDT",E:eventTime,k:{s:"BTCUSDT",i:"15m",x:closed,t:t*1000,o:"100",h:"104",l:"98",c:"102",v:vol}}})});}
  function trade(price,id){ws.onmessage({data:JSON.stringify({data:{e:"aggTrade",s:"BTCUSDT",p:String(price),a:id,T:clock}})});}
  kline(tail,false);trade(123,10);await flush();
  check("live kline and trade",series[0].data.at(-1).close===102&&el("quote").textContent==="123.00"&&el("feed").textContent.includes("Live"));
  check("source timestamps displayed",el("quote-source").textContent.includes(new Date(clock).toISOString())&&el("feed").textContent.includes("kline event")&&el("feed").textContent.includes("received"));
  trade(90,9);await flush();check("old trade ignored",el("quote").textContent==="123.00");
  kline(tail,false,clock-1,"12");check("out-of-order kline ignored",series[0].data.at(-1).volume===11);
  const before=series.map(s=>s.data.length).join(",");
  el("fit-all").click();check("fit all only changes zoom",fitCount>0&&series.map(s=>s.data.length).join(",")===before);
  el("live").click();check("live zoom retains archive",visibleRange.to===tail&&series.map(s=>s.data.length).join(",")===before);
  const savedRange={...visibleRange};indexIds=[a.id,b.id,c.id];
  const priorFetches=archiveFetches;await app.loadWindows();await flush();
  check("new completed window automatically appended",series[1].data.length===48&&el("metrics").textContent.includes("48 matched candles")&&archiveFetches===priorFetches+1);
  check("refresh preserves viewport",JSON.stringify(visibleRange)===JSON.stringify(savedRange));
  await app.loadWindows();check("no duplicate or redundant archive fetch",series[1].data.length===48&&archiveFetches===priorFetches+1);
  indexFail=true;await app.loadWindows();check("index failure retains archive",series[1].data.length===48&&el("study").textContent.includes("refresh failed"));indexFail=false;
  indexIds=[b.id,c.id];await app.loadWindows();check("missing archived record retained and flagged",series[1].data.length===48&&el("study").textContent.includes("retained"));indexIds=[a.id,b.id,c.id];
  clock+=900000;kline(tail,true);kline(tail+900,false);check("closed candle and successor",series[0].data.at(-1).time===tail+900&&ws.readyState===1);
  clock+=1800000;kline(tail+2700,false);check("gap reconnect",ws.readyState===3&&el("feed").textContent.includes("Disconnected")&&timers.length>0);
  const calls=restCalls;tail+=2700;rows=[row(tail-1800),row(tail-900),row(tail)];
  timers.shift()();await flush();check("REST refresh during reconnect",restCalls>calls&&series[0].data.at(-1).time===tail);
  ws=sockets.at(-1);ws.readyState=1;await ws.onopen();await flush();
  clock+=900000;kline(tail+900,false);check("missing close reconnect",ws.readyState===3);
  tail+=900;rows=[row(tail-900),row(tail)];timers.shift()();await flush();
  ws=sockets.at(-1);ws.readyState=1;await ws.onopen();await flush();
  clock+=21000;app.watchdog();check("stale watchdog",ws.readyState===3);
  fail=true;timers.shift()();await flush();check("REST error shown",el("error").textContent.includes("HTTP 503")&&el("feed").textContent.includes("stale"));
  let bad=false;try{app.parseREST([row(tail-1800),row(tail)]);}catch{bad=true;}check("REST gap rejected",bad);
  return passed;
}
if(typeof module!=="undefined"&&module.exports){
  module.exports=runTests;
  if(require.main===module){
    const fs=require("node:fs"),path=require("node:path");
    const read=name=>fs.readFileSync(path.join(__dirname,"..","site",name),"utf8");
    runTests(read("research.js"),read("app.js")).then(p=>console.log(p.length+" passed\n"+p.join("\n"))).catch(e=>{console.error(e);process.exitCode=1;});
  }
}
