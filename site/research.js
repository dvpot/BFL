"use strict";
const BFLResearch = (() => {
  const interval = 900;
  const valid = c => !!c && Number.isInteger(c.time) && c.time % interval === 0 &&
    [c.open,c.high,c.low,c.close].every(x => Number.isFinite(x) && x > 0) &&
    c.low <= Math.min(c.open,c.close) && c.high >= Math.max(c.open,c.close);
  const seriesValid = (s,start) => Array.isArray(s) && s.length === 16 &&
    s.every((c,i) => valid(c) && c.time === start+i*interval);
  const completed = (r,now) => !!r && r.schema_version === 1 && r.kind === "retrospective" &&
    r.symbol === "BTCUSDT" && r.interval_seconds === interval &&
    Number.isInteger(r.window_start) && r.window_start % 14400 === 0 &&
    r.window_end === r.window_start+14400 && r.window_end <= now &&
    Number.isInteger(r.data_cutoff) && r.data_cutoff <= r.window_start &&
    Number.isFinite(r.baseline_close) && r.baseline_close > 0 &&
    typeof r.id === "string" && r.id.length > 0 &&
    ["created_utc","model","methodology_version","sources","limitations"].every(k =>
      Object.prototype.hasOwnProperty.call(r,k) && r[k] !== null && r[k] !== undefined) &&
    seriesValid(r.actual,r.window_start) && seriesValid(r.estimated,r.window_start) &&
    r.actual.every(c => c.volume === undefined || (Number.isFinite(c.volume) && c.volume >= 0));
  // A correction or another record for the same interval must not be silently pooled.
  // Keep individual records visible; exclude all conflicting windows from pooled results.
  function partition(records) {
    const sorted = [...records].sort((a,b) => a.window_start-b.window_start);
    const counts = new Map();
    for(const r of sorted) counts.set(r.window_start,(counts.get(r.window_start)||0)+1);
    return {included:sorted.filter(r=>counts.get(r.window_start)===1),
      conflicts:sorted.filter(r=>counts.get(r.window_start)>1)};
  }
  function overlay(records,latest) {
    const actual = new Map(latest.map(c=>[c.time,c]));
    const estimated = new Map();
    for(const r of records) {
      for(const c of r.actual) actual.set(c.time,c);
      for(const c of r.estimated) estimated.set(c.time,c);
    }
    const sorted = m => [...m.values()].sort((a,b)=>a.time-b.time);
    return {actual:sorted(actual),estimated:sorted(estimated)};
  }
  function score(records,baseline=false) {
    let n=0,abs=0,sq=0,pct=0,dir=0,high=0,low=0,coverage=0,bias=0;
    const horizons=Array.from({length:16},(_,i)=>({horizon:i+1,n:0,abs:0,sq:0,bias:0}));
    for(const r of records) for(let i=0;i<16;i++) {
      const a=r.actual[i],p=baseline?{open:r.baseline_close,high:r.baseline_close,low:r.baseline_close,close:r.baseline_close}:r.estimated[i];
      const e=p.close-a.close,h=horizons[i];
      n++;abs+=Math.abs(e);sq+=e*e;pct+=Math.abs(e)/a.close;bias+=e;
      dir+=Number(Math.sign(a.close-a.open)===Math.sign(p.close-p.open));
      high+=Math.abs(p.high-a.high);low+=Math.abs(p.low-a.low);
      coverage+=Number(a.high<=p.high&&a.low>=p.low);
      h.n++;h.abs+=Math.abs(e);h.sq+=e*e;h.bias+=e;
    }
    if(!n)return null;
    return {n,closeMAE:abs/n,closeRMSE:Math.sqrt(sq/n),closeMAPE:100*pct/n,
      directionAgreement:100*dir/n,highMAE:high/n,lowMAE:low/n,rangeCoverage:100*coverage/n,
      closeBias:bias/n,horizons:horizons.map(h=>({horizon:h.horizon,n:h.n,
        closeMAE:h.abs/h.n,closeRMSE:Math.sqrt(h.sq/h.n),closeBias:h.bias/h.n}))};
  }
  return {valid,seriesValid,completed,partition,overlay,score};
})();
if(typeof module !== "undefined" && module.exports) module.exports=BFLResearch;
