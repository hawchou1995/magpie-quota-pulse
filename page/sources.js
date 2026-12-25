document.addEventListener('click',event=>{
 const button=event.target.closest('[data-source]');if(!button)return;
 event.preventDefault();
 let url;try{url=new URL(button.dataset.source);if(url.protocol!=='https:'||url.username||url.password||url.port)return}catch{return}
 if(window.parent!==window)window.parent.postMessage({magpie:1,method:'url.open',params:{url:url.href}},'*');
 else window.open(url.href,'_blank','noopener,noreferrer');
});
if(document.body?.dataset?.live==='true'){
 const refresh=()=>{if(document.querySelector(':popover-open')){setTimeout(refresh,30000);return}location.reload()};
 setTimeout(refresh,600000);
}