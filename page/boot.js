(async()=>{
 const message=document.getElementById('message'),open=document.getElementById('open-live');document.getElementById('retry').addEventListener('click',()=>location.reload());
 try{
  const t=await magpie.ready,opts=await magpie.options.get();const p=Number(opts?.port);
  const port=Number.isInteger(p)&&p>1024&&p<=65535?p:19183;
  const service=magpie.service;let u;
  if(typeof service==='string'&&/^https?:\/\//.test(service))u=new URL(service);
  else if(['localhost','127.0.0.1',''].includes(location.hostname)||(location.protocol==='http:'&&location.hostname==='wails.localhost'))u=new URL('http://127.0.0.1:'+port+'/');
  else{message.textContent='请在 Magpie 所在电脑打开此页面。';return}
  u.searchParams.set('theme',t?.dark?'dark':'light');u.searchParams.set('provider','codex');
  // The native page sandbox intentionally disallows network probes.
  // Web proxy has Magpie's own readiness retry handling.
  if(service){location.replace(u.href);return}
  open.addEventListener('click',()=>location.replace(u.href));
  message.textContent='本地服务预热中 · 可先查看随包快照';
  await new Promise(resolve=>setTimeout(resolve,6000));
  open.disabled=false;message.textContent='离线快照 · 点击「打开实时仪表盘」连接本地服务';
 }catch{message.textContent='无法连接服务 · 当前显示离线快照，请稍后重试。'}
})();