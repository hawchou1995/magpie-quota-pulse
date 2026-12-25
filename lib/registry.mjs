import {official,officialRegistry} from './official.mjs';
import {sourceURL,providers} from './core.mjs';
import {fetchJSON} from './feed.mjs';
import {validateSignals} from './signals.mjs';
const URL='https://raw.githubusercontent.com/hawchou1995/magpie-quota-pulse/main/data/official-events.json';
const TTL=1800000;
export function validateRegistry(raw,now=Date.now()){
 const timestamp=Date.parse(raw?.checkedAt);if(raw?.version!==1||!Number.isFinite(timestamp)||timestamp>now+300000||!raw.events||typeof raw.events!=='object')throw Error('Invalid official event registry');
 const events={};
 for(const p of Object.keys(providers)){
  if(!Array.isArray(raw.events[p]))continue;
  const allowed=new Set((official[p]??[]).map(x=>new globalThis.URL(x.url).hostname)),seen=new Set(),entries=[];
  for(const row of raw.events[p].slice(0,1000)){
   const source=sourceURL(row?.source),at=Date.parse(row?.at);
   if(!source||!allowed.has(new globalThis.URL(source).hostname)||!['completed','banked','announced'].includes(row?.kind)||!Number.isFinite(at)||at>now+60000||typeof row.scope!=='string')continue;
   const key=row.kind+'|'+source+'|'+at;if(seen.has(key))continue;seen.add(key);entries.push({kind:row.kind,at:new Date(at).toISOString(),dayOnly:row.dayOnly===true,evidence:'official',scope:row.scope.slice(0,600),source});
  }
  events[p]=entries;
 }
 return {version:1,checkedAt:new Date(timestamp).toISOString(),events,signals:validateSignals(raw.signals,now)};
}
export function createRegistryCache({seed=officialRegistry,now=Date.now,fetcher=fetch}={}){
 let data;try{data=validateRegistry(seed,now())}catch{data={events:{},signals:{},checkedAt:null}};
 let state='bundled',last=-Infinity,pending=null;
 async function refresh(){
  if(pending)return pending;if(now()-last<TTL)return;
  last=now();pending=(async()=>{try{const next=validateRegistry(await fetchJSON(URL,fetcher),now());if(Date.parse(next.checkedAt)<Date.parse(data.checkedAt))throw Error('Old registry');data=next;state='curated'}catch{state='stale'}})().finally(()=>{pending=null});return pending;
 }
 async function get(provider){await refresh();return {entries:data.events[provider]??[],signals:data.signals?.[provider]??[],status:state,checkedAt:data.checkedAt}}
 return {get};
}
