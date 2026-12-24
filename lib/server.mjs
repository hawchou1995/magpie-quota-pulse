import {createServer} from 'node:http';
import {providers,escapeHTML as h,estimate,sourceURL} from './core.mjs';
import {createFeedCache} from './feed.mjs';
import {official,verifiedAt} from './official.mjs';
const statuses={live:'已同步 / live',stale:'上次缓存 / stale',offline:'无法连接 / offline',bundled:'随包快照 / bundled','official-only':'官方规则（无实时历史源）'};
const kinds={completed:'已完成 · 索引记录',announced:'预告 · 尚未完成',banked:'可领取 · 非自动重置',policy:'额度规则'};
const link=(url,title)=>{const safe=sourceURL(url);return safe?'<a href="'+h(safe)+'" rel="noreferrer">'+h(title)+'</a>':''};
const attr=(p)=>'https://retroaitracker.com/'+p+'-resets';
const css=`*{box-sizing:border-box}html{font-family:system-ui,"Segoe UI","Microsoft YaHei",sans-serif;color-scheme:light dark}body{margin:0;background:var(--bg);color:var(--fg);padding:clamp(16px,3vw,40px);line-height:1.5}body.light{--bg:#f5f6f9;--fg:#172032;--surface:#fff;--border:#cfd8e3;--accent:#245ea8;--muted:#526377}body.dark{--bg:#131922;--fg:#e8edf5;--surface:#1e2835;--border:#39495b;--accent:#91c7ff;--muted:#a9b7c9}header{display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap;align-items:center}h1,h2,p{margin:.35em 0}h1{font-size:1.8rem}p,small{color:var(--muted)}a{color:var(--accent);overflow-wrap:anywhere}nav{display:flex;gap:8px;flex-wrap:wrap;margin:20px 0}nav a,.button{border:1px solid var(--border);border-radius:7px;padding:8px 12px;text-decoration:none;background:var(--surface)}nav a.active{border-color:var(--accent);font-weight:700}section{border:1px solid var(--border);border-radius:10px;background:var(--surface);padding:18px;margin:12px 0}article{border-top:1px solid var(--border);padding:14px 0;overflow-wrap:anywhere}.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px}.metric{font-size:1.3rem;font-weight:700}.label{color:var(--accent);font-weight:650}.source{font-size:.82rem}.status{color:var(--muted);font-size:.85rem}`;
export function render({provider='codex',theme='light',state={status:'offline',feed:{entries:[]}},now=Date.now(),filter='all'}={}){
 provider=Object.hasOwn(providers,provider)?provider:'codex';theme=theme==='dark'?'dark':'light';filter=Object.hasOwn(kinds,filter)?filter:'all';
 const e=state.feed?.entries??[],p=estimate(e,now),last=e.find(x=>x.kind==='completed'),visible=e.filter(x=>filter==='all'||x.kind===filter).slice(0,40);
 const q=(v,k=filter,t=theme)=>'?provider='+v+'&amp;theme='+t+'&amp;filter='+k;
 const time=x=>x.dayOnly?h(x.at.slice(0,10))+' UTC（日内时间未知）':h(x.at.replace('T',' ').slice(0,16))+' UTC';
 const fact=(official[provider]??[]).map(x=>'<article><b>'+h(x.title)+'</b><p>'+h(x.text)+'</p>'+link(x.url,'官方原文')+'</article>').join('');
 const timeline=visible.map(x=>'<article><span class="label">'+h(kinds[x.kind]??'')+'</span>　'+time(x)+'<p>'+h(x.scope)+'</p>'+link(x.source,'查看原帖')+' <small class="source">'+h(sourceURL(x.source)??'')+'</small></article>').join('');
 return '<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="refresh" content="600"><title>Quota Pulse · 额度脉搏</title><style>'+css+'</style></head><body class="'+theme+'"><header><div><h1>Quota Pulse · 额度脉搏</h1><p>公开额度动态 · 不读取个人账户</p></div><a class="button" href="'+q(provider)+'">刷新 / Refresh</a><a class="button" href="'+q(provider,filter,theme==='dark'?'light':'dark')+'">切换明暗</a></header><nav>'+
 Object.entries(providers).map(([k,v])=>'<a class="'+(k===provider?'active':'')+'" href="'+q(k,'all')+'">'+h(v)+'</a>').join('')+'</nav><div class="status">'+h(statuses[state.status]??state.status)+' · 数据时间 '+h(state.feed?.generatedAt??'未知')+' · 最快每 10 分钟检查</div><div class="cards"><section><h2>最近完成</h2><div class="metric">'+(last?time(last):'没有可核验记录')+'</div><small>公开索引，不代表您的余额到账。</small></section><section><h2>下一次参考</h2><div class="metric">'+(p?h(p.next)+' UTC · '+(p.overdue?'已过参考日期':'低置信度'):'样本不足 / Insufficient history')+'</div><p>'+(p?'近 90 天最近 '+p.samples+' 个完成日期，中位间隔 '+p.days+' 天（实测间隔 '+p.minGap+'–'+p.maxGap+' 天）。不是官方预测。':'无固定周期，不作推测。')+'</p></section></div><section><h2>公开历史</h2><nav><a href="'+q(provider,'all')+'">全部</a>'+Object.entries(kinds).map(([k,v])=>'<a href="'+q(provider,k)+'">'+h(v)+'</a>').join('')+'</nav>'+(timeline||'<p>暂无此类历史；不能据此判断未发生。</p>')+(provider==='codex'||provider==='claude'?'<p class="source">来源：<a href="'+attr(provider)+'">Retro AI Tracker</a> · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>。按类别、时间与去重重排，预测为本插件派生统计。原帖仍需核验。</p>':'')+'</section><section><h2>官方规则与公告</h2><small>人工核验：'+verifiedAt+'；点原文核对最新状态。</small>'+fact+'</section></body></html>';
}
export async function startServer({port=19183,cache=createFeedCache()}={}){
 const s=createServer(async(req,res)=>{
  // Public-only viewer; no CORS, no configuration or arbitrary network requests.
  const expected='127.0.0.1:'+s.address().port;
  res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','no-referrer');res.setHeader('Cache-Control','no-store');
  if(req.headers.host!==expected&&req.headers.host!=='localhost:'+s.address().port){res.writeHead(403).end();return}
  if(req.method!=='GET'){res.writeHead(405,{Allow:'GET'}).end();return}
  let url;try{url=new URL(req.url,'http://'+expected)}catch{res.writeHead(400).end();return}
  if(url.pathname!=='/'){res.writeHead(404).end();return}
  const provider=Object.hasOwn(providers,url.searchParams.get('provider'))?url.searchParams.get('provider'):'codex';
  try{const state=await cache.get(provider);res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'"}).end(render({provider,theme:url.searchParams.get('theme'),filter:url.searchParams.get('filter'),state}))}catch{res.writeHead(503).end('Public feed unavailable')}
 });
 await new Promise((resolve,reject)=>{s.once('error',reject);s.listen(port,'127.0.0.1',resolve)});return s;
}
