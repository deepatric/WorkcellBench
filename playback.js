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
