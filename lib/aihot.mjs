import {sourceURL} from './core.mjs';
const paths={antigravity:'antigravity-resets',minimax:'minimax-resets',grok:'grok-bot-resets'};
const handles={antigravity:['_mohansolo','_anshulr','antigravity'],minimax:['ronny_minimax','entertheriver','minimax_code','minimax__ai'],grok:['bot']};
const TTL=600000,DAY=86400000,MAX=1000000;
const valid=(t,now)=>Number.isFinite(Date.parse(t))&&Date.parse(t)<=now+60000;
const sourceOf=(posts,p,confirmed=false)=>{for(const post of Array.isArray(posts)?posts.slice(0,30):[]){const url=sourceURL(post?.url);if(!url||!/^https:\/\/(?:x\.com|twitter\.com|www\.x\.com)\//.test(url)||!handles[p].includes(new URL(url).pathname.split('/')[1].toLowerCase()))continue;if(confirmed&&!['确认完成','确认发卡'].includes(post.stage))continue;return url}return null};
export function normalizeAihot(raw,provider,now=Date.now()){
 if(!Object.hasOwn(paths,provider)||raw?.schemaVersion!==1||!valid(raw.checkedAt,now)||!valid(raw.historyFrom,now)||!Array.isArray(raw.events))throw Error('Invalid indexed source');
 const entries=[],signals=[],seen=new Set();
 for(const row of raw.events.slice(0,500)){
  if(typeof row?.id!=='string'||row.id.length>200||seen.has(row.id)||!['direct_reset','reset_credit'].includes(row.type))continue;
  const bank=row.type==='reset_credit',confirmed=row.status==='confirmed'&&row.confirmationBasis==='source_post'&&valid(row.confirmedAt,now),source=sourceOf(row.posts,provider,confirmed);
  if(!source)continue;seen.add(row.id);
  const updatedAt=valid(row.updatedAt,now)?row.updatedAt:row.createdAt;
  const scope=provider==='antigravity'?'仅 Antigravity Gemini 配额':provider==='grok'?'仅 Grok Bot 订阅池':'MiniMax 订阅；套餐及地区以原文为准';
  if(confirmed)entries.push({id:row.id,updatedAt,at:new Date(row.confirmedAt).toISOString(),dayOnly:false,kind:bank?'banked':'completed',evidence:bank?'indexed-bank':'indexed-completion',source,scope:scope+' · AIHOT 索引确认帖时间，非个人到账时间。',basis:'source-confirmation',sourceName:'AIHOT'});
  else if(['pending','announced','in_progress','window_passed','estimated','scheduled'].includes(row.status)&&valid(row.createdAt,now))signals.push({id:row.id,updatedAt,at:new Date(row.createdAt).toISOString(),state:row.status==='in_progress'?'rolling':'announced',action:bank?'banked':'automatic',evidence:'reported',source,corroboration:'https://aihot.news/'+paths[provider].replace(/resets$/,'reset'),summary:'AIHOT 公开索引：'+(bank?'重置卡':'直接恢复')+'尚未确认，实际时间待定。',scope});
 }
 return {entries,signals,generatedAt:new Date(raw.checkedAt).toISOString(),historyFrom:raw.historyFrom};
}
export function createAihotCache({enabled=false,now=Date.now,fetcher=fetch}={}){
 const states=new Map();
 async function get(provider){
  if(!enabled||!Object.hasOwn(paths,provider))return null;
  let s=states.get(provider);if(!s){s={last:-Infinity,fullAt:-Infinity,pending:null,records:null,etag:{},failures:0,status:'offline'};states.set(provider,s)}
  if(s.pending)return s.pending;
  if(now()-s.last<TTL*Math.min(6,2**s.failures))return s.records?{...s.records,status:s.status}:null;
  const full=!s.records||now()-s.fullAt>DAY,slot=full?'full':'recent',url='https://aihot.news/api/v1/'+paths[provider]+(full?'':'/recent');
  s.last=now();s.pending=(async()=>{
   try{const headers={'Accept':'application/json','Accept-Encoding':'gzip, br','User-Agent':'aihot-api/2.0.0'};if(s.etag[slot])headers['If-None-Match']=s.etag[slot];
    const r=await fetcher(url,{method:'GET',headers,credentials:'omit',redirect:'error',signal:AbortSignal.timeout(8000)});
    if(r.status===304&&s.records){if(full)s.fullAt=now();s.status=now()-Date.parse(s.records.generatedAt)>1800000?'stale':'live';s.failures=0;return {...s.records,status:s.status}}
    if(!r.ok||Number(r.headers.get('content-length'))>MAX){if(r.status===429||r.status===503){const retry=Number(r.headers.get('retry-after'));if(Number.isFinite(retry)&&retry>0)s.last=now()+Math.min(retry*1000,DAY)-TTL}throw Error('Index unavailable')}
    const reader=r.body.getReader();let size=0;const chunks=[];try{for(;;){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>MAX){await reader.cancel();throw Error('Oversized index')}chunks.push(value)}}finally{reader.releaseLock()}
    const next=normalizeAihot(JSON.parse(Buffer.concat(chunks).toString('utf8')),provider,now());
    if(s.records&&Date.parse(next.generatedAt)<Date.parse(s.records.generatedAt))throw Error('Older index');
    if(full){s.records=next;s.fullAt=now()}else{const from=Date.parse(next.historyFrom);const keep=rows=>rows.filter(x=>Date.parse(x.updatedAt)<from);const merge=(oldRows,newRows)=>[...new Map([...keep(oldRows),...newRows].map(e=>[e.id,e])).values()];s.records={...next,entries:merge(s.records.entries,next.entries),signals:merge(s.records.signals,next.signals)}}
    s.etag[slot]=r.headers.get('etag');s.failures=0;s.status=now()-Date.parse(next.generatedAt)>1800000?'stale':'live';return {...s.records,status:s.status};
   }catch{s.failures=Math.min(s.failures+1,3);s.status='stale';return s.records?{...s.records,status:s.status}:null}
  })().finally(()=>{s.pending=null});return s.pending;
 }return {get,enabled};
}