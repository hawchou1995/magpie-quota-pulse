import {startServer} from './lib/server.mjs';
import {createFeedCache} from './lib/feed.mjs';
import {createRegistryCache} from './lib/registry.mjs';
let running;
export default {id:'magpie-quota-pulse',server:async (_input,options)=>{
  const value=Number(options?.port);
  const port=Number.isInteger(value)&&value>1024&&value<=65535?value:19183;
  if(!running){
   const cache=createFeedCache(),registry=createRegistryCache();
   running=startServer({port,cache,registry}).then(server=>{
    // Refresh public feeds only, without touching any account.
    const tick=()=>Promise.allSettled([...['codex','claude'].map(p=>cache.get(p)),registry.get('qwen')]);
    void tick(); const timer=setInterval(tick,600000);timer.unref?.();
    server.once('close',()=>clearInterval(timer));return server;
   }).catch(e=>{running=null;throw e});
  }
  await running;return {};
}};
