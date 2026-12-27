// The poster and workcell reader share one native, source-timed video.
// Range requests can start at the poster. No catalogue clip is ever a fallback.
const actualMedia=(()=>{
 let player=null,selected=''
 function release(){
  if(!player)return
  player.pause()
  player.removeAttribute('src')
  player.load()
  player=null;selected=''
 }
 function resume(){
  if(player?.isConnected&&!document.hidden)player.play().catch(()=>{})
 }
 function route(h){
  const [page,id]=h.split('/')
  const c=(page==='poster'||page==='cell')&&cell(id)
  if(!c){release();return}
  if(selected!==id){
   release()
   const base='actual/'+c.id
   selected=id
   const v=player=document.createElement('video')
   v.id='movie'
   v.setAttribute('aria-label',c.en.title+', main and wrist cameras')
   v.muted=v.playsInline=v.loop=v.disablePictureInPicture=true
   v.defaultPlaybackRate=v.playbackRate=1
   v.preload=navigator.connection?.saveData&&page==='poster'?'metadata':'auto'
   v.dataset.file=base+'.mp4'
   v.src=v.dataset.file
  }
  if(page==='poster'){
   player.autoplay=false
   player.pause()
   if(player.currentTime)player.currentTime=0
   return
  }
  const frame=document.querySelector('.movieFrame')
  if(!frame)return
  if(player.readyState<2)player.poster=player.dataset.file.replace('.mp4','.webp')
  player.preload='auto'
  player.autoplay=true
  frame.replaceChildren(player)
  resume()
 }
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden)player?.pause()
  else resume()
 })
 return {route}
})()
