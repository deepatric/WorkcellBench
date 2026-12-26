// Keep compressed bytes, not dozens of active video decoders. This bank
// belongs to the production site only. Local files already live on disk.
function webDelivery(){
 return document.documentElement.dataset.opening==='live'&&/^https?:$/.test(location.protocol)&&params.get('quality')!=='original'
}
function stillFor(c,kind){
 if(webDelivery())return 'assets/quick/'+c.id+'-'+kind+'.webp'
 return kind==='poster'?'assets/posters/'+c.id+'.jpg':kind==='main'?actionPath(c)+'.jpg':stepPath(c)+'.jpg'
}
const clipBank=(()=>{
 const main=id=>'assets/stream/'+id+'-main.mp4'
 const views=id=>'assets/stream/'+id+'-views.mp4'
 const enabled=webDelivery()
 const ready=new Map(),queue=new Set(),requests=new Map()
 const cacheName='wcb-20261227-r1-'+new URL('.',location.href).pathname
 let storage,started=false,prepared,preparedId,pumpTimer
 const persistent=()=>storage||(storage=Promise.resolve().then(()=>window.caches.open(cacheName)).catch(()=>null))
 const slow=()=>navigator.connection?.saveData||['slow-2g','2g'].includes(navigator.connection?.effectiveType)
 function setup(){
  if(started||!enabled)return
  started=true
  const first=['C02','B05','A03','D01','E01','F01']
  const order=[...new Set(['B05','A01','F01',...CELLS.map(c=>c.id)])]
  for(const file of [main('C02'),...order.slice(0,3).map(views),...first.map(main),...order.map(views),...order.map(main)]){
   if(!ready.has(file)&&!requests.has(file))queue.add(file)
  }
  pump()
 }
 function pump(){
  if(!started||document.hidden||slow()||!navigator.onLine)return
  // A single low-priority reader leaves room for the selected view, images
  // and the media element currently on screen.
  if(requests.size||!queue.size)return
  const file=queue.values().next().value
  queue.delete(file)
  load(file,false).catch(()=>{})
 }
 async function read(file,urgent){
  const cache=await persistent()
  const url=new URL(file,document.baseURI).href
  let res=await cache?.match(url).catch(()=>null)
  if(!res){
   const abort=new AbortController()
   const timer=setTimeout(()=>abort.abort(),30000)
   try{
    res=await fetch(url,{priority:urgent?'high':'low',signal:abort.signal,cache:'force-cache'})
    if(!res.ok||res.status!==200||!res.headers.get('content-type')?.startsWith('video/'))throw Error('Video unavailable')
    const blob=await res.blob()
    if(blob.size<1000)throw Error('Incomplete video')
    if(cache)cache.put(url,new Response(blob,{headers:{'Content-Type':blob.type}})).catch(()=>{})
    return URL.createObjectURL(blob)
   }finally{clearTimeout(timer)}
  }
  return URL.createObjectURL(await res.blob())
 }
 function load(file,urgent=true){
  if(ready.has(file))return Promise.resolve(ready.get(file))
  if(requests.has(file))return requests.get(file)
  queue.delete(file)
  const job=read(file,urgent).then(url=>{ready.set(file,url);return url}).finally(()=>{
   requests.delete(file)
   clearTimeout(pumpTimer)
   pumpTimer=setTimeout(pump,90)
  })
  requests.set(file,job)
  return job
 }
 function apply(v,file,fallback){
  if(v.dataset.loading===file||v.hasAttribute('src'))return
  v.dataset.loading=file
  const attach=src=>{
   if(v.dataset.loading!==file)return
   delete v.dataset.loading
   if(!v.isConnected&&prepared!==v)return
   if(v.isConnected&&v.id!=='movie'&&!v.autoplay&&(!canShow()||!onStage.has(v.closest('section')?.id)))return
   v.src=src
   if(v.isConnected&&!document.hidden)v.play().catch(()=>{})
  }
  if(ready.has(file))attach(ready.get(file))
  else load(file).then(attach,()=>attach(fallback||file))
 }
 function prime(id){
  const c=cell(id)
  if(!c||preparedId===id)return
  if(prepared){prepared.removeAttribute('src');prepared.load()}
  const v=document.createElement('video')
  prepared=v;preparedId=id
  v.muted=true;v.loop=true;v.playsInline=true;v.disablePictureInPicture=true
  v.preload='auto'
  if(enabled)apply(v,views(id),stepPath(c)+'.mp4')
  else v.src=stepPath(c)+'.mp4'
 }
 function show(c){
  prime(c.id)
  const v=prepared
  v.id='movie';v.setAttribute('aria-label',c.en.title+', main and wrist cameras')
  v.autoplay=true
  if(!v.readyState)v.poster=stillFor(c,'views')
  document.querySelector('.movieFrame').replaceChildren(v)
  prepared=null;preparedId=''
  if(v.hasAttribute('src'))v.play().catch(()=>{})
 }
 function prefer(key){
  if(enabled&&!ready.has(key)&&!requests.has(key))load(key).catch(()=>{})
 }
 function route(h){
  const [section,id]=h.split('/')
  if(section==='poster')prime(id)
  if(!enabled)return
  if(section==='challenge')prefer(main('C02'))
  if(section==='families')prefer(main(familyData()[abc.indexOf(selectedGroup)-1][0]))
  if(section==='list'||section==='factory'||section==='poster'||section==='cell'||section==='aisle')setup()
 }
 if(document.documentElement.dataset.opening==='live'){
  let intent=0
  const hint=e=>{
   const node=e.target.closest?.('a[href^="#poster/"],button[data-group],.station[data-station]')
   if(!node||(e.relatedTarget instanceof Node&&node.contains(e.relatedTarget)))return
   clearTimeout(intent)
   const prepare=()=>{
    if(!node.isConnected)return
    if(node.hash?.startsWith('#poster/'))prime(node.hash.split('/')[1])
    if(node.dataset.group&&abc.indexOf(node.dataset.group)>0)prefer(main(familyData()[abc.indexOf(node.dataset.group)-1][0]))
    if(node.dataset.station)prefer(main(node.dataset.station))
   }
   if(e.type==='pointerover')intent=setTimeout(()=>{if(node.matches(':hover'))prepare()},75)
   else prepare()
  }
  for(const type of ['pointerover','focusin','pointerdown'])document.addEventListener(type,hint,{passive:true})
 }
 if(enabled){
  document.addEventListener('visibilitychange',pump)
  window.addEventListener('online',pump)
  window.addEventListener('load',()=>{if(!document.getElementById('opening'))setTimeout(setup,400)},{once:true})
 }
 return {main,views,setup,apply,route,prime,show,has:key=>ready.has(key),count:()=>ready.size}
})()
