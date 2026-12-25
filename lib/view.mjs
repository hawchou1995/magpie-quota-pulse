import {providers,escapeHTML as h,estimate,sourceURL} from './core.mjs';
import {official,officialEvents,verifiedAt} from './official.mjs';
const tracked=['codex','claude','kimi','grok','qwen'];
const labels={completed:'已完成',announced:'预告',banked:'赠送'};
const statuses={live:'实时索引',stale:'缓存',offline:'离线',bundled:'随包快照','official-only':'人工核验'};
const clues={kimi:{url:'https://venhub.dev/kimi/resets',label:'公开索引待核验'},grok:{url:'https://quotaresets.com/xai',label:'公开索引待核验'}};
export const externalScript=`document.addEventListener('click',event=>{
 const button=event.target.closest('[data-source]');if(!button)return;
 event.preventDefault();
 let url;try{url=new URL(button.dataset.source);if(url.protocol!=='https:'||url.username||url.password||url.port)return}catch{return}
 if(window.parent!==window)window.parent.postMessage({magpie:1,method:'url.open',params:{url:url.href}},'*');
 else window.open(url.href,'_blank','noopener,noreferrer');
});`;
const css=`
*{box-sizing:border-box}
:root{font-family:"Segoe UI","Microsoft YaHei",system-ui,sans-serif;font-size:14px;color-scheme:light dark;--bg:#f0f1ed;--panel:#fafaf6;--edge:#c9cec8;--line:#dfe2db;--ink:#202624;--muted:#53615e;--accent:#745900;--mark:#ead044;--soft:#f1e9bc;--focus:#6f5900}
body.dark{--bg:#181d1d;--panel:#202727;--edge:#535f5b;--line:#353f3e;--ink:#eef0e7;--muted:#aebcb8;--accent:#efd45a;--mark:#e8cb49;--soft:#41402b;--focus:#f4d85a;color-scheme:dark}
body.light{color-scheme:light}
html,body{margin:0;min-height:100%;background:var(--bg);color:var(--ink)}
body{font-variant-numeric:tabular-nums;line-height:1.55;padding:20px}
::selection{background:var(--mark);color:#1c211d}
main{max-width:1460px;margin:0 auto}
.mast{display:flex;justify-content:space-between;align-items:flex-end;gap:16px;border-bottom:2px solid var(--ink);padding:0 0 12px}
.brand{display:flex;align-items:center;gap:12px}
.brandmark{width:38px;height:38px;flex:none;background:var(--mark);color:#1c211d;padding:6px;clip-path:polygon(0 0,82% 0,100% 18%,100% 100%,0 100%)}
h1{font-size:1.65rem;letter-spacing:-.025em;margin:0;font-weight:700;line-height:1.12}
.sub{font-size:12px;color:var(--muted);margin:3px 0 0}
.controls{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
button,a.action{font:inherit;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:34px;padding:5px 12px;border:1px solid var(--edge);background:var(--panel);color:var(--ink);border-radius:2px}
button:hover,a.action:hover{border-color:var(--accent);background:var(--soft)}
button:active,a.action:active,a[aria-current="true"]{background:var(--soft);border-color:var(--accent)}
button:disabled{cursor:default;color:var(--muted);opacity:.65}
button.primary{background:var(--mark);color:#191f1d;border-color:var(--mark);font-weight:650}
button:focus-visible,a:focus-visible,summary:focus-visible{outline:2px solid var(--focus);outline-offset:3px}
.statusline{display:flex;align-items:center;gap:8px;padding:9px 0;color:var(--muted);font-size:12px;flex-wrap:wrap}
.indicator{width:8px;height:8px;background:var(--mark);display:inline-block;flex:none}
h2{font-size:1rem;margin:0;font-weight:700}
.sectiontitle{display:flex;justify-content:space-between;gap:10px;align-items:center;margin:18px 0 8px}
.caption{color:var(--muted);font-size:12px}
.tablewrap{border:1px solid var(--edge);background:var(--panel);overflow:auto;scrollbar-color:var(--edge) var(--panel)}
table{width:100%;border-collapse:collapse;text-align:left;min-width:690px}
thead{background:var(--soft);color:var(--ink)}
th{font-size:12px;font-weight:650;padding:8px 12px;white-space:nowrap}
td{padding:8px 12px;border-top:1px solid var(--line);vertical-align:top}
td:first-child{font-weight:670;white-space:nowrap}tbody tr:hover{background:var(--soft)}
td strong{font-weight:700}.windowdate{white-space:nowrap}
.meta{font-size:12px;color:var(--muted);display:block;margin-top:2px}
.confidence{font-size:11px;color:var(--accent);font-weight:650}
.missing{color:var(--muted)}
.feed-status{font-size:12px;display:flex;align-items:center;gap:6px}
.feed-status:before{content:"";width:7px;height:7px;border:1px solid var(--edge);background:var(--panel)}
.feed-status.live:before{background:var(--mark);border-color:var(--accent)}
.lower{display:grid;grid-template-columns:minmax(0,3fr) minmax(235px,1fr);gap:20px}
.stream{background:var(--panel);border:1px solid var(--edge)}
.event{display:grid;grid-template-columns:92px minmax(0,1fr) auto;gap:12px;align-items:start;padding:10px 12px;border-bottom:1px solid var(--line)}
.event:last-child{border-bottom:0}
.eventdate{color:var(--muted);font-size:12px}
.eventdate time{color:var(--ink);font-weight:650}
.eventtitle{display:flex;gap:8px;align-items:baseline;flex-wrap:wrap;font-weight:650}
.kind{font-size:11px;font-weight:650;color:var(--accent);padding:0 5px;background:var(--soft)}
.scope{font-size:12px;color:var(--muted);margin:3px 0 0;overflow-wrap:anywhere}
.source{font-size:12px;min-height:30px;padding:3px 8px;white-space:nowrap}
.notes{border-top:1px solid var(--edge);padding-top:12px;color:var(--muted);font-size:12px}
.notes p{margin:0 0 10px}
.notes h3{font-size:13px;color:var(--ink);margin:0 0 6px}
details{color:var(--muted);font-size:12px;margin:7px 0}
summary{cursor:pointer;color:var(--ink);font-weight:600;padding:4px 0}
code{display:block;font-size:11px;overflow-wrap:anywhere;white-space:normal;user-select:text;color:var(--muted);margin-top:4px}
.foot{color:var(--muted);font-size:12px;margin-top:14px;border-top:1px solid var(--edge);padding-top:8px}
@media(max-width:900px){body{padding:12px}.lower{grid-template-columns:1fr;gap:2px}.mast{align-items:flex-start}.event{grid-template-columns:84px minmax(0,1fr) auto}}
@media(max-width:550px){table{min-width:0;display:block}thead{position:absolute;width:1px;height:1px;clip-path:inset(50%);overflow:hidden}tbody{display:block}tr{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));padding:6px 10px;border-bottom:1px solid var(--edge);gap:0 8px}td{display:block;border-top:0;padding:5px 0;overflow-wrap:anywhere}td:first-child{grid-column:1/-1;border-bottom:1px solid var(--line);padding-bottom:7px;display:flex;align-items:baseline;justify-content:space-between}td:not(:first-child):before{display:block;color:var(--muted);font-size:11px;margin-bottom:2px}td:nth-child(2):before{content:"最近自动重置"}td:nth-child(3):before{content:"自动重置参考"}td:nth-child(4):before{content:"赠送重置 / 参考"}td:nth-child(5):before{content:"数据状态"}td:nth-child(6):before{content:"来源"}.mast{flex-direction:column;align-items:stretch}.controls{justify-content:flex-start}.event{grid-template-columns:78px minmax(0,1fr);gap:5px 8px}.event>div:last-child{grid-column:2}.sectiontitle{align-items:baseline}}
`;
const date=x=>h(x.at.slice(0,10));
const time=x=>x.dayOnly?'日期记录':h(x.at.slice(11,16))+' UTC';
function source(url,title='查看原文'){return url?'<button type="button" class="source" data-source="'+h(url)+'" title="'+h(url)+'">'+h(title)+' <svg width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M5 3h8v8M13 3l-8 8M3 6v7h7" stroke="currentColor" stroke-width="1.5"/></svg></button>':''}
function prediction(v){return v&&!v.windowExpired?'<strong><span class="windowdate">'+h(v.earliest)+'</span> — <wbr><span class="windowdate">'+h(v.latest)+'</span></strong><span class="meta confidence">低置信 · '+v.samples+' 个事件日</span>':v?'<span class="missing">参考区间已过，暂不可预测</span>':'<span class="missing" title="暂不可预测：不足五个独立事件日期，或最近事件距今超过30天">样本不足</span>'}
export function renderOverview({states={},theme='light',now=Date.now(),offline=false,registry={},filter='all'}={}){
 theme=theme==='dark'?'dark':'light';
 const all=tracked.flatMap(provider=>[...(states[provider]?.feed?.entries??[]),...(registry[provider]?.entries??officialEvents[provider]??[])].map(e=>({...e,provider}))).sort((a,b)=>Date.parse(b.at)-Date.parse(a.at));
 const forProvider=p=>all.filter(e=>e.provider===p);
 const table=tracked.map(p=>{const st=states[p]??{status:'official-only'},e=forProvider(p),last=e.find(x=>x.kind==='completed'),gift=e.find(x=>x.kind==='banked'),hint=clues[p],a=estimate(e,now,'completed'),b=estimate(e,now,'banked');return '<tr><td>'+h(providers[p])+'<span class="meta">'+(hint&&!e.length?'待核验线索':e.length+' 条事件记录')+'</span></td><td>'+(last?'<strong>'+date(last)+'</strong><span class="meta">'+time(last)+'</span>':'<span class="missing" title="无已核验记录">未核验</span>')+'</td><td>'+prediction(a)+'</td><td>'+(gift?'<strong>'+date(gift)+'</strong><span class="meta">最近赠送</span>':'<span class="missing" title="无已核验记录">未核验</span>')+'<span class="meta">'+prediction(b)+'</span></td><td><span class="feed-status '+h(st.status)+'">'+h(statuses[st.status]??st.status)+'</span><span class="meta">'+h(st.feed?.generatedAt?.slice(0,10)??registry[p]?.checkedAt?.slice(0,10)??verifiedAt)+'</span></td><td>'+(last?source(sourceURL(last.source),last.evidence==='official'?'官方文档':'原帖'):hint?source(hint.url,'待核验线索'):'')+'</td></tr>'}).join('');
 const filtered=all.filter(x=>filter==='all'||x.kind===filter);
 const timeline=filtered.slice(0,15).map(x=>'<article class="event"><div class="eventdate"><time datetime="'+h(x.at)+'">'+date(x)+'</time><br>'+time(x)+'</div><div><div class="eventtitle">'+h(providers[x.provider])+' <span class="kind">'+h(labels[x.kind]??x.kind)+'</span> <span class="caption">'+(x.evidence==='official'?'官方文档':'第三方索引')+'</span></div><p class="scope">'+h(x.scope)+'</p></div><div>'+source(sourceURL(x.source),'原文')+'<details><summary>地址</summary><code>'+h(sourceURL(x.source)??'')+'</code></details></div></article>').join('');
 const sources='<h3>来源与判定</h3><p>临时自动重置与赠送分别预测；样本不足或窗口已过不猜日期。公开记录不代表个人余额到账。</p><p>'+source('https://retroaitracker.com/codex-resets','Codex 索引')+' '+source('https://retroaitracker.com/claude-resets','Claude 索引')+'</p><p>Retro AI Tracker · CC BY 4.0；预测为本插件派生统计，原帖仍需核验。</p><details><summary>公式与其他查证入口</summary><p>近90天最后五至六个独立日期，最近事件不得超过30日；取历史间隔的中位数与中间50%区间，低置信度，并非概率保证。</p>'+source(official.qwen[0].url,'百炼官方')+'</details><details><summary>待核验供应商 · DeepSeek</summary><p>未找到可靠临时自动恢复记录，不占主表。</p>'+source(official.deepseek[0].url,'官方入口')+'</details>';
 const icon='<svg class="brandmark" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M2 17h7l5-12 5 19 5-9h6" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="square"/></svg>';
 const top=offline?'<button id="open-live" type="button" class="primary" disabled>同步实时数据</button><button id="retry" type="button">重试</button>':'<a class="action" href="?theme='+theme+'&amp;filter='+h(filter)+'">刷新</a><a class="action" href="?theme='+(theme==='dark'?'light':'dark')+'&amp;filter='+h(filter)+'">切换明暗</a>';
 const filters=offline?'': '<div class="controls">'+['all','completed','banked','announced'].map(k=>'<a class="action" '+(k===filter?'aria-current="true"':'')+' href="?theme='+theme+'&amp;filter='+k+'">'+h({all:'全部',completed:'自动',banked:'赠送',announced:'预告'}[k])+'</a>').join('')+'</div>';
 return '<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+(offline?'':'<meta http-equiv="refresh" content="600">')+'<title>Quota Pulse · 额度脉搏</title><style>'+css+'</style></head><body class="'+theme+'"><main><header class="mast"><div class="brand">'+icon+'<div><h1>额度脉搏</h1><p class="sub">临时重置情报 / QUOTA PULSE</p></div></div><div class="controls">'+top+'</div></header><div class="statusline" id="message" role="status"><span class="indicator"></span>'+(offline?'随包快照 · 预测基准 '+h(new Date(now).toISOString().slice(0,10))+' UTC · 正在等待 Magpie 服务':'公开数据 · '+h(new Date(now).toISOString().slice(0,16).replace('T',' '))+' UTC · 最快每10分钟更新')+'</div><div class="sectiontitle"><h2>供应商总览</h2><span class="caption">仅非例行重置 · '+h(new Date(now).toISOString().slice(0,10))+' UTC 预测基准</span></div><div class="tablewrap" tabindex="0" aria-label="供应商重置情况"><table><thead><tr><th>供应商</th><th>最近自动重置</th><th>下次自动重置参考</th><th>赠送重置 / 参考</th><th>数据状态</th><th>来源</th></tr></thead><tbody>'+table+'</tbody></table></div><div class="lower"><section><div class="sectiontitle"><h2>近期动态</h2>'+filters+'</div><div class="stream">'+(timeline||'<p class="scope">暂无已核验事件。</p>')+'</div></section><aside><div class="sectiontitle"><h2>数据说明</h2></div><div class="notes">'+sources+'</div></aside></div><p class="foot">不会读取账号、调用模型或自动兑换额度；原文通过 Magpie 在系统浏览器打开。</p></main>'+(offline?'<script src="_magpie/bridge.js"></script><script src="boot.js"></script><script src="sources.js"></script>':'<script>'+externalScript+'</script>')+'</body></html>';
}