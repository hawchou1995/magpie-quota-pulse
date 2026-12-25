(async()=>{
 const message=document.getElementById('message');document.getElementById('retry').addEventListener('click',()=>location.reload());
 try{
  const t=await magpie.ready,opts=await magpie.options.get();const p=Number(opts?.port);
  const port=Number.isInteger(p)&&p>1024&&p<=65535?p:19183;
  const service=magpie.service;
  let u;
  if(typeof service==='string'&&/^https?:\/\//.test(service))u=new URL(service);
  else if(['localhost','127.0.0.1',''].includes(location.hostname)||(location.protocol==='http:'&&location.hostname==='wails.localhost'))u=new URL('http://127.0.0.1:'+port+'/');
  else{message.textContent='请在 Magpie 所在电脑打开此页面。';return}
  u.searchParams.set('theme',t?.dark?'dark':'light');u.searchParams.set('provider','codex');location.replace(u.href);
 }catch{message.textContent='无法连接本地服务，请检查插件状态或端口设置后重试。'}
})();