// A section may reserve layout space on the first paint without mounting
// a decoder. In particular, file: URLs don't need fetch or service workers.
let lastScroll=-Infinity
function markScroll(){lastScroll=performance.now()}
const limitFor=id=>id==='cover'?.25:id==='aisle'?.08:.13
const panelFor=id=>$(id==='challenge'?'.changeoverPicture':'#'+id)
const onStage=new Set(),pendingMedia=new Map(),releaseTimers=new WeakMap()
const compactScreen=()=>innerWidth<=1536||matchMedia('(max-aspect-ratio: 1/1)').matches
const useStream=()=>typeof webDelivery==='function'&&webDelivery()
const canShow=()=>!sub&&!document.hidden&&!$('#menu').open
// Prime only the next interactive section, using the same URL and decoder as playback.
function warmHover(){
 return !navigator.connection?.saveData&&!['slow-2g','2g'].includes(navigator.connection?.effectiveType)
  &&matchMedia('(any-hover: hover)').matches
}
function hoverClip(src){
 const early=typeof earlyPreviews!=='undefined'&&earlyPreviews.get(src)
 if(early)earlyPreviews.delete(src)
 const v=early&&!early.error?early:document.createElement('video')
 v.muted=v.playsInline=v.loop=true
 v.disablePictureInPicture=v.disableRemotePlayback=true
 v.setAttribute('aria-hidden','true')
 v.tabIndex=-1
 if(v!==early)v.preload='metadata'
 return v
}
function disposeHover(v){
 v.onloadeddata=v.onerror=v.onsuspend=v.onprogress=v.onplaying=v.onseeked=null
 v.pause()
 v.remove()
 v.removeAttribute('src')
 v.load()
}
function stopMedia(v,release=false){
 if(!v)return
 if(!v.paused)v.pause()
 if(release&&v.hasAttribute('src')&&!releaseTimers.has(v)){
  releaseTimers.set(v,setTimeout(()=>{
   releaseTimers.delete(v)
   if(!v.paused)return
   v.removeAttribute('src');v.load()
  },2200))
 }
}
function runMedia(v){
 if(!v)return
 clearTimeout(releaseTimers.get(v));releaseTimers.delete(v)
 if(!v.hasAttribute('src')){
  if(v.dataset.poster&&!v.hasAttribute('poster'))v.poster=v.dataset.poster
  if(v.id==='robot'&&relay&&v.dataset.fallback&&!prefers.matches){
   v.preload='auto'
   v.dataset.buffering='1'
   v.src=v.dataset.src
   const prepared=()=>{
    if(!v.dataset.buffering)return
    const seconds=v.buffered.length?v.buffered.end(0):0
    if(seconds<1.5&&v.networkState!==1)return
    if(v.readyState<2)return
    delete v.dataset.buffering
    for(const ev of events)v.removeEventListener(ev,prepared)
    if(v.isConnected)robot()
   }
   const events=['progress','loadeddata','canplaythrough','suspend']
   for(const ev of events)v.addEventListener(ev,prepared)
   v.addEventListener('error',()=>{
    delete v.dataset.buffering
    if(v.isConnected){v.src=v.dataset.fallback;robot()}
   },{once:true})
   return
  }
  if(v.id==='robot'&&useOpening&&!prefers.matches){
   // Paint the poster and first decoded frame before moving the arm clock.
   // This avoids competing with first layout and compilation of video layers.
   v.preload='auto'
   v.dataset.warming='1'
   const ready=()=>{
    if(!v.dataset.warming)return
    delete v.dataset.warming
    if(v.isConnected)robot()
   }
   v.addEventListener('loadeddata',()=>requestAnimationFrame(()=>requestAnimationFrame(()=>{
    if(v.dataset.fallback)setTimeout(ready,110)
    else ready()
   })),{once:true})
   setTimeout(ready,850)
  }
  v.src=v.dataset.src
 }
 if(v.paused&&!v.dataset.warming&&!v.dataset.buffering)v.play().catch(()=>{})
}
function robot(){
 const v=$('#robot')
 if(!v)return
 const opening=$('#opening')
 // During the opening the question owns a single, already-painted pose.
 // Do not start the WebKit image animation or the alpha-video decoder behind it.
 if(waitingForFilm||opening?.dataset.phase==='film')return
 if(opening?.dataset.phase==='question'&&document.documentElement.dataset.opening==='live')return
 const still=$('.armLoop[data-src]'),pose=$('.armPose')
 if(pose&&prefers.matches)return
 if(still){
  if(!still.hasAttribute('src')&&canShow()&&(opening||onStage.has('cover'))){
   if(pose){
    const replace=()=>{if(still.isConnected&&still.naturalWidth)pose.remove()}
    still.addEventListener('load',replace,{once:true})
    still.onerror=()=>{still.onerror=null;still.hidden=true}
   }else still.onerror=()=>{still.onerror=null;still.src=v.dataset.poster}
   still.src=prefers.matches?v.dataset.poster:still.dataset.src
  }
  return
 }
 if(!canShow()||(!opening&&!onStage.has('cover')))stopMedia(v)
 else{
  if(pose&&!pose.dataset.bound){
   pose.dataset.bound='1'
   // Both media have identical framing. Keep the still through buffering,
   // including when someone skips before the first frame has decoded.
   const reveal=()=>requestAnimationFrame(()=>{
    if(!v.isConnected||v.readyState<2)return
    v.removeEventListener('playing',reveal)
    pose.remove()
   })
   v.addEventListener('playing',reveal)
  }
  runMedia(v)
 }
}
function loadAisle(){
 if(aisleRefresh||!canShow())return
 $('#aisle').innerHTML=aislePage()
 mountAisle()
}
function firstFrameURL(id){return 'first-'+id+'.webp'}
// The still is permanently behind the movie. A decoded frame can precede
// compositing by a full refresh, so wait for actual presentation to reveal it.
// Near the loop seam a single timer wakes up to uncover the matching still.
function bridgePlayback(v,presented){
 let timer,frame,paint,backup,tail=false,waiting=false
 const listeners=new AbortController()
 function reset(){
  clearTimeout(timer)
  clearTimeout(backup)
  cancelAnimationFrame(paint)
  if(frame!=null)v.cancelVideoFrameCallback?.(frame)
  frame=null
  waiting=false
 }
 function hide(){
  reset()
  tail=false
  v.removeAttribute('data-painted')
  v.removeAttribute('data-tail')
 }
 function plan(){
  if(v.paused||v.seeking||!v.isConnected||!Number.isFinite(v.duration))return
  clearTimeout(timer)
  const left=1000*(v.duration-v.currentTime)/v.playbackRate
  if(left>160){
   timer=setTimeout(plan,left-149)
   return
  }
  if(tail)return
  tail=true
  v.style.setProperty('--bridge-time',Math.max(0,Math.min(145,left-10))+'ms')
  v.setAttribute('data-tail','')
 }
 function show(){
  reset()
  if(v.paused||v.seeking||v.readyState<2||!v.isConnected)return
  tail=false
  v.removeAttribute('data-tail')
  v.setAttribute('data-painted','')
  presented?.()
  plan()
 }
 function ready(){
  if(waiting||v.paused||v.seeking||v.readyState<2)return
  if(tail&&v.duration-v.currentTime<.2){plan();return}
  waiting=true
  if(v.requestVideoFrameCallback){
   frame=v.requestVideoFrameCallback(()=>{paint=requestAnimationFrame(show)})
   // A backgrounded compositor may omit callbacks for a transparent video.
   backup=setTimeout(show,150)
  }else paint=requestAnimationFrame(()=>{paint=requestAnimationFrame(show)})
 }
 const events={playing:ready,seeked:ready,pause:reset,waiting:reset,
  timeupdate:()=>{if(tail&&v.currentTime<.5)ready()},
  emptied:hide,error:hide}
 for(const [event,fn] of Object.entries(events))v.addEventListener(event,fn,{signal:listeners.signal})
 return ()=>{listeners.abort();reset()}
}
function activateMedia(id){
 if(!canShow()||!onStage.has(id))return
 if(id==='cover')return robot()
 if(id==='aisle')return loadAisle()
 if(id==='workcell'){$('#workcell').classList.add('inView');syncConceptPlayback();return}
 if(id!=='challenge')return
 const v=$('#changeover')
 if(v&&!v.hasAttribute('data-bridge')){
  v.setAttribute('data-bridge','')
  bridgePlayback(v)
 }
 runMedia(v)
}
function scheduleMedia(id,immediate=false){
 const live=onStage.has(id)&&canShow(),queued=pendingMedia.get(id)
 if(queued){
  if(live&&!immediate)return
  clearTimeout(queued);pendingMedia.delete(id)
 }
 if(!live){
  if(id==='workcell'){$('#workcell').classList.remove('inView');syncConceptPlayback()}
  if(id==='aisle')aisleRefresh?.()
  if(id==='cover')robot()
  if(id==='challenge')stopMedia($('#'+id+' video'),true)
  return
 }
 if(immediate||id==='cover'||id==='workcell'){activateMedia(id);return}
 // A quick pass on the way to a different chapter should not start a movie.
 const delay=id==='aisle'?68:95
 pendingMedia.set(id,setTimeout(()=>{
  pendingMedia.delete(id)
  // Scrolling across a section may take more than one frame. Start costly
  // work only after the viewport has actually settled there.
  if(performance.now()-lastScroll<85){scheduleMedia(id);return}
  const rect=panelFor(id).getBoundingClientRect()
  if(rect.bottom>0&&rect.top<innerHeight)activateMedia(id)
 },delay))
}
function syncMedia(){
 for(const id of ['cover','challenge','aisle','workcell'])scheduleMedia(id)
 aisleRefresh?.()
}
function watchMedia(){
 onStage.clear()
 const watched=['cover','challenge','workcell','aisle']
 const obs=new IntersectionObserver(entries=>{
  for(const e of entries){
   const id=e.target.closest('section').id,seen=e.isIntersecting&&e.intersectionRatio>=limitFor(id)
   if(seen===onStage.has(id))continue
   if(seen)onStage.add(id);else onStage.delete(id)
   scheduleMedia(id)
  }
 },{threshold:[0,.08,.13,.25]})
 for(const id of watched){const node=panelFor(id);if(node)obs.observe(node)}
 // Allow the first bay to prepare while the preceding illustration is in view.
 const approach=new IntersectionObserver(([entry])=>{
  if(entry.isIntersecting&&canShow()&&warmHover())loadAisle()
 },{rootMargin:Math.round(innerHeight*1.55)+'px 0px'})
 approach.observe(panelFor('aisle'))
 return {disconnect(){obs.disconnect();approach.disconnect()}}
}
function demandRoute(id,instant){
 if(!canShow()){syncMedia();return}
 if(!instant)return
 // Direct links must be usable before the first observer callback.
 for(const k of ['cover','challenge','aisle','workcell']){
  const n=panelFor(k)
  if(!n)continue
  const r=n.getBoundingClientRect()
  const ratio=Math.min(r.bottom,innerHeight)-Math.max(0,r.top)
  if(ratio>r.height*limitFor(k))onStage.add(k)
  else onStage.delete(k)
  scheduleMedia(k,id===k)
 }
 aisleRefresh?.()
}
