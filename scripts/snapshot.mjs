// Maintainer-only, explicit opt-in refresh of bundled public data.
import {fetchPublicFeed} from '../lib/feed.mjs';
import {normalizeFeed,classify,sourceURL} from '../lib/core.mjs';
import {mkdir,writeFile} from 'node:fs/promises';
const dir=new URL('../data/',import.meta.url);
await mkdir(dir,{recursive:true});
for(const p of ['codex','claude']){
 const r=await fetchPublicFeed(p);const f=normalizeFeed(r,p);
 const seen=new Set();const entries=r.entries.filter(x=>{const k=classify(x?.label),u=sourceURL(x?.source),at=Date.parse(x?.at),key=k+'|'+u+'|'+at;if(!k||!u||!Number.isFinite(at)||at>Date.now()+60000||seen.has(key))return false;seen.add(key);return true;}).map(x=>({at:x.at,dayOnly:x.dayOnly===true,label:x.label,source:sourceURL(x.source),scope:String(x.scope??'').slice(0,600)}));
 const out={provider:p,generatedAt:f.generatedAt,license:'CC BY 4.0',attribution:'Retro AI Tracker, https://retroaitracker.com/'+p+'-resets',entries};
 await writeFile(new URL(p+'.json',dir),JSON.stringify(out,null,2)+'\n');console.log(p, entries.length, f.generatedAt);
}
