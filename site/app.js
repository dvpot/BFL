"use strict";
const $ = id => document.getElementById(id);
const api = "https://data-api.binance.vision/api/v3/klines?symbol=BTCUSDT&interval=15m&limit=500";
const interval = 900;
const stream = "wss://data-stream.binance.vision/stream?streams=btcusdt@kline_15m/btcusdt@aggTrade";
let records = new Map(), latest = [], selected = "", chart, observed, estimated;
let ws=null, retry=null, retries=0, snapshotBusy=false, synced=false, lastKline=0, lastTrade=0, lastTradeId=-1, lastSuccess=null, generation=0, quoteFrame=0, pendingPrice=null, pendingKline=null, lastEvent=0;
const now = () => Math.floor(Date.now()/1000);
function valid(c) {
  return Number.isInteger(c.time) && c.time%interval===0 &&
    [c.open,c.high,c.low,c.close].every(x=>Number.isFinite(x)&&x>0) &&
    c.low<=Math.min(c.open,c.close) && c.high>=Math.max(c.open,c.close);
}
function seriesValid(c, start) {
  return Array.isArray(c)&&c.length===16&&c.every((x,i)=>valid(x)&&x.time===start+i*interval);
}
function completed(r) {
  return r && r.schema_version===1 && r.kind==="retrospective" &&
    r.symbol==="BTCUSDT" && r.interval_seconds===900 &&
    Number.isInteger(r.window_start) && r.window_start%14400===0 &&
    r.window_end===r.window_start+14400 && r.window_end<=now() &&
    seriesValid(r.actual,r.window_start) && seriesValid(r.estimated,r.window_start);
}
function metrics(r) {
  const n=r.actual.length, err=r.actual.map((a,i)=>Math.abs(a.close-r.estimated[i].close));
  const mean=x=>x.reduce((a,b)=>a+b,0)/x.length;
  const baseline=Number(r.baseline_close);
  return "n="+n+" | Close MAE: "+mean(err).toFixed(2)+" USDT | RMSE: "+Math.sqrt(mean(err.map(x=>x*x))).toFixed(2)+" | MAPE: "+(100*mean(err.map((x,i)=>x/r.actual[i].close))).toFixed(3)+"% | Direction agreement: "+(100*r.actual.filter((a,i)=>Math.sign(a.close-a.open)===Math.sign(r.estimated[i].close-r.estimated[i].open)).length/n).toFixed(1)+"% | Baseline MAE: "+(Number.isFinite(baseline)&&baseline>0?mean(r.actual.map(a=>Math.abs(a.close-baseline))).toFixed(2):"unavailable");
}
function draw(fit=false) {
  const r=records.get(selected);
  observed.setData(r?r.actual:latest);
  estimated.setData(r?r.estimated:[]);
  $("metrics").textContent=r?metrics(r):"Select a completed study window when available.";
  if(fit&&(r||latest.length))chart.timeScale().fitContent();
}
function quote(price) {
  pendingPrice=price;
  if(!quoteFrame)quoteFrame=requestAnimationFrame(()=>{
    quoteFrame=0;
    $("quote").textContent=pendingPrice.toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2});
  });
}
function feed(label) {
  $("feed").textContent=label+(lastSuccess?" · "+new Date(lastSuccess).toISOString():"");
}
function parseREST(raw) {
  if(!Array.isArray(raw)||!raw.length)throw Error("Invalid response");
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
    const fit=!latest.length;
    latest=next;
    lastSuccess=Date.now();
    const stale=now()-(latest.at(-1).time+interval)>30;
    if(!lastTrade)quote(latest.at(-1).close);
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
  if(!selected)observed.update(c);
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
  if(!latest.length)void snapshot(token);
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
        if(!Number.isFinite(price)||price<=0||!Number.isSafeInteger(id)||id<=lastTradeId)return;
        lastTradeId=id;lastTrade=Date.now();quote(price);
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
        const r=await resp.json();if(!completed(r)||r.id!==id)throw Error();
        records.set(id,r);const option=document.createElement("option");option.value=id;option.textContent=new Date(r.window_start*1000).toISOString()+" · retrospective";$("window").append(option);
      }catch{skipped++;}
    }
    $("study").textContent=records.size+" completed windows"+(skipped?" · "+skipped+" invalid records skipped":"");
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
