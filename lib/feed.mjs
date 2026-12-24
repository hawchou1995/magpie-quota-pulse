import {normalizeFeed} from './core.mjs';
import {readFileSync} from 'node:fs';
const endpoints=Object.freeze({codex:'https://retroaitracker.com/api/public/resets/codex',claude:'https://retroaitracker.com/api/public/resets/claude'});
const MAX=1000000,TTL=600000;
export async function fetchPublicFeed(provider,fetcher=fetch){
 if(!Object.hasOwn(endpoints,provider))throw Error('Unsupported feed');
 return fetchJSON(endpoints[provider],fetcher);
}
export async function fetchJSON(url,fetcher=fetch){
 const r=await fetcher(url,{method:'GET',redirect:'error',credentials:'omit',signal:AbortSignal.timeout(8000),headers:{Accept:'application/json'}});
 if(!r.ok||Number(r.headers.get('content-length'))>MAX)throw Error('Invalid or oversized response');
 const reader=r.body.getReader();let bytes=0;const chunks=[];
 try{for(;;){const {done,value}=await reader.read();if(done)break;bytes+=value.byteLength;if(bytes>MAX){await reader.cancel();throw Error('Oversized response')}chunks.push(value)}}finally{reader.releaseLock()}
 return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}
function snapshot(p){try{return JSON.parse(readFileSync(new URL('../data/'+p+'.json',import.meta.url),'utf8'))}catch{return null}}
export function createFeedCache({now=Date.now,fetcher=fetchPublicFeed,seed=snapshot}={}){
 const states=new Map();
 async function get(provider){
  if(!Object.hasOwn(endpoints,provider))return {status:'official-only',feed:{entries:[]}};
  let s=states.get(provider);if(!s){s={last:-Infinity,failures:0,feed:null,status:'offline',pending:null};try{const f=seed(provider);if(f){s.feed=normalizeFeed(f,provider,now());s.status='bundled'}}catch{}states.set(provider,s)}
  if(s.pending)return s.pending;if(now()-s.last<TTL*Math.min(4,2**Math.max(0,s.failures-1)))return {feed:s.feed??{entries:[]},status:s.status,checkedAt:s.last};
  s.last=now();s.pending=(async()=>{try{const f=normalizeFeed(await fetcher(provider),provider,now());if(s.feed&&Date.parse(f.generatedAt)<Date.parse(s.feed.generatedAt))throw Error('Outdated feed');s.feed=f;s.status=now()-Date.parse(f.generatedAt)>1800000?'stale':'live';s.failures=0}catch{s.failures++;s.status=s.feed?'stale':'offline'}return {feed:s.feed??{entries:[]},status:s.status,checkedAt:s.last}})().finally(()=>{s.pending=null});return s.pending;
 }
 return {get};
}
