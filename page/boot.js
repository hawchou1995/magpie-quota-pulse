(async()=>{
 const message=document.getElementById('message'),open=document.getElementById('open-live');document.getElementById('retry').addEventListener('click',()=>location.reload());
 try{
  const t=await magpie.ready,opts=await magpie.options.get();const p=Number(opts?.port);
  const port=Number.isInteger(p)&&p>1024&&p<=65535?p:19183;
  const service=magpie.service;let u;
  if(typeof service==='string'&&/^https?:\/\//.test(service))u=new URL(service);
  else if(['localhost','127.0.0.1',''].includes(location.hostname)||(location.protocol==='http:'&&location.hostname==='wails.localhost'))u=new URL('http://127.0.0.1:'+port+'/');
  else{message.textContent='请在 Magpie 所在电脑打开此页面。';return}
  document.body?.classList.toggle('dark',!!t?.dark);document.body?.classList.toggle('light',!t?.dark);
  u.searchParams.set('theme',t?.dark?'dark':'light');u.searchParams.set('filter','all');
  if(service){location.replace(u.href);return}
  // Native sandbox does not permit a network readiness probe. The same full
  // overview stays visible; sync is explicit and never required to view data.
  open.addEventListener('click',()=>location.replace(u.href));
  message.textContent='随包快照 · 本地服务启动中';
  await new Promise(resolve=>setTimeout(resolve,6000));
  open.disabled=false;message.textContent='随包快照 · 查看全量重置总览，点击同步更新';
 }catch{message.textContent='随包快照 · 实时服务不可用，可重试。'}
})();