"use strict";
const $ = id => document.getElementById(id);
const api = "https://data-api.binance.vision/api/v3/klines?symbol=BTCUSDT&interval=15m&limit=500";
const interval = 900;
let records = new Map(), latest = [], selected = "", chart, observed, estimated, busy = false, lastSuccess = null;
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
async function refresh() {
  if(busy)return;busy=true;
  try{
    const response=await fetch(api,{cache:"no-store",signal:AbortSignal.timeout(8000)});
    if(!response.ok)throw Error("HTTP "+response.status);
    const raw=await response.json();
    if(!Array.isArray(raw)||!raw.length)throw Error("Invalid response");
    const next=raw.map(x=>({time:Number(x[0])/1000,open:Number(x[1]),high:Number(x[2]),low:Number(x[3]),close:Number(x[4])}));
    if(!next.every((c,i)=>valid(c)&&(!i||c.time>next[i-1].time)))throw Error("Invalid OHLC");
    const fit=!latest.length;
    latest=next; lastSuccess=new Date();
    $("quote").textContent=latest.at(-1).close.toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2});
    const age=now()-(latest.at(-1).time+900);
    $("feed").textContent=(age>30?"Stale source · ":"Observed · ")+lastSuccess.toISOString()+" · 10s polling";
    $("error").textContent=age>30?"Latest available candle is older than expected.":"";
    if(!selected)draw(fit);
  }catch(e){$("feed").textContent="Stale / unavailable"+(lastSuccess?" · last success "+lastSuccess.toISOString():"");$("error").textContent="Market feed: "+e.message;}
  finally{busy=false;}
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
  loadWindows();refresh();setInterval(refresh,10000);
}
init();
