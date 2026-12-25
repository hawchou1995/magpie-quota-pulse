import {sourceURL} from './core.mjs';
const accounts={codex:['thsottiaux'],claude:['claudeai','anthropicai'],kimi:['kimi_moonshot'],grok:['bot','spacexai','elonmusk'],minimax:['ronny_minimax','minimax_code','minimax__ai'],antigravity:['_mohansolo','antigravity','_anshulr']};
const reports=new Set(['m.ithome.com','www.ithome.com','resetnow.ai','venhub.dev','geminiresets.net','aihot.news','quotaresets.com']);
function reportURL(value){try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password&&!u.port&&reports.has(u.hostname)?u.origin+u.pathname:null}catch{return null}}
export function signalSource(value,provider){const x=sourceURL(value);if(x){const u=new URL(x);if(['x.com','twitter.com','www.x.com'].includes(u.hostname)&&accounts[provider]?.includes(u.pathname.split('/')[1].toLowerCase()))return x}if(provider==='kimi'){const url=reportURL(value);return url&&new URL(url).hostname.endsWith('.ithome.com')?url:null}return null}
export function validateSignals(raw,now=Date.now()){
 const result={};for(const p of Object.keys(accounts)){
  if(!Array.isArray(raw?.[p]))continue;
  const seen=new Set(),events=[];
  for(const row of raw[p].slice(0,200)){const t=Date.parse(row?.at),source=signalSource(row?.source,p),corroboration=reportURL(row?.corroboration);
   if(!Number.isFinite(t)||t>now+60000||!source||!corroboration||!['hint','rolling','announced'].includes(row?.state)||!['automatic','banked','unknown'].includes(row?.action)||typeof row.summary!=='string'||typeof row.scope!=='string')continue;
   const key=source+'|'+row.action;if(seen.has(key))continue;seen.add(key);
   events.push({at:new Date(t).toISOString(),dayOnly:row.dayOnly===true,state:row.state,action:row.action,evidence:'reported',source,corroboration,summary:row.summary.slice(0,500),scope:row.scope.slice(0,300)});
  }
  result[p]=events.sort((a,b)=>Date.parse(b.at)-Date.parse(a.at));
 }return result;
}