import {createServer} from 'node:http';
import {createHash} from 'node:crypto';
import {providers} from './core.mjs';
import {createFeedCache} from './feed.mjs';
import {createRegistryCache} from './registry.mjs';
import {renderOverview,externalScript} from './view.mjs';
export const render=renderOverview;
const hash=createHash('sha256').update(externalScript).digest('base64');
const CSP="default-src 'none'; style-src 'unsafe-inline'; script-src 'sha256-"+hash+"'; base-uri 'none'; form-action 'none'";
export async function startServer({port=19183,cache=createFeedCache(),registry=createRegistryCache()}={}){
 const s=createServer(async(req,res)=>{
  // Public-only viewer. No access to Magpie accounts or arbitrary input URLs.
  const expected='127.0.0.1:'+s.address().port;
  res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','no-referrer');res.setHeader('Cache-Control','no-store');
  if(req.headers.host!==expected&&req.headers.host!=='localhost:'+s.address().port){res.writeHead(403).end();return}
  if(req.method!=='GET'){res.writeHead(405,{Allow:'GET'}).end();return}
  let url;try{url=new URL(req.url,'http://'+expected)}catch{res.writeHead(400).end();return}
  if(url.pathname!=='/'){res.writeHead(404).end();return}
  try{
   const keys=Object.keys(providers),pairs=await Promise.all(keys.map(async p=>[p,await cache.get(p),await registry.get(p)]));
   const states=Object.fromEntries(pairs.map(([p,state])=>[p,state])),records=Object.fromEntries(pairs.map(([p,,record])=>[p,record]));
   const filter=url.searchParams.get('filter'),selected=['all','completed','banked','announced'].includes(filter)?filter:'all';
   res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Content-Security-Policy':CSP}).end(renderOverview({theme:url.searchParams.get('theme'),filter:selected,states,registry:records}));
  }catch{res.writeHead(503,{'Content-Type':'text/plain; charset=utf-8'}).end('Public feed unavailable')}
 });
 await new Promise((resolve,reject)=>{s.once('error',reject);s.listen(port,'127.0.0.1',resolve)});return s;
}