// VP9 playback support alone does not imply a transparent video surface.
const appleWebKit=/iPhone|iPad|iPod/i.test(navigator.userAgent)||
 (navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)||
 (/AppleWebKit/i.test(navigator.userAgent)&&!/Chrome|Chromium|Edg|Android/i.test(navigator.userAgent))
const mobileFilm=appleWebKit||matchMedia('(pointer: coarse)').matches
const useImageAlpha=appleWebKit||!document.createElement('video').canPlayType('video/webm; codecs="vp9"')
function afterVideoPaint(video,callback){
 let pending=null,raf=0,stopped=false
 function cancel(){
  stopped=true
  if(pending!==null)video.cancelVideoFrameCallback(pending)
  cancelAnimationFrame(raf)
  video.removeEventListener('playing',present)
 }
 function present(){
  pending=null
  raf=requestAnimationFrame(()=>{
   if(stopped)return
   if(video.seeking||video.readyState<2){wait();return}
   cancel()
   callback()
  })
 }
 function wait(){
  if(video.requestVideoFrameCallback)pending=video.requestVideoFrameCallback(present)
  else if(!video.paused&&video.readyState>=2)raf=requestAnimationFrame(present)
  else video.addEventListener('playing',present,{once:true})
 }
 wait()
 return cancel
}

// Both the head preloader and the live compositor use the same camera cut.
function openingTake(){
 const aspect=innerWidth/innerHeight,portrait=aspect<1.12,phone=aspect<.62
 const white=document.documentElement.dataset.skin==='white'
 const master=white?(phone?'arrival-white-phone.mp4':portrait?'arrival-white-portrait.mp4':'arrival-white.mp4')
                   :(phone?'arrival-steel-phone.mp4':portrait?'arrival-steel-portrait.mp4':'arrival-steel.mp4')
 const light=mobileFilm||navigator.connection?.saveData||['slow-2g','2g'].includes(navigator.connection?.effectiveType)
 return {phone,portrait,master,file:light?master.replace('arrival-','recovery-'):master}
}
// The opening uses only the outward half of the six-second home loop.
// WebKit cannot present transparent VP9 reliably. Its strips contain the
// same poses with real alpha, and are clocked explicitly, even on resume.
function loadExchange(strips=useImageAlpha){
 if(strips){
  const frames=Array.from({length:5},(_,i)=>{
   const image=new Image()
   image.decoding='async'
   if(i<2)image.fetchPriority='high'
   image.src='pass-'+(i+1)+'.webp'
   return image
  })
  return {frames}
 }
 const v=document.createElement('video')
 v.defaultMuted=v.muted=v.playsInline=true
 v.disablePictureInPicture=v.disableRemotePlayback=true
 v.preload='auto'
 const small=mobileFilm||innerWidth<1050||navigator.connection?.saveData||
  ['slow-2g','2g'].includes(navigator.connection?.effectiveType)
 v.src=small?'pass-small.webm':'pass-large.webm'
 return {v}
}
let openingPreload=null,exchangePreload=null
if(typeof entryPose!=='undefined'&&entryPose&&/^https?:$/.test(location.protocol)&&
   !matchMedia('(prefers-reduced-motion: reduce)').matches&&new URLSearchParams(location.search).get('intro')!=='0'){
 const primeBelts=()=>{
  if(openingPreload||document.hidden||document.getElementById('robot')||(location.hash&&location.hash!=='#cover'))return
  const v=document.createElement('video')
  v.defaultMuted=v.muted=v.playsInline=true
  v.preload='auto'
  v.src=openingTake().file
  openingPreload=v
 }
 const prime=()=>{
  if(document.hidden||document.getElementById('robot')||(location.hash&&location.hash!=='#cover'))return
  exchangePreload=loadExchange()
  // Give the short handoff priority over the much larger conveyor movie.
  const first=exchangePreload.v||exchangePreload.frames[1]
  first.addEventListener(exchangePreload.v?'canplaythrough':'load',primeBelts,{once:true})
 }
 if(entryPose.complete)prime()
 else entryPose.addEventListener('load',prime,{once:true})
}
function adoptOpening(target,file){
 const video=openingPreload
 openingPreload=null
 if(!video)return
 if(video.getAttribute('src')!==file||video.error){
  video.removeAttribute('src');video.load()
  return
 }
 for(const a of target.attributes)video.setAttribute(a.name,a.value)
 target.replaceWith(video)
}
