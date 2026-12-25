import {providers,escapeHTML as h,estimate,sourceURL} from './core.mjs';
import {official,officialEvents,verifiedAt,reportedSignals} from './official.mjs';
import {forecastHistory,latestSignal} from './prediction.mjs';
const tracked=['codex','claude','antigravity','kimi','minimax','grok','qwen'];
const labels={completed:'已完成',announced:'预告',banked:'赠送'};
const statuses={live:'实时索引',stale:'缓存',offline:'离线',bundled:'随包快照','official-only':'人工核验','optional-off':'本地直连未启用'};
const clues={kimi:{url:'https://venhub.dev/kimi/resets',label:'公开索引待核验'},grok:{url:'https://quotaresets.com/xai',label:'公开索引待核验'}};
export const externalScript=`document.addEventListener('click',event=>{
 const button=event.target.closest('[data-source]');if(!button)return;
 event.preventDefault();
 let url;try{url=new URL(button.dataset.source);if(url.protocol!=='https:'||url.username||url.password||url.port)return}catch{return}
 if(window.parent!==window)window.parent.postMessage({magpie:1,method:'url.open',params:{url:url.href}},'*');
 else window.open(url.href,'_blank','noopener,noreferrer');
});
if(document.body?.dataset?.live==='true'){
 const refresh=()=>{if(document.querySelector(':popover-open')){setTimeout(refresh,30000);return}location.reload()};
 setTimeout(refresh,600000);
}`;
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
table{width:100%;border-collapse:collapse;text-align:left;min-width:690px;table-layout:fixed}col:nth-child(1){width:19%}col:nth-child(2){width:13%}col:nth-child(3){width:23%}col:nth-child(4){width:19%}col:nth-child(5){width:12%}col:nth-child(6){width:14%}td{overflow-wrap:anywhere}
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
.event{display:grid;grid-template-columns:92px minmax(0,1fr) 150px;gap:12px;align-items:start;padding:10px 12px;border-bottom:1px solid var(--line)}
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
.popover-action{font-size:12px;border:0;padding:2px 0;background:transparent;color:var(--accent);min-height:26px;text-align:left}.popover-action:hover{background:transparent;text-decoration:underline} [popover]{position:fixed;inset:0;margin:auto;width:min(560px,90vw);height:max-content;max-height:80vh;overflow:auto;background:var(--panel);color:var(--ink);padding:20px;border:1px solid var(--edge);box-shadow:0 8px 30px #0004;border-top:3px solid var(--mark)}[popover]::backdrop{background:#20262444}.popup-head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:10px}.popup-head h3{font-size:16px;margin:0}.popup-body{line-height:1.65;overflow-wrap:anywhere;color:var(--muted)}
.foot{color:var(--muted);font-size:12px;margin-top:14px;border-top:1px solid var(--edge);padding-top:8px}
@media(max-width:900px){body{padding:12px}.lower{grid-template-columns:1fr;gap:2px}.mast{align-items:flex-start}.event{grid-template-columns:84px minmax(0,1fr) 150px}}
@media(max-width:550px){table{min-width:0;display:block}thead{position:absolute;width:1px;height:1px;clip-path:inset(50%);overflow:hidden}tbody{display:block}tr{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));padding:6px 10px;border-bottom:1px solid var(--edge);gap:0 8px}td{display:block;border-top:0;padding:5px 0;overflow-wrap:anywhere}td:first-child{grid-column:1/-1;border-bottom:1px solid var(--line);padding-bottom:7px;display:flex;align-items:baseline;justify-content:space-between}td:not(:first-child):before{display:block;color:var(--muted);font-size:11px;margin-bottom:2px}td:nth-child(2):before{content:"最近自动重置"}td:nth-child(3):before{content:"自动重置参考"}td:nth-child(4):before{content:"赠送重置 / 参考"}td:nth-child(5):before{content:"数据状态"}td:nth-child(6):before{content:"来源"}.mast{flex-direction:column;align-items:stretch}.controls{justify-content:flex-start}.event{grid-template-columns:78px minmax(0,1fr);gap:5px 8px}.event>div:last-child{grid-column:2}.sectiontitle{align-items:baseline}}
`;
const cnTime=at=>new Date(Date.parse(at)+8*3600000).toISOString();
const date=x=>h(x.dayOnly?x.at.slice(0,10):cnTime(x.at).slice(0,10));
const time=x=>x.dayOnly?'日期记录':h(cnTime(x.at).slice(11,16))+' UTC+8';
function source(url,title='查看原文'){return url?'<button type="button" class="source" data-source="'+h(url)+'" title="在系统浏览器打开">'+h(title)+' <svg width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M5 3h8v8M13 3l-8 8M3 6v7h7" stroke="currentColor" stroke-width="1.5"/></svg></button>':''}
const reasons={few:'样本不足',span:'观察跨度不足',stale:'数据过期',old:'最近事件过久',expired:'参考区间已过，暂不可预测'};
const signalLabels={hint:'线索',announced:'公告待核验',rolling:'执行中'};
const actionLabels={automatic:'自动恢复',banked:'重置卡',unknown:'形式未知'};
function popup(id,title,body){return '<button type="button" class="popover-action" popovertarget="'+h(id)+'">'+h(title)+'</button><div id="'+h(id)+'" popover><div class="popup-head"><h3>'+h(title)+'</h3><button type="button" popovertarget="'+h(id)+'" popovertargetaction="hide">关闭</button></div><div class="popup-body">'+body+'</div></div>'}
function prediction(v,id){const stat=v.intervals?' · 中位 '+v.medianDays+' 天':'';
 const detail=v.originalStart?popup(id,'间隔与回测','原始参考区间 '+h(v.originalStart)+' — '+h(v.originalEnd)+'。历史 '+v.minGap+'–'+v.maxGap+' 天；中位 '+v.medianDays+' 天；观察跨度 '+v.spanDays+' 天。'+(v.tested?'历史滚动回测 '+v.hits+'/'+v.tested+' 落入中间50%参考区间，中心误差 '+v.meanAbsErrorDays+' 天；非未来概率。':'回测样本不足。')):'';
 return v.reason?'<span class="missing" title="暂不可预测：至少10个精确可比事件、完整观察跨度、及时数据">'+h(reasons[v.reason])+(v.reason==='few'?' · '+v.samples+'/10':'')+'</span>'+(v.intervals?'<span class="meta">中位 '+v.medianDays+' 天</span>':'')+detail:'<strong><span class="windowdate">'+h(v.remainingStart)+'</span> — <wbr><span class="windowdate">'+h(v.remainingEnd)+'</span></strong><span class="meta confidence">'+(v.windowStarted?'参考窗口已开始 · ':'')+'低置信 · '+v.samples+' 条'+stat+'</span>'+detail;
}
export function renderOverview({states={},theme='light',now=Date.now(),offline=false,registry={},filter='all'}={}){
 theme=theme==='dark'?'dark':'light';
 const all=tracked.flatMap(provider=>[...(states[provider]?.feed?.entries??[]),...(registry[provider]?.entries??officialEvents[provider]??[])].map(e=>({...e,provider}))).sort((a,b)=>Date.parse(b.at)-Date.parse(a.at));
 const forProvider=p=>all.filter(e=>e.provider===p);
 const signals=tracked.flatMap(provider=>(registry[provider]?.signals??reportedSignals[provider]??[]).map(x=>({...x,provider,kind:'signal'})));
 const recent=p=>latestSignal(signals.filter(x=>x.provider===p),now);
 const table=tracked.map(p=>{const st=states[p]??{status:offline?'bundled':['antigravity','minimax','grok'].includes(p)?'optional-off':'official-only'},e=forProvider(p),last=e.find(x=>x.kind==='completed'),gift=e.find(x=>x.kind==='banked'),hint=clues[p],signal=recent(p),asOf=st.feed?.generatedAt??registry[p]?.checkedAt??verifiedAt,a=forecastHistory(e,now,'completed',{asOf}),b=forecastHistory(e,now,'banked',{asOf});return '<tr><td>'+h(providers[p])+'<span class="meta">'+(signal?signalLabels[signal.state]+' · '+actionLabels[signal.action]:hint&&!e.length?'待核验线索':e.length+' 条事件记录')+'</span></td><td>'+(last?'<strong>'+date(last)+'</strong><span class="meta">'+(last.sourceName==='AIHOT'?'索引确认帖 · ':'')+time(last)+'</span>':'<span class="missing" title="无已核验记录">未核验</span>')+'</td><td>'+prediction(a,'stats-'+p+'-auto')+'</td><td>'+(gift?'<strong>'+date(gift)+'</strong><span class="meta">最近赠送</span>':'<span class="missing" title="无已核验记录">未核验</span>')+'<span class="meta">'+prediction(b,'stats-'+p+'-bank')+'</span></td><td><span class="feed-status '+h(st.status)+'">'+h((st.sourceName?st.sourceName+' · ':'')+(statuses[st.status]??st.status))+'</span><span class="meta">'+h(st.feed?.generatedAt?cnTime(st.feed.generatedAt).slice(0,10):registry[p]?.checkedAt?cnTime(registry[p].checkedAt).slice(0,10):verifiedAt)+'</span>'+(Number.isFinite(st.checkedAt)?'<span class="meta">检查 '+h(cnTime(new Date(st.checkedAt).toISOString()).slice(11,16))+'</span>':'')+'</td><td>'+(signal?source(signal.source,signalLabels[signal.state])+'<span class="meta">'+date(signal)+' · '+h(actionLabels[signal.action])+'</span>':last?source(sourceURL(last.source),last.evidence==='official'?'官方文档':'原帖'):hint?source(hint.url,'待核验线索'):'')+'</td></tr>'}).join('');
 const filtered=[...all,...signals].sort((a,b)=>Date.parse(b.at)-Date.parse(a.at)).filter(x=>filter==='all'||x.kind===filter||(filter==='announced'&&x.kind==='signal'));
 const timeline=filtered.slice(0,15).map(x=>'<article class="event"><div class="eventdate"><time datetime="'+h(x.at)+'">'+date(x)+'</time><br>'+time(x)+'</div><div><div class="eventtitle">'+h(providers[x.provider])+' <span class="kind">'+h(x.kind==='signal'?signalLabels[x.state]+' · '+actionLabels[x.action]:(x.sourceName==='AIHOT'?'索引确认':(labels[x.kind]??x.kind)))+'</span> <span class="caption">'+(x.evidence==='reported'?'公开报道，原帖待核验':x.evidence==='official'?'官方文档':x.sourceName==='AIHOT'?'AIHOT 索引确认帖':x.sourceName==='VenHub'?'VenHub 索引确认':'第三方索引')+'</span></div><p class="scope">'+h(x.kind==='signal'?x.summary+'；'+x.scope:x.scope)+'</p></div><div>'+source(x.kind==='signal'?x.source:sourceURL(x.source),'原文')+(x.kind==='signal'?' '+source(x.corroboration,'佐证'):'')+'</div></article>').join('');
 const sources='<h3>来源与判定</h3><p>信号优先展示：线索、公告、执行中分开；未确认不计完成。历史自动与发卡分别预测。公开记录不代表个人余额到账。</p><p>'+source('https://retroaitracker.com/codex-resets','Codex 索引')+' '+source('https://retroaitracker.com/claude-resets','Claude 索引')+'</p><p>Retro AI Tracker · CC BY 4.0。'+source('https://venhub.dev','Data from VenHub')+' 可选 AIHOT 本地直连仅供个人非商业或内部用途；其他用途须授权。未启用时显示人工维护的证据。预测为独立派生统计，原帖仍需核验。</p>'+popup('rules','公式与其他查证入口','<p>近180天至少10条精确可比的确认记录；跨度至少30天，最新事件不超过30天；数据不超过48小时。主表显示北京时间从今天开始的剩余参考区间；原始历史区间、中位数、范围和滚动回测在详情中，不是未来概率。</p>'+source(official.qwen[0].url,'百炼官方'))+' '+popup('unverified','待核验供应商 · DeepSeek','<p>未找到可靠临时自动恢复记录，不占主表。</p>'+source(official.deepseek[0].url,'官方入口'));
 const icon='<svg class="brandmark" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M2 17h7l5-12 5 19 5-9h6" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="square"/></svg>';
 const top=offline?'<button id="open-live" type="button" class="primary" disabled>同步实时数据</button><button id="retry" type="button">重试</button>':'<a class="action" href="?theme='+theme+'&amp;filter='+h(filter)+'">刷新</a><a class="action" href="?theme='+(theme==='dark'?'light':'dark')+'&amp;filter='+h(filter)+'">切换明暗</a>';
 const filters=offline?'': '<div class="controls">'+['all','completed','banked','announced'].map(k=>'<a class="action" '+(k===filter?'aria-current="true"':'')+' href="?theme='+theme+'&amp;filter='+k+'">'+h({all:'全部',completed:'自动',banked:'赠送',announced:'预告'}[k])+'</a>').join('')+'</div>';
 return '<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Quota Pulse · 额度脉搏</title><style>'+css+'</style></head><body class="'+theme+'" data-live="'+(!offline)+'"><main><header class="mast"><div class="brand">'+icon+'<div><h1>额度脉搏</h1><p class="sub">临时重置情报 / QUOTA PULSE</p></div></div><div class="controls">'+top+'</div></header><div class="statusline" id="message" role="status"><span class="indicator"></span>'+(offline?'随包快照 · 预测基准 '+h(new Date(now).toISOString().slice(0,10))+' UTC · 正在等待 Magpie 服务':'公开数据 · '+h(cnTime(new Date(now).toISOString()).slice(0,16).replace('T',' '))+' UTC+8 · 最快每10分钟更新')+'</div><div class="sectiontitle"><h2>供应商总览</h2><span class="caption">仅非例行重置 · '+h(cnTime(new Date(now).toISOString()).slice(0,10))+' 北京时间 · 预测基准</span></div><div class="tablewrap" tabindex="0" aria-label="供应商重置情况"><table><colgroup><col><col><col><col><col><col></colgroup><thead><tr><th>供应商</th><th>最近自动重置</th><th>下次自动重置参考</th><th>赠送重置 / 参考</th><th>数据状态</th><th>最新信号 / 来源</th></tr></thead><tbody>'+table+'</tbody></table></div><div class="lower"><section><div class="sectiontitle"><h2>近期动态</h2>'+filters+'</div><div class="stream">'+(timeline||'<p class="scope">暂无已核验事件。</p>')+'</div></section><aside><div class="sectiontitle"><h2>数据说明</h2></div><div class="notes">'+sources+'</div></aside></div><p class="foot">不会读取账号、调用模型或自动兑换额度；原文通过 Magpie 在系统浏览器打开。</p></main>'+(offline?'<script src="_magpie/bridge.js"></script><script src="boot.js"></script><script src="sources.js"></script>':'<script>'+externalScript+'</script>')+'</body></html>';
}