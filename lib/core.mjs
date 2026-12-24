export const providers = Object.freeze({codex:'OpenAI / Codex',claude:'Claude',kimi:'Kimi',grok:'Grok',deepseek:'DeepSeek',gemini:'Gemini',antigravity:'Antigravity',minimax:'MiniMax',glm:'GLM / Z.ai',qwen:'阿里云百炼 / Qwen',copilot:'GitHub Copilot',ollama:'Ollama Cloud',openrouter:'OpenRouter',workbuddy:'WorkBuddy 国际',trae:'TRAE 国际',volcengine:'火山方舟',stepfun:'阶跃星辰',opencode:'OpenCode Go',cursor:'Cursor'});
const labels = Object.freeze({'Completed':'completed','Reset report':'completed','Announced':'announced','Banked reset':'banked'});
const titles={completed:'Usage reset / 额度重置',announced:'Reset announced / 重置预告',banked:'Banked reset / 可领取重置',policy:'Policy update / 额度规则'};
export const classify=label=>Object.hasOwn(labels,label)?labels[label]:null;
export const escapeHTML=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function sourceURL(value){
 try{const u=new URL(value);if(u.protocol!=='https:'||u.username||u.password||u.port)return null;
 if(['x.com','twitter.com','www.x.com'].includes(u.hostname)&&/^\/[a-zA-Z0-9_]+\/status\/\d+\/?$/.test(u.pathname)){return u.origin+u.pathname}
 if(['help.openai.com','support.claude.com','www.kimi.com','www.kimi.ai','docs.x.ai','x.ai','api-docs.deepseek.com','openai.com','anthropic.com','www.anthropic.com','support.google.com','aistudio.google.com','antigravity.google','platform.minimax.io','docs.z.ai','docs.bigmodel.cn','www.alibabacloud.com','docs.github.com','ollama.com','openrouter.ai','www.workbuddy.ai','www.trae.ai','docs.volcengine.com','platform.stepfun.com','opencode.ai','prod.cursor.com','docs.grok.com'].includes(u.hostname))return u.origin+u.pathname;
 }catch{}return null
}
export function normalizeFeed(raw,provider,now=Date.now()){
 if(!['codex','claude'].includes(provider)||raw?.provider!==provider||!Array.isArray(raw.entries)||!Number.isFinite(Date.parse(raw.generatedAt))||Date.parse(raw.generatedAt)>now+300000)throw new Error('Invalid source payload');
 const entries=[],seen=new Set();
 for(const row of raw.entries.slice(0,1000)){
  const kind=classify(row?.label), at=Date.parse(row?.at), source=sourceURL(row?.source);
  if(!kind||!Number.isFinite(at)||at>now+60000||!source)continue;
  const key=kind+'|'+source+'|'+at;if(seen.has(key))continue;seen.add(key);
  entries.push({kind,at:new Date(at).toISOString(),dayOnly:row.dayOnly===true,source,title:titles[kind],scope:String(row.scope??'未说明 / Not specified').slice(0,600),evidence:kind==='completed'?'indexed-completion':'indexed-announcement'});
 }
 entries.sort((a,b)=>Date.parse(b.at)-Date.parse(a.at));
 return {provider,generatedAt:new Date(raw.generatedAt).toISOString(),entries}
}
export function estimate(entries,now=Date.now(),targetKind='completed'){
 if(!['completed','banked'].includes(targetKind))return null;
 const day=86400000;const days=[...new Set(entries.filter(e=>e.kind===targetKind&&Number.isFinite(Date.parse(e.at))&&Date.parse(e.at)<=now&&Date.parse(e.at)>=now-90*day).map(e=>Math.floor(Date.parse(e.at)/day)))].sort((a,b)=>a-b).slice(-6);
 if(days.length<5||Math.floor(now/day)-days.at(-1)>30)return null;
 const gaps=days.slice(1).map((d,i)=>d-days[i]).sort((a,b)=>a-b);const mid=Math.floor(gaps.length/2);const median=gaps.length%2?gaps[mid]:(gaps[mid-1]+gaps[mid])/2;
 const next=(days.at(-1)+median)*day, minGap=gaps[0],maxGap=gaps.at(-1), date=d=>new Date((days.at(-1)+d)*day).toISOString().slice(0,10);
 const lower=gaps[Math.ceil(gaps.length*0.25)-1],upper=gaps[Math.ceil(gaps.length*0.75)-1],earliest=date(lower),latest=date(upper);
 return {days:median,samples:days.length,next:new Date(next).toISOString().slice(0,10),overdue:now>=next,confidence:'low',minGap,maxGap,earliest,latest,windowExpired:Math.floor(now/day)>days.at(-1)+upper,windowStarted:Math.floor(now/day)>=days.at(-1)+lower};
}
