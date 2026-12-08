"use strict";
const $ = id => document.getElementById(id);
const api = "https://data-api.binance.vision/api/v3/klines?symbol=BTCUSDT&interval=15m&limit=500";
const interval = 900;
const stream = "wss://data-stream.binance.vision/stream?streams=btcusdt@kline_15m/btcusdt@aggTrade";
let records = new Map(), latest = [], selected = "", chart, observed, estimated;
let ws=null, retry=null, retries=0, snapshotBusy=false, synced=false, lastKline=0, lastTrade=0, lastTradeId=-1, lastSuccess=null, generation=0, quoteFrame=0, pendingPrice=null, pendingKline=null, lastEvent=0;
const now = () => Math.floor(Date.now()/1000);
const {valid}=BFLResearch;
let pooled=[], archivedTimes=new Set(), displayTail=-Infinity, conflicts=0;
function metrics(rs) {
  const a=BFLResearch.score(rs),b=BFLResearch.score(rs,true);
  if(!a)return "No non-overlapping completed study windows available.";
  const line=(label,m)=>label+" | Close MAE "+m.closeMAE.toFixed(2)+" | RMSE "+m.closeRMSE.toFixed(2)+" | MAPE "+m.closeMAPE.toFixed(3)+"% | Direction "+m.directionAgreement.toFixed(1)+"% | High MAE "+m.highMAE.toFixed(2)+" | Low MAE "+m.lowMAE.toFixed(2)+" | Range coverage "+m.rangeCoverage.toFixed(1)+"% | Close bias "+m.closeBias.toFixed(2);
  const hs=a.horizons.map((h,i)=>"H"+h.horizon+" ("+h.n+"): "+h.closeMAE.toFixed(2)+" / "+b.horizons[i].closeMAE.toFixed(2));
  const start=Math.min(...rs.map(r=>r.window_start)),end=Math.max(...rs.map(r=>r.window_end));
  const missing=(end-start)/14400-rs.length;
  return "Retrospective | "+rs.length+" windows | "+a.n+" matched candles | "+new Date(start*1000).toISOString()+" – "+new Date(end*1000).toISOString()+" | Unrepresented windows within span: "+missing+" | Methodology: "+[...new Set(rs.map(r=>r.methodology_version))].join(", ")+
    "\n"+line("AI",a)+"\n"+line("Naive",b)+"\nHorizon close MAE (AI / Naive, USDT): "+hs.join(" · ");
}
function draw(fit=false) {
  const r=records.get(selected);
  const data=r?{actual:r.actual,estimated:r.estimated}:BFLResearch.overlay(pooled,latest);
  observed.setData(data.actual);
  estimated.setData(data.estimated);
  displayTail=data.actual.at(-1)?.time??-Infinity;
  $("metrics").textContent=metrics(r?[r]:pooled)+(!r&&conflicts?"\n"+conflicts+" overlapping records excluded from pooled metrics; individual records remain available.":"");
  if(fit&&data.actual.length)chart.timeScale().fitContent();
}
function quote(price,source,sourceTime) {
  pendingPrice={price,source,sourceTime};
  if(!quoteFrame)quoteFrame=requestAnimationFrame(()=>{
    quoteFrame=0;
    $("quote").textContent=pendingPrice.price.toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2});
    $("quote-source").textContent=pendingPrice.source+" · "+new Date(pendingPrice.sourceTime).toISOString();
  });
}
function feed(label) {
  $("feed").textContent=label+(lastEvent?" · kline event "+new Date(lastEvent).toISOString():"")+(lastSuccess?" · received "+new Date(lastSuccess).toISOString():"");
}
function parseREST(raw) {
  if(!Array.isArray(raw)||!raw.length)throw Error("Invalid response");
  if(!raw.every(x=>Array.isArray(x)&&x.length>=6&&Number.isInteger(x[0])&&x.slice(1,6).every(v=>typeof v==="string"&&v.trim()!=="")))throw Error("Invalid kline fields");
  const next=raw.map(x=>({time:Number(x[0])/1000,open:Number(x[1]),high:Number(x[2]),low:Number(x[3]),close:Number(x[4]),volume:Number(x[5])}));
  if(!next.every((c,i)=>valid(c)&&Number.isFinite(c.volume)&&c.volume>=0&&(!i||c.time===next[i-1].time+interval)))throw Error("Invalid or non-contiguous OHLC snapshot");
  return next;
}
function parseKline(event) {
  const k=event.k;
  if(event.s!=="BTCUSDT"||!k||k.s!=="BTCUSDT"||k.i!=="15m"||typeof k.x!=="boolean"||!Number.isFinite(event.E))return null;
  const c={time:Number(k.t)/1000,open:Number(k.o),high:Number(k.h),low:Number(k.l),close:Number(k.c),volume:Number(k.v)};
  return valid(c)&&Number.isFinite(c.volume)&&c.volume>=0?{c,closed:k.x,eventTime:event.E}:null;
}
async function snapshot(token) {
  if(snapshotBusy)return false;
  snapshotBusy=true;
  try{
    const response=await fetch(api,{cache:"no-store",signal:AbortSignal.timeout(8000)});
    if(!response.ok)throw Error("HTTP "+response.status);
    const next=parseREST(await response.json());
    if(token!==generation)return false;
    if(next.at(-1).time>now())throw Error("Future REST candle");
    const fit=!latest.length&&!pooled.length;
    latest=next;
    lastSuccess=Date.now();
    const stale=now()-(latest.at(-1).time+interval)>30;
    if(!lastTrade)quote(latest.at(-1).close,"REST candle close (may be provisional); candle open",latest.at(-1).time*1000);
    if(!selected)draw(fit);
    if(stale){feed("Stale REST snapshot");return false;}
    $("error").textContent="";
    return true;
  }catch(e){
    if(token===generation){feed("REST unavailable / stale");$("error").textContent="History: "+e.message;}
    return false;
  }finally{snapshotBusy=false;}
}
function applyKline(update) {
  if(!synced||!latest.length)return;
  const {c,closed,eventTime}=update;
  if(eventTime<lastEvent)return;
  const tail=latest.at(-1);
  if(c.time<tail.time)return;
  if(c.time>tail.time+interval){restart("Gap detected; resynchronizing");return;}
  if(c.time===tail.time){
    if(tail.finalized&&!closed)return;
    // A buffered partial event may be older than the REST snapshot. Wait until its
    // cumulative volume catches up; finalized events are authoritative.
    if(!closed&&c.volume<tail.volume)return;
    latest[latest.length-1]=c;
  }else{
    // Do not infer final OHLC from a provisional candle after a missing close.
    if(!tail.finalized){restart("Missing candle close; resynchronizing");return;}
    latest.push(c);
  }
  c.finalized=closed;
  lastEvent=eventTime;lastSuccess=Date.now();
  if(!selected&&!archivedTimes.has(c.time)&&c.time>=displayTail){observed.update(c);displayTail=c.time;}
  feed("Live WebSocket");
}
function scheduleReconnect() {
  if(retry!==null)return;
  const delay=Math.min(30000,1000*2**Math.min(retries++,5));
  retry=setTimeout(()=>{retry=null;connect();},delay);
}
function restart(reason) {
  synced=false;feed(reason);
  if(ws&&ws.readyState<2)ws.close();
  else scheduleReconnect();
}
function connect(){
  const token=++generation;
  synced=false;pendingKline=null;lastKline=Date.now();lastTrade=0;lastTradeId=-1;lastEvent=0;
  feed("Connecting / synchronizing");
  // Load history even if the WebSocket handshake fails; reconcile again on open.
  void snapshot(token);
  const socket=new WebSocket(stream);ws=socket;
  socket.onopen=async()=>{
    // Open the stream first; buffer its latest candle while REST loads.
    while(snapshotBusy&&token===generation&&socket.readyState===1)await new Promise(r=>setTimeout(r,100));
    if(token!==generation||socket.readyState!==1)return;
    const ok=await snapshot(token);
    if(token!==generation||socket.readyState!==1)return;
    if(!ok){restart("History synchronization failed");return;}
    // All snapshot candles except the last are finalized by their successor.
    latest.forEach((c,i)=>{c.finalized=i<latest.length-1;});
    synced=true;retries=0;feed("Connected; awaiting live candle");
    if(pendingKline){
      const p=pendingKline;pendingKline=null;
      // At a boundary, a missing final event requires fresh REST history.
      applyKline(p);
    }
  };
  socket.onmessage=message=>{
    if(token!==generation||socket!==ws)return;
    try{
      const payload=JSON.parse(message.data).data;
      if(!payload)return;
      if(payload.e==="kline"){
        const update=parseKline(payload);if(!update)return;
        lastKline=Date.now();
        if(!synced){pendingKline=update;return;}
        applyKline(update);
      }else if(payload.e==="aggTrade"&&payload.s==="BTCUSDT"){
        const price=Number(payload.p),id=Number(payload.a);
        if(!Number.isFinite(price)||price<=0||!Number.isSafeInteger(id)||id<=lastTradeId||!Number.isFinite(payload.T))return;
        lastTradeId=id;lastTrade=Date.now();quote(price,"Last observed aggregate trade",payload.T);
      }
    }catch(e){$("error").textContent="Invalid market event: "+e.message;}
  };
  socket.onerror=()=>{if(token===generation)feed("WebSocket error / stale");};
  socket.onclose=()=>{
    if(token!==generation)return;
    synced=false;feed("Disconnected / reconnecting");
    scheduleReconnect();
  };
}
function watchdog() {
  if(ws&&ws.readyState<2&&Date.now()-lastKline>20000)restart("Kline feed stale; reconnecting");
  else if(synced&&(!lastTrade||Date.now()-lastTrade>15000))feed("Kline connected; trade quote stale");
}
async function loadWindows(){
  try{
    const res=await fetch("data/index.json",{cache:"no-store"});if(!res.ok)throw Error("Index unavailable");
    const index=await res.json();if(index.schema_version!==1||!Array.isArray(index.windows))throw Error("Invalid index");
    let skipped=0;
    for(const id of index.windows){
      if(typeof id!=="string"||!/^[0-9]{8}T[0-9]{4}Z(?:-[a-z0-9-]+)?$/.test(id)||records.has(id)){skipped++;continue;}
      try{
        const resp=await fetch("data/windows/"+id+".json",{cache:"no-store"});if(!resp.ok)throw Error();
        const r=await resp.json();if(!BFLResearch.completed(r,now())||r.id!==id)throw Error();
        records.set(id,r);const option=document.createElement("option");option.value=id;option.textContent=new Date(r.window_start*1000).toISOString()+" · retrospective";$("window").append(option);
      }catch{skipped++;}
    }
    const partition=BFLResearch.partition(records.values());
    pooled=partition.included;conflicts=partition.conflicts.length;
    archivedTimes=new Set(pooled.flatMap(r=>r.actual.map(c=>c.time)));
    $("study").textContent=records.size+" completed records"+(skipped?" · "+skipped+" invalid records skipped":"")+(conflicts?" · "+conflicts+" overlapping records excluded from aggregate":"");
    if(!selected)draw(pooled.length>0);
  }catch(e){$("study").textContent="Study index unavailable: "+e.message;}
}
function init(){
  if(!window.LightweightCharts){$("error").textContent="Chart library failed to load.";return;}
  const LC=window.LightweightCharts;
  chart=LC.createChart($("chart"),{autoSize:true,layout:{background:{type:"solid",color:"#141d2b"},textColor:"#a9bbd2",attributionLogo:true},grid:{vertLines:{color:"#253247"},horzLines:{color:"#253247"}},timeScale:{timeVisible:true,secondsVisible:false},rightPriceScale:{borderColor:"#40516c"}});
  observed=chart.addSeries(LC.CandlestickSeries,{upColor:"#26a889",downColor:"#e05a63",borderVisible:false,wickUpColor:"#26a889",wickDownColor:"#e05a63"});
  estimated=chart.addSeries(LC.CandlestickSeries,{upColor:"rgba(65,130,255,0.06)",downColor:"rgba(255,165,70,0.06)",borderUpColor:"#83aaff",borderDownColor:"#ffad65",wickUpColor:"#83aaff",wickDownColor:"#ffad65",borderVisible:true,lastValueVisible:false,priceLineVisible:false});
  $("window").addEventListener("change",()=>{selected=$("window").value;draw(true);});
  loadWindows();connect();setInterval(watchdog,5000);
}
init();
