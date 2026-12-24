import {createServer} from 'node:http';
import {providers,escapeHTML as h,estimate,sourceURL} from './core.mjs';
import {createFeedCache} from './feed.mjs';
import {createRegistryCache} from './registry.mjs';
import {official,verifiedAt,officialEvents} from './official.mjs';
const statuses={live:'已同步 / live',stale:'上次缓存 / stale',offline:'无法连接 / offline',bundled:'随包快照 / bundled','official-only':'官方查证入口 · 未接入实时临时重置历史'};
const kinds={completed:'已完成 · 索引记录',announced:'预告 · 尚未完成',banked:'赠送重置 · 非自动重置'};
const link=(url,title)=>{const safe=sourceURL(url);return safe?'<a href="'+h(safe)+'" rel="noreferrer">'+h(title)+'</a>':''};
const attr=(p)=>'https://retroaitracker.com/'+p+'-resets';
const css=`*{box-sizing:border-box}html{font-family:system-ui,"Segoe UI","Microsoft YaHei",sans-serif;color-scheme:light dark}body{margin:0;background:var(--bg);color:var(--fg);padding:clamp(16px,3vw,40px);line-height:1.5}body.light{--bg:#f5f6f9;--fg:#172032;--surface:#fff;--border:#cfd8e3;--accent:#245ea8;--muted:#526377}body.dark{--bg:#131922;--fg:#e8edf5;--surface:#1e2835;--border:#39495b;--accent:#91c7ff;--muted:#a9b7c9}header{display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap;align-items:center}h1,h2,p{margin:.35em 0}h1{font-size:1.8rem}p,small{color:var(--muted)}a{color:var(--accent);overflow-wrap:anywhere}nav{display:flex;gap:8px;flex-wrap:wrap;margin:20px 0}nav a,.button{border:1px solid var(--border);border-radius:7px;padding:8px 12px;text-decoration:none;background:var(--surface)}nav a.active{border-color:var(--accent);font-weight:700}section{border:1px solid var(--border);border-radius:10px;background:var(--surface);padding:18px;margin:12px 0}article{border-top:1px solid var(--border);padding:14px 0;overflow-wrap:anywhere}.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px}.metric{font-size:1.3rem;font-weight:700}.label{color:var(--accent);font-weight:650}.source{font-size:.82rem}.status{color:var(--muted);font-size:.85rem}`;
export function render({provider='codex',theme='light',state={status:'offline',feed:{entries:[]}},now=Date.now(),filter='all',officialEntries,registryState}={}){
 provider=Object.hasOwn(providers,provider)?provider:'codex';theme=theme==='dark'?'dark':'light';filter=Object.hasOwn(kinds,filter)?filter:'all';
 const e=[...(state.feed?.entries??[]),...(officialEntries??officialEvents[provider]??[])].sort((a,b)=>Date.parse(b.at)-Date.parse(a.at)),p=estimate(e,now,'completed'),bank=estimate(e,now,'banked'),last=e.find(x=>x.kind==='completed'),visible=e.filter(x=>filter==='all'||x.kind===filter).slice(0,40);
 const q=(v,k=filter,t=theme)=>'?provider='+v+'&amp;theme='+t+'&amp;filter='+k;
 const time=x=>x.dayOnly?h(x.at.slice(0,10))+'（日内时间未知）':h(x.at.replace('T',' ').slice(0,16))+' UTC';
 const forecast=(label,v)=>'<section><h2>'+label+'</h2><div class="metric">'+(v?(v.windowExpired?'参考区间已过，暂不可预测':h(v.earliest)+' ～ '+h(v.latest)+' UTC'):'暂不可预测（样本不足）')+'</div><small>'+(v?'近90天最近 '+v.samples+' 个事件日；中心参考 '+h(v.next)+'，中位间隔 '+v.days+' 天。中间50%历史间隔参考 '+h(v.earliest)+' ～ '+h(v.latest)+' UTC，全范围 '+v.minGap+'–'+v.maxGap+' 天。低置信度，非概率保证'+(v.windowExpired?'，参考窗口已过':v.windowStarted?'，参考窗口已开始':'')+'。':'不足五个独立事件日，或最近事件超过30日。')+'</small></section>';
 const fact=(official[provider]??[]).map(x=>'<article>'+link(x.url,'官方查证入口：'+new URL(x.url).hostname)+'</article>').join('');
 const timeline=visible.map(x=>'<article><span class="label">'+h(x.evidence==='official'?(x.kind==='banked'?'赠送重置 · 官方文档':x.kind==='announced'?'预告 · 官方文档':'已完成 · 官方文档'):(kinds[x.kind]??''))+'</span>　'+time(x)+'<p>'+h(x.scope)+'</p>'+link(x.source,x.evidence==='official'?'官方文档':'查看原帖')+' <small class="source">'+h(sourceURL(x.source)??'')+'</small></article>').join('');
 return '<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="refresh" content="600"><title>Quota Pulse · 额度脉搏</title><style>'+css+'</style></head><body class="'+theme+'"><header><div><h1>Quota Pulse · 额度脉搏</h1><p>仅临时自动重置与赠送重置 · '+Object.keys(providers).length+' 家服务 · 不读取个人账户</p></div><a class="button" href="'+q(provider)+'">刷新 / Refresh</a><a class="button" href="'+q(provider,filter,theme==='dark'?'light':'dark')+'">切换明暗</a></header><nav>'+
 Object.entries(providers).map(([k,v])=>'<a class="'+(k===provider?'active':'')+'" href="'+q(k,'all')+'">'+h(v)+'</a>').join('')+'</nav><div class="status">'+h(statuses[state.status]??state.status)+' · 数据时间 '+h(state.feed?.generatedAt??'未知')+' · '+((provider==='codex'||provider==='claude')?'最快每 10 分钟检查':'待接入授权的实时数据源')+'</div><div class="cards"><section><h2>最近临时自动重置</h2><div class="metric">'+(last?time(last):'没有可核验记录')+'</div><small>公开索引，不代表您的余额到账。</small></section>'+forecast('临时自动重置预测',p)+forecast('临时赠送重置预测',bank)+'</div><section><h2>临时重置公开历史</h2><nav><a href="'+q(provider,'all')+'">全部</a>'+Object.entries(kinds).map(([k,v])=>'<a href="'+q(provider,k)+'">'+h(v)+'</a>').join('')+'</nav>'+(timeline||'<p>暂无此类历史；不能据此判断未发生。</p>')+(provider==='codex'||provider==='claude'?'<p class="source">来源：<a href="'+attr(provider)+'">Retro AI Tracker</a> · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>。按类别、时间与去重重排，预测为本插件派生统计。原帖仍需核验。</p>':'')+'</section><section><h2>官方查证入口（非实时事件源）</h2><small>官方事件表：'+h(registryState?.status??'bundled')+' · 核验时间 '+h(registryState?.checkedAt??verifiedAt)+'；实时索引之外的公开事件需要人工核验，不自动推断。</small>'+fact+'</section></body></html>';
}
export async function startServer({port=19183,cache=createFeedCache(),registry=createRegistryCache()}={}){
 const s=createServer(async(req,res)=>{
  // Public-only viewer; no CORS, no configuration or arbitrary network requests.
  const expected='127.0.0.1:'+s.address().port;
  res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','no-referrer');res.setHeader('Cache-Control','no-store');
  if(req.headers.host!==expected&&req.headers.host!=='localhost:'+s.address().port){res.writeHead(403).end();return}
  if(req.method!=='GET'){res.writeHead(405,{Allow:'GET'}).end();return}
  let url;try{url=new URL(req.url,'http://'+expected)}catch{res.writeHead(400).end();return}
  if(url.pathname!=='/'){res.writeHead(404).end();return}
  const provider=Object.hasOwn(providers,url.searchParams.get('provider'))?url.searchParams.get('provider'):'codex';
  try{const [state,registryState]=await Promise.all([cache.get(provider),registry.get(provider)]);res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'"}).end(render({provider,theme:url.searchParams.get('theme'),filter:url.searchParams.get('filter'),state,registryState,officialEntries:registryState.entries}))}catch{res.writeHead(503).end('Public feed unavailable')}
 });
 await new Promise((resolve,reject)=>{s.once('error',reject);s.listen(port,'127.0.0.1',resolve)});return s;
}
