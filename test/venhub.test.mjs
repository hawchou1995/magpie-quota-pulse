import test from 'node:test';import assert from 'node:assert/strict';import {normalizeVenhub,createVenhubCache} from '../lib/venhub.mjs';
const now=Date.parse('2026-12-25T01:00Z');const data={api_version:'1',generated_at:'2026-12-25T00:35:00Z',data:[{id:1,vendor:'kimi',at:'2026-10-25T20:14:44Z',class:'regular',scope:'all',url:'https://x.com/Kimi_Moonshot/status/2114450610724708492',author:'Kimi_Moonshot',date_only:false},{id:2,vendor:'qwen',at:'2026-09-22T00:00Z',class:'regular',scope:'all',url:'https://www.alibabacloud.com/help/en/model-studio/token-plan-personal-overview',date_only:true},{id:3,vendor:'kimi',at:'2026-10-25T20:14:44Z',class:'regular',url:'https://x.com/evil/status/123',date_only:false},{id:4,vendor:'kimi',at:'2026-10-25T20:14:44Z',class:'routine',url:'https://x.com/Kimi_Moonshot/status/123'},{id:5,vendor:'codex',at:'2026-10-25T20:14:44Z',class:'regular',url:'https://x.com/thsottiaux/status/123'}]};
test('VenHub confirmed exceptional reset records only; Kimi and Qwen use original links and provenance',()=>{const v=normalizeVenhub(data,now);assert.equal(v.kimi.length,1);assert.equal(v.qwen.length,1);assert.equal(v.kimi[0].sourceName,'VenHub');assert.equal(v.qwen[0].dayOnly,true);assert.equal(v.codex,undefined)});
test('one shared automatic request, conditional cache, 10 minute interval',async()=>{let n=0,t=now;const c=createVenhubCache({now:()=>t,fetcher:async(url,opts)=>{n++;assert.equal(url,'https://venhub.dev/api/v1/resets');assert.equal(opts.credentials,'omit');if(n===2)assert.equal(opts.headers['If-None-Match'],'"1"');return new Response(JSON.stringify(data),{headers:{ETag:'"1"'}})}});const [k,q]=await Promise.all([c.get('kimi'),c.get('qwen')]);assert.equal(n,1);assert.equal(k.entries.length,1);assert.equal(q.entries.length,1);await c.get('kimi');assert.equal(n,1);t+=600001;await c.get('qwen');assert.equal(n,2);assert.equal(await c.get('minimax'),null)});
test('429 retains previously verified data and actual last check while respecting retry-after',async()=>{
 let t=now,n=0;
 const c=createVenhubCache({now:()=>t,fetcher:async()=>{n++;return n===1?new Response(JSON.stringify(data)):n===2?new Response(null,{status:429,headers:{'Retry-After':'3600'}}):new Response(JSON.stringify(data))}});
 await c.get('kimi');t+=600001;
 const checked=t,r=await c.get('kimi');
 assert.equal(r.status,'stale');assert.equal(r.entries.length,1);assert.equal(r.checkedAt,checked);
 t+=3599999;await c.get('qwen');assert.equal(n,2);
 t+=1;await c.get('qwen');assert.equal(n,3);
});
test('initial source failure reports offline instead of falsely suggesting manual-only data',async()=>{
 const c=createVenhubCache({now:()=>now,fetcher:async()=>new Response(null,{status:503})});
 const r=await c.get('kimi');
 assert.ok(r);assert.equal(r.status,'offline');assert.deepEqual(r.entries,[]);assert.equal(r.checkedAt,now);
});
