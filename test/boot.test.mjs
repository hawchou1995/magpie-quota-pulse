import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {runInNewContext} from 'node:vm';
const boot=readFileSync(new URL('../page/boot.js',import.meta.url),'utf8');
async function target(hostname,protocol,service,port=19183){
 const message={textContent:''};let url,delay;const open={disabled:true,addEventListener:()=>{}};
 await runInNewContext(boot,{URL,setTimeout:(f,n)=>{delay=n;f()},magpie:{ready:Promise.resolve({dark:true}),options:{get:async()=>({port,aihotPersonalUse:true})},service},location:{hostname,protocol,replace:x=>{url=x}},document:{getElementById:id=>id==='message'?message:id==='open-live'?open:{addEventListener(){}}}});
 return {url,message:message.textContent,open,delay};
}
test('Windows Wails automatically navigates to full live overview after warmup, no click',async()=>{const r=await target('wails.localhost','http:',undefined,19184);assert.equal(r.delay,6000);assert.equal(r.url,'http://127.0.0.1:19184/?theme=dark&filter=all')});
test('Mac/Linux Wails and local browser automatically use intended loopback navigation',async()=>{for(const [host,protocol] of [['localhost','wails:'],['127.0.0.1','http:']])assert.match((await target(host,protocol)).url,/^http:\/\/127\.0\.0\.1:19183\//)});
test('Magpie web uses supported proxy with built-in readiness retry',async()=>assert.equal((await target('magpie.example','https:','https://magpie.example/service/')).url,'https://magpie.example/service/?theme=dark&filter=all'));
test('untrusted host never navigates to loopback',async()=>{for(const [host,protocol] of [['evil.example','https:'],['wails.localhost.evil.example','http:'],['wails.localhost','https:']]){const r=await target(host,protocol);assert.equal(r.url,undefined);assert.equal(r.open.disabled,true);assert.match(r.message,/Magpie/)}});