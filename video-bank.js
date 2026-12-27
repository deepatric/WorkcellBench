// Short editorial clips for the homepage and factory. The detail reader uses actual.js.
function webDelivery(){
 return document.documentElement.dataset.opening==='live'&&/^https?:$/.test(location.protocol)&&params.get('quality')!=='original'
}
function stillFor(c,kind){
 if(webDelivery())return 'assets/quick/'+c.id+'-'+kind+'.webp'
 return kind==='poster'?'assets/posters/'+c.id+'.jpg':kind==='main'?actionPath(c)+'.jpg':stepPath(c)+'.jpg'
}
const clipBank=(()=>{
 const main=id=>'assets/stream/'+id+'-main.mp4'
 const enabled=webDelivery()
 const ready=new Map(),queue=new Set(),requests=new Map()
 const cacheName='wcb-promos-v7-'+new URL('.',location.href).pathname
 let storage,started=false,pumpTimer,posterTimer
 const persistent=()=>storage||(storage=Promise.resolve().then(()=>window.caches.open(cacheName)).catch(()=>null))
 const slow=()=>navigator.connection?.saveData||['slow-2g','2g'].includes(navigator.connection?.effectiveType)
 // A walkthrough hover already has its own 120 fps stream. Defer the
 // unrelated catalogue transfers while this is the active chapter.
 const touring=()=>!sub&&(at==='aisle'||!!document.querySelector('#aisleTour.walkActive'))
 function setup(){
  if(started||!enabled)return
  started=true
  const first=['C02','B05','A03','D01','E01','F01']
  const order=[...new Set(['B05','A01','F01',...CELLS.map(c=>c.id)])]
  // Cache the compressed files in the background, with no decoder per tile.
  for(const file of (sub==='factory'?order:first).map(main)){
   if(!ready.has(file)&&!requests.has(file))queue.add(file)
  }
  // Once the opening is buffered, the same sixteen images serve the whole
  // grid and poster reader. Defer this work on metered connections.
  if(sharedSheets&&!slow())posterTimer=setTimeout(()=>{
   if(!document.hidden&&navigator.onLine&&!sub&&!touring())for(const c of CELLS)sheetImage(c,'low')
  },650)
  pump()
 }
 function pump(){
  if(!started||document.hidden||slow()||!navigator.onLine)return
  if(queue.size&&touring()){
   clearTimeout(pumpTimer);pumpTimer=setTimeout(pump,1200);return
  }
  if(sub.startsWith('poster/')||sub.startsWith('cell/'))return
  const story=document.querySelector('#changeover')
  const playing=story?.isConnected&&!story.paused?story:null
  if(playing?.hasAttribute('src')&&!playing.src.startsWith('blob:')&&playing.readyState<4){
   clearTimeout(pumpTimer);pumpTimer=setTimeout(pump,450);return
  }
  const max=navigator.connection?.effectiveType==='3g'?1:2
  for(const file of queue){
   if(requests.size>=max)break
   queue.delete(file)
   load(file,false).catch(()=>{})
  }
 }
 async function read(file,urgent){
  const cache=await persistent()
  const url=new URL(file,document.baseURI).href
  let res=await cache?.match(url).catch(()=>null)
  if(!res){
   const abort=new AbortController()
   const timer=setTimeout(()=>abort.abort(),90000)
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
   pumpTimer=setTimeout(pump,22)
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
   if(!v.isConnected)return
   if(!v.autoplay&&(!canShow()||!onStage.has(v.closest('section')?.id)))return
   v.src=src
   if(v.isConnected&&!document.hidden)v.play().catch(()=>{})
  }
  if(ready.has(file))attach(ready.get(file))
  else load(file).then(attach,()=>attach(fallback||file))
 }
 function prefer(key){
  if(enabled&&!ready.has(key)&&!requests.has(key))load(key).catch(()=>{})
 }
 function route(h){
  const [section]=h.split('/')
  if(!enabled||section==='poster'||section==='cell')return
  if(section==='challenge')clearTimeout(posterTimer)

  if(section==='list'||section==='factory')setup()
  if(started)pump()
 }
 if(document.documentElement.dataset.opening==='live'){
  let intent=0
  const hint=e=>{
   const node=e.target.closest?.('a[href^="#poster/"],.station[data-station]')
   if(!node||(e.relatedTarget instanceof Node&&node.contains(e.relatedTarget)))return
   clearTimeout(intent)
   if(node.classList.contains('walkCell')||!node.classList.contains('station'))return
   const prepare=()=>{if(node.isConnected&&node.dataset.station)prefer(main(node.dataset.station))}
   if(e.type==='pointerover')intent=setTimeout(()=>{if(node.matches(':hover'))prepare()},140)
   else prepare()
  }
  for(const type of ['pointerover','focusin','pointerdown'])document.addEventListener(type,hint,{passive:true})
 }
 if(enabled){
  document.addEventListener('visibilitychange',pump)
  window.addEventListener('online',pump)
  window.addEventListener('load',()=>{if(!document.getElementById('opening'))setTimeout(setup,400)},{once:true})
 }
 return {main,setup,apply,route,has:key=>ready.has(key),count:()=>ready.size}
})()
