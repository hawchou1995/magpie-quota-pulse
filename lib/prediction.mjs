const DAY=86400000, MIN=10, MAX_AGE=30*DAY, LOOKBACK=180*DAY, MIN_SPAN=30*DAY;
const median=a=>{const n=a.length;return n%2?a[(n-1)/2]:(a[n/2-1]+a[n/2])/2};
const days=ms=>Math.round(ms/DAY*10)/10;
const utc=ms=>new Date(ms).toISOString().slice(0,10);
const beijingDay=ms=>utc(ms+8*3600000);
const gaps=t=>t.slice(1).map((v,i)=>v-t[i]).sort((a,b)=>a-b);
const quartile=(g,q)=>g[Math.max(0,Math.ceil(g.length*q)-1)];
export function forecastHistory(entries,now=Date.now(),kind='completed',{asOf}={}){
 const timestamps=[],seen=new Set(),sources=new Set();
 for(const event of [...entries].sort((a,b)=>Date.parse(b.at)-Date.parse(a.at))){
  const t=Date.parse(event.at),key=utcSafe(t);
  if(!['completed','banked'].includes(kind)||event.kind!==kind||event.dayOnly||!Number.isFinite(t)||t>now||t<now-LOOKBACK||seen.has(key)||sources.has(event.source))continue;
  // Banked announcements are not confirmed issues. Indexed completion is accepted only for direct resets.
  if(event.evidence!=='official'&&!(kind==='completed'&&event.evidence==='indexed-completion')&&!(kind==='banked'&&event.evidence==='indexed-bank'))continue;
  seen.add(key);sources.add(event.source);timestamps.push(t);
 }
 timestamps.sort((a,b)=>a-b);
 const g=gaps(timestamps),base={samples:timestamps.length,intervals:g.length,medianDays:g.length?days(median(g)):null,minGap:g.length?days(g[0]):null,maxGap:g.length?days(g.at(-1)):null,spanDays:timestamps.length>1?days(timestamps.at(-1)-timestamps[0]):0,last:timestamps.length?utc(timestamps.at(-1)):null,confidence:'low'};
 if(timestamps.length<MIN)return {...base,reason:'few'};
 if(timestamps.at(-1)-timestamps[0]<MIN_SPAN)return {...base,reason:'span'};
 if(!Number.isFinite(Date.parse(asOf))||now-Date.parse(asOf)>48*3600000||Date.parse(asOf)>now+300000)return {...base,reason:'stale'};
 if(now-timestamps.at(-1)>MAX_AGE)return {...base,reason:'old'};
 const last=timestamps.at(-1),earliest=last+quartile(g,.25),latest=last+quartile(g,.75),center=last+median(g);
 // Walk-forward interval coverage of known indexed events; not a future probability.
 let tested=0,hits=0,error=0;
 for(let i=MIN;i<timestamps.length;i++){const train=gaps(timestamps.slice(0,i)),actual=timestamps[i]-timestamps[i-1];tested++;if(actual>=quartile(train,.25)&&actual<=quartile(train,.75))hits++;error+=Math.abs(actual-median(train))}
 const result={...base,earliest:utc(earliest),latest:utc(latest),center:utc(center),earliestAt:new Date(earliest).toISOString(),latestAt:new Date(latest).toISOString(),tested,hits,meanAbsErrorDays:tested?days(error/tested):null};
 const today=beijingDay(now),originalStart=beijingDay(earliest),originalEnd=beijingDay(latest),windowStarted=originalStart<today;
 const expired=originalEnd<today;
 return {...result,originalStart,originalEnd,windowStarted,remainingStart:expired?null:windowStarted?today:originalStart,remainingEnd:expired?null:originalEnd,reason:expired?'expired':null};
}
function utcSafe(t){return Number.isFinite(t)?utc(t):''}
export function latestSignal(signals,now=Date.now()){
 const priority={rolling:3,announced:2,hint:1};
 return signals.filter(x=>Object.hasOwn(priority,x.state)&&Number.isFinite(Date.parse(x.at))&&Date.parse(x.at)<=now&&Date.parse(x.at)>=now-7*DAY).sort((a,b)=>priority[b.state]-priority[a.state]||Date.parse(b.at)-Date.parse(a.at))[0]??null;
}