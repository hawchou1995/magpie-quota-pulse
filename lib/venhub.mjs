import {sourceURL} from './core.mjs';
const URL='https://venhub.dev/api/v1/resets',TTL=600000,MAX=1000000;
function validateSource(url,p){const s=sourceURL(url);if(!s)return null;const u=new globalThis.URL(s);const user=u.pathname.split('/')[1].toLowerCase();
 if(p==='kimi'&&(['x.com','twitter.com','www.x.com'].includes(u.hostname)&&user==='kimi_moonshot'||['www.kimi.com','www.kimi.ai','www.ithome.com','m.ithome.com'].includes(u.hostname)))return s;
 if(p==='qwen'&&['www.alibabacloud.com','help.aliyun.com'].includes(u.hostname))return s;
 return null;
}
export function normalizeVenhub(raw,now=Date.now()){
 if(raw?.api_version!=='1'||!Number.isFinite(Date.parse(raw.generated_at))||Date.parse(raw.generated_at)>now+300000||!Array.isArray(raw.data))throw Error('Invalid VenHub data');
 const out={generatedAt:new Date(raw.generated_at).toISOString(),kimi:[],qwen:[]},seen=new Set();
 for(const e of raw.data.slice(0,1000)){if(!['kimi','qwen'].includes(e?.vendor)||!['regular','banked'].includes(e?.class)||!Number.isFinite(Date.parse(e.at))||Date.parse(e.at)>now||e.no_date===true||seen.has(e.vendor+'|'+e.id))continue;
  const source=validateSource(e.url,e.vendor);if(!source)continue;seen.add(e.vendor+'|'+e.id);
  const bank=e.class==='banked';out[e.vendor].push({at:new Date(e.at).toISOString(),dayOnly:e.date_only===true,kind:bank?'banked':'completed',evidence:bank?'indexed-bank':'indexed-completion',source,sourceName:'VenHub',scope:String(e.scope??'适用范围未说明').slice(0,300)+' · VenHub 索引确认，非个人到账证明。'});
 }return out;
}
export function createVenhubCache({now=Date.now,fetcher=fetch}={}){
 let data=null,pending=null,last=-Infinity,retryAt=-Infinity,etag=null,status='offline',failures=0;
 async function refresh(){
  if(pending)return pending;if(now()<retryAt||now()-last<TTL*Math.min(4,2**failures))return;
  last=now();retryAt=-Infinity;pending=(async()=>{try{const headers={Accept:'application/json'};if(etag)headers['If-None-Match']=etag;
   const r=await fetcher(URL,{headers,method:'GET',credentials:'omit',redirect:'error',signal:AbortSignal.timeout(8000)});
   if(r.status===304&&data){failures=0;status=now()-Date.parse(data.generatedAt)>1800000?'stale':'live';return}
   if(!r.ok||Number(r.headers.get('content-length'))>MAX){if(r.status===429){const retry=Number(r.headers.get('retry-after'));if(Number.isFinite(retry)&&retry>0)retryAt=now()+Math.min(retry*1000,86400000)}throw Error('VenHub unavailable')}
   const reader=r.body.getReader(),chunks=[];let size=0;try{for(;;){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>MAX){await reader.cancel();throw Error('Oversized feed')}chunks.push(value)}}finally{reader.releaseLock()}
   const next=normalizeVenhub(JSON.parse(Buffer.concat(chunks).toString('utf8')),now());if(data&&Date.parse(next.generatedAt)<Date.parse(data.generatedAt))throw Error('Outdated index');data=next;etag=r.headers.get('etag');failures=0;status=now()-Date.parse(next.generatedAt)>1800000?'stale':'live';
  }catch{failures=Math.min(failures+1,3);status=data?'stale':'offline'}})().finally(()=>{pending=null});return pending;
 }
 async function get(provider){if(!['kimi','qwen'].includes(provider))return null;await refresh();return {entries:data?.[provider]??[],generatedAt:data?.generatedAt,status,checkedAt:last}}
 return {get};
}