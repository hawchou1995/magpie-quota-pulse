import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const boot=readFileSync(new URL('../page/boot.js',import.meta.url),'utf8');
async function target(hostname,protocol,service,port=19183){
 const message={textContent:''};let url;
 await runInNewContext(boot,{URL,magpie:{ready:Promise.resolve({dark:true}),options:{get:async()=>({port})},service},location:{hostname,protocol,replace:x=>{url=x}},document:{getElementById:id=>id==='message'?message:{addEventListener(){}}}});
 return {url,message:message.textContent};
}
test('Windows Magpie Wails desktop resolves local page service',async()=>assert.equal((await target('wails.localhost','http:',undefined,19184)).url,'http://127.0.0.1:19184/?theme=dark&provider=codex'));
test('Mac/Linux Wails and local browser keep loopback behavior',async()=>{for(const [host,protocol] of [['localhost','wails:'],['127.0.0.1','http:']])assert.match((await target(host,protocol)).url,/^http:\/\/127\.0\.0\.1:19183\//)});
test('Magpie web uses its supplied service URL',async()=>assert.equal((await target('magpie.example','https:','https://magpie.example/service/')).url,'https://magpie.example/service/?theme=dark&provider=codex'));
test('untrusted host does not use local fallback',async()=>{for(const [host,protocol] of [['evil.example','https:'],['wails.localhost.evil.example','http:'],['wails.localhost','https:']]){const result=await target(host,protocol);assert.equal(result.url,undefined);assert.match(result.message,/Magpie/)}});
