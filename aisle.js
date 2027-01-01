/* Four stations per bay. Static by default, with a single transparent motion layer on demand. */
let aisleExit=null, aisleRefresh=null, aisleStop=0
function unmountAisle(){aisleExit?.();aisleExit=null;aisleRefresh=null}
function aislePage(){
 const ctrl=(name,icon,label)=>`<button data-walk="${name}" title="${label}" aria-label="${label}">${ic(icon,19)}</button>`
 return `<div id="aisleTour" class="walkOffstage">
  <div class="walkHead">${chapterMark(4)}
   <a class="walkAll" href="#list">${ic('grid',15)}All workcells</a>
  </div>
  <div class="walkScene" role="group" aria-label="Move along the aisle. Use the arrow keys, then press Tab to choose a workcell.">
   <div class="walkBackdrop" aria-hidden="true">
   <img class="walkPlate" decoding="async" src="bay-hall.webp" alt="" draggable="false">
   <canvas class="walkTrack" width="880" height="495" aria-hidden="true"></canvas>
   <div class="walkDepth"></div>
   <div class="walkAtmos" aria-hidden="true"><i></i><i></i><i></i></div>
   </div>
   ${CELLS.map(c=>`<a class="walkCell" data-station="${c.id}" data-media="${c.mediaId}" href="#poster/${c.id}" aria-label="${c.id} · ${groupName(c)} · ${local(c).title}" draggable="false" hidden inert aria-hidden="true">
    <span class="walkArt"><img alt="" class="walkArm" draggable="false" decoding="async"></span>
    <span class="walkArea"></span><span class="walkBadge"><b>${c.id}</b><span>${local(c).title}</span></span>
   </a>`).join('')}
  </div>
  <div class="walkFoot">
   <a href="#models" class="walkHint">Leaderboard ${ic('down',17)}</a>
   <div class="walkNav">${ctrl('prev','down','Move back')}<div class="walkStops">
   ${Array.from({length:Math.ceil(CELLS.length/4)},(_,i)=>{const a=CELLS.slice(i*4,i*4+4).map(c=>c.id).join(' · ');return `<button data-stop="${i}" title="${a}" aria-label="${a}"></button>`}).join('')}
   </div>${ctrl('next','up','Move forward')}</div>
   ${ctrl('full','expand','Fullscreen')}
  </div><div class="walkAnnounce" aria-live="polite"></div>
 </div>`
}
function mountAisle(){
 unmountAisle()
 const root=document.getElementById('aisleTour')
 if(!root)return
 const q=s=>root.querySelector(s), qa=s=>[...root.querySelectorAll(s)], range=(v,l=0,h=1)=>Math.min(h,Math.max(l,v))
 const scene=q('.walkScene'),cells=qa('.walkCell'),arms=qa('.walkArm'),stops=qa('[data-stop]')
 const track=q('.walkTrack'),g=track.getContext('2d'),abort=new AbortController(),menu=$('#menu')
 const listen=(o,e,f,opts={})=>o.addEventListener(e,f,{...opts,signal:abort.signal})
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches||!window.KeyframeEffect||!window.Animation, total=stops.length

 const wrap=(n,m=total)=>(n%m+m)%m
 let stop=wrap(history.state?.aisleStop??aisleStop),pos=stop
 let visibleNow=false,offstage=true,near=false,moving=false,reported=-1
 const full=()=>document.fullscreenElement===root
 function bounds(){return root.getBoundingClientRect()}
 function centered(){return full()||Math.abs(bounds().top)<Math.max(5,innerHeight*.058)}
 // An edge always belongs to the page, even when a workcell overlaps it.
 function inCenter(point){
  if(full())return true
  const x=point.clientX/innerWidth,y=point.clientY/innerHeight
  return x>.22&&x<.78&&y>.18&&y<.82
 }
 let flight=null,dragFrame=0,drag=null,preventUntil=0,lastWheel=-Infinity,accum=0,lastTick=0,pending=0
 let w=0,h=0,portrait=0,depth=0
 const sheets=cells.map((el,i)=>({
  el,img:arms[i],base:'bay-'+el.dataset.media,bay:i>>2,
  side:i%2?1:-1,row:i>>1,on:false
 }))
 // Render a single floor light map for this aspect ratio. The moving
 // stations have their own contact shadows and never repaint the floor.
 function reflect(){
  if(!g)return
  const width=track.width,height=track.height
  const pool=document.createElement('canvas')
  pool.width=pool.height=96
  const light=pool.getContext('2d')
  const gradient=light.createRadialGradient(48,48,0,48,48,48)
  gradient.addColorStop(0,'rgb(144,185,241)')
  gradient.addColorStop(1,'rgba(105,166,243,0)')
  light.fillStyle=gradient;light.fillRect(0,0,96,96)
  g.clearRect(0,0,width,height)
  for(let row=0;row<13;row++){
   const inv=1/(1+(row*.5+.09)*(1.84-.61*portrait))
   const y=(.257+inv*.52)*height
   const intensity=range(inv*1.95)*range((1.06-y/height)*5)
   const dx=width*inv,sy=height*inv*inv*.099
   for(let j=-1;j<=1;j++){
    const x=width*.5+j*.385*dx,sx=dx*(j===0?.085:.121)
    g.globalAlpha=intensity*(j===0?.057:.05)
    g.drawImage(pool,x-sx,y-sy,2*sx,2*sy)
   }
  }
 }

 // Load stills only as this section comes into view. Keep decoded neighbors
 // through a round trip so a wrap never swaps image URLs mid-flight.
 let warmTimer=0,releaseTimer=0
 function source(s,priority='high'){
  if(s.img.hasAttribute('src'))return
  s.img.fetchPriority=priority
  s.img.src=s.base+'.webp'
  s.img.decode().catch(()=>{})
 }
 function warm(){
  if(offstage||abort.signal.aborted)return
  clearTimeout(releaseTimer)
  const here=wrap(stop)
  for(const s of sheets)if(s.bay===here)source(s)
  clearTimeout(warmTimer)
  if(navigator.connection?.saveData)return
  const queue=[1,-1,2].flatMap(d=>sheets.filter(s=>s.bay===wrap(here+d)&&!s.img.hasAttribute('src')))
  function next(){
   if(offstage||moving||abort.signal.aborted)return
   for(const s of queue.splice(0,2))source(s,'low')
   if(queue.length)warmTimer=setTimeout(next,42)
  }
  if(queue.length)warmTimer=setTimeout(next,90)
  prepareTracks()
 }
 function release(){
  clearTimeout(warmTimer);clearTimeout(releaseTimer)
  for(const s of sheets){
   s.img.removeAttribute('src')
   dropClip(s)
  }
 }
 let preview=null
 function stopPreview(){
  if(!preview)return
  const {sheet,clip,alternate,frame}=preview
  preview=null
  sheet.el.classList.remove('walkPreview')
  if(alternate){
   resetLayer(sheet)
   alternate.onload=null;alternate.remove();alternate.removeAttribute('src')
  }
  if(clip){
   if(frame!=null)clip.cancelVideoFrameCallback(frame)
   clip.onplaying=null
   // Leave the decoded frame on screen. Returning to this station simply
   // resumes the same video, without switching back to a different pose.
   clip.pause()
  }
 }
 function dropClip(s){
  if(!s.clip)return
  if(preview?.sheet===s)stopPreview()
  resetLayer(s)
  disposeHover(s.clip)
  s.clip=null
 }
 // A browser without transparent VP9 can still play the original animation.
 function originalMotion(current){
  const s=current.sheet,img=current.alternate=new Image()
  img.className='walkArm walkMotion'
  img.draggable=false;img.alt='';img.decoding='async'
  img.style.opacity='0'
  img.onload=async()=>{
   try{await img.decode()}catch{}
   if(preview!==current)return
   s.img.after(img)
   requestAnimationFrame(()=>handoff(current))
  }
  img.src='assets/aisle/small/'+s.el.dataset.media+'-arms.webp'
 }
 function resetLayer(s){
  s.blend?.forEach(a=>a.cancel())
  s.blend=null
  s.img.hidden=false
 }
 function handoff(current){
  const s=current.sheet,clip=current.clip||current.alternate
  if(preview!==current||!clip||!clip.isConnected||s.img.hidden||s.blend)return
  current.frame=null
  if(current.clip)clip.onplaying=null
  clip.style.opacity='1'
  // Wait for an actual presented frame. The two transparent layers share
  // an isolated group so their combined alpha stays constant during the fade.
  const duration=current.clip&&Math.abs(clip.currentTime-s.cue)<.12?40:125
  const timing={duration,fill:'both',easing:'ease-in-out'}
  clip.style.mixBlendMode='plus-lighter'
  const out=s.img.animate([{opacity:1},{opacity:0}],timing)
  const incoming=clip.animate([{opacity:0},{opacity:1}],timing)
  s.blend=[out,incoming]
  incoming.onfinish=()=>{
   if(s.blend?.[1]!==incoming)return
   s.img.hidden=true
   clip.style.mixBlendMode=''
   out.cancel();incoming.cancel()
   s.blend=null
  }
 }
 function fallback(s,clip){
  if(s.clip!==clip)return
  const current=preview?.clip===clip?preview:null
  if(clip.error?.code===4)s.noClip=true
  if(current?.frame!=null)clip.cancelVideoFrameCallback(current.frame)
  resetLayer(s)
  s.clip=null
  disposeHover(clip)
  if(current){
   current.clip=null
   s.img.hidden=false
   originalMotion(current)
  }
 }
 // Frame indices of the original still renders in each 120 Hz loop.
 // This is a starting position, not a trim. Playback keeps the whole cycle.
 const stillFrame={A01:204,A02:302,A03:234,B01:234,B02:227,B03:242,B04:219,B05:189,
  C01:287,C02:204,D01:234,D02:272,D03:219,E01:234,E02:234,F01:181}
 const vp9=!useImageAlpha&&!!document.createElement('video').canPlayType('video/webm; codecs="vp9"')
 function prepareClip(s){
  if(s.clip||s.noClip||!vp9)return s.clip
  const clip=s.clip=hoverClip(s.base+'.webm')
  clip.preload='auto'
  clip.className='walkArm walkMotion'
  clip.style.opacity='0'
  clip.onerror=()=>fallback(s,clip)
  s.cue=((stillFrame[s.el.dataset.media]??0)+.2)/120
  const park=()=>{
   if(s.clip!==clip||!clip.paused||clip.currentTime>0)return
   // Avoid an extra network seek when the pointer beats the download.
   if(!Number.isFinite(clip.duration)||!clip.buffered.length||clip.buffered.end(0)<clip.duration-.01)return
   clip.onsuspend=clip.onprogress=clip.onloadeddata=null
   clip.currentTime=s.cue
  }
  clip.onsuspend=clip.onprogress=clip.onloadeddata=park
  park()
  s.img.after(clip)
  if(!clip.hasAttribute('src'))clip.src=s.base+'.webm'
  return clip
 }
 function primeBay(){
  if(reduced||!vp9||!canShow())return
  const here=wrap(stop)
  for(const s of sheets)if(s.bay!==here&&(!moving||!s.on||(!s.img.hidden&&!s.blend)))dropClip(s)
  if(!warmHover())return
  for(const s of sheets)if(s.bay===here)prepareClip(s)
 }
 function showPreview(s,mode){
  if(!visibleNow||moving||!s.on||s.el.inert)return
  if(preview?.sheet===s){preview.mode=mode;return}
  stopPreview()
  s.el.classList.add('walkPreview')
  const current=preview={sheet:s,mode}
  if(reduced||navigator.connection?.saveData)return
  const clip=current.clip=prepareClip(s)
  if(!clip)return originalMotion(current)
  clip.onsuspend=clip.onprogress=clip.onloadeddata=null
  if(!s.img.hidden&&!s.blend){
   if(clip.requestVideoFrameCallback)current.frame=clip.requestVideoFrameCallback(()=>handoff(current))
   else clip.onplaying=()=>handoff(current)
  }
  clip.play().catch(()=>{if(preview===current&&current.clip===clip)fallback(s,clip)})
 }
 for(const s of sheets){
  // The bay can move underneath a stationary pointer. Only deliberate
  // pointer movement or keyboard focus should start a new preview.
  listen(s.el,'pointermove',e=>{
   if(e.pointerType!=='touch'&&!e.buttons)showPreview(s,'pointer')
  })
  listen(s.el,'pointerleave',()=>{if(preview?.sheet===s&&preview.mode==='pointer')stopPreview()})
  listen(s.el,'focus',()=>{
   if(!s.el.matches(':focus-visible'))return
   // Tab can scroll a transformed link just far enough to clip the far row.
   // Align the whole bay for keyboard navigation, never for pointer hover.
   if(!centered()&&!sub&&!menu.open){
    root.scrollIntoView({block:'start',behavior:'instant'})
    refresh()
   }
   showPreview(s,'keyboard')
  })
  listen(s.el,'blur',()=>{if(preview?.sheet===s&&preview.mode==='keyboard')stopPreview()})
 }
 function motion(value){
  if(value===moving)return
  moving=value
  root.classList.toggle('walking',value)
  if(moving)stopPreview()
 }
 // Each fully stopped bay sits exactly on the device pixel grid. The two
 // depth rows keep their own layer sizes so text is rendered 1:1 at rest.
 const snap=v=>Math.round(v*devicePixelRatio)/devicePixelRatio
 function pose(s,r,inTransit=false){
  // Project even the back row from a full foreground texture in transit.
  // Scaling up a rasterized distant station would soften tools and grippers.
  const plane=inTransit?sheets[0]:s
  const alpha=range((1.995-r)*1.43)*range(1+r/(.34+.13*portrait))
  r=range(r,-.34-.13*portrait,1.995)
  const scale=plane.rest/(1+r*depth)
  let x=(.5+s.side*(.253+portrait*.005)/(1+r*(.736-portrait*.499)))*w-plane.halfW
  let y=(.084+(.619-portrait*.033)/(1+r*(1.222-portrait*.42)))*h-plane.halfH
  if(scale===1){x=snap(x);y=snap(y)}
  return {transform:'translate3d('+x.toFixed(2)+'px,'+y.toFixed(2)+'px,0) scale('+scale.toFixed(5)+')',opacity:alpha}
 }
 function display(s,on){
  if(s.on===on)return
  s.on=on;s.el.hidden=!on
  if(on&&!offstage)source(s)
 }
 function project(){
  if(!w||!h)return
  for(const s of sheets){
   const r=wrap(s.row-pos*2+1,2*total)-1
   display(s,r>-(.34+.13*portrait)&&r<1.995)
   if(!s.on)continue
   const frame=pose(s,r,moving),style=s.el.style
   style.transform=frame.transform
   style.opacity=frame.opacity
   style.zIndex=5-Math.floor(r)
  }
 }
 function resize(){
  const width=scene.clientWidth,height=scene.clientHeight
  if(!width||!height||(width===w&&height===h))return
  if(flight){pending=0;settle()}
  tracks=null
  w=width;h=height;portrait=range((1.4-w/h)/.76);depth=.571-portrait*.336
  reflect()
  for(const s of sheets){
   s.rest=1+(s.row%2)*depth
   const bw=snap(Math.min((.475+portrait*.055)*w,h*.808)/s.rest)
   const bh=snap(Math.min(.439*h/s.rest,bw*(.612+.074*portrait)))
   s.halfW=bw*.5;s.halfH=bh*.5
   const style=s.el.style
   style.setProperty('--bw',bw+'px');style.setProperty('--side',s.side)
   style.setProperty('--bh',bh+'px')
  }
  scene.style.setProperty('--front-w',sheets[0].halfW*2+'px')
  scene.style.setProperty('--front-h',sheets[0].halfH*2+'px')
  project();prepareTracks()
 }
 function sync(){
  const section=wrap(stop)
  aisleStop=section
  if(visibleNow&&history.state?.aisleStop!==section)history.replaceState({...history.state,aisleStop:section},'',location.href)
  if(reported!==section){
   reported=section
   stops.forEach((b,i)=>b.setAttribute('aria-current',String(i===section)))
   cells.forEach((el,i)=>{
    const active=Math.floor(i/4)===section
    el.inert=!active;el.setAttribute('aria-hidden',String(!active))
   })
   q('.walkAnnounce').textContent=CELLS.slice(section*4,section*4+4).map(c=>c.id+' '+local(c).title).join(' · ')
  }
  if(!moving)warm()
  if(!offstage||near)primeBay()
 }
 function settle(){
  cancelFlight();cancelAnimationFrame(dragFrame)
  dragFrame=pending=0
  pos=stop=wrap(stop)
  motion(false);project();sync()
 }
 function refresh(){
  if(abort.signal.aborted)return
  const blocked=sub||document.hidden||menu.open||!root.isConnected
  const r=blocked?null:bounds(),screen=full()
  const hidden=blocked||(!screen&&(r.bottom<=0||r.top>=innerHeight))
  const live=!hidden&&(screen||(r.top<innerHeight*.29&&r.bottom>innerHeight*.71))
  const centeredNow=live&&(screen||Math.abs(r.top)<Math.max(5,innerHeight*.058))
  const changed=offstage!==!!hidden
  if(changed){
   offstage=!!hidden
   clearTimeout(releaseTimer)
   if(offstage&&(!near||blocked))releaseTimer=setTimeout(release,1800)
   root.classList.toggle('walkOffstage',offstage)
  }
  if(root.classList.contains('walkActive')!==centeredNow)root.classList.toggle('walkActive',centeredNow)
  if(visibleNow===live&&!changed)return
  visibleNow=live
  if(!live){
   stopPreview()
   pending=accum=0;drag=null
   if(moving||flight){settle();return}
  }
  sync()
 }
 aisleRefresh=refresh
 // Camera path shared by the compositor and interrupted/reversed moves.
 function glide(t){
  const k=.21
  return (t<k?t*t/(2*k):t>1-k?1-k-(1-t)**2/(2*k):t-k*.5)/(1-k)
 }
 // A single bay always follows the same eight trajectories. Compile them
 // once per viewport during warm-up, including the browser's CSS parsing.
 const stepTime=950
 let tracks=null
 function pathFor(s,r,distance,duration){
  const count=Math.ceil(duration/24)
  return Array.from({length:count+1},(_,i)=>pose(s,r-2*distance*glide(i/count),true))
 }
 function prepareTracks(){
  if(tracks||reduced||!w||offstage||moving||abort.signal.aborted)return
  tracks=sheets.slice(0,8).map(s=>{
   const frames=pathFor(s,s.row,1,stepTime)
   return new Animation(new KeyframeEffect(null,frames,{duration:stepTime,fill:'both'}))
  })
 }
 function cancelFlight(){
  if(!flight)return
  const {animations,from,to,duration}=flight
  const t=range((animations[0].currentTime||0)/duration)
  pos=from+(to-from)*glide(t)
  animations[0].onfinish=null
  for(const a of animations){a.cancel();a.effect.target=null}
  flight=null
 }
 function travel(to){
  if(flight&&to===stop)return
  if(flight&&Number.isInteger(flight.from)&&Math.abs(flight.to-flight.from)===1&&
     (to===flight.from||to===flight.to)){
   stop=to
   const time=flight.animations[0].currentTime||0
   if(Math.abs(time-(to===flight.from?0:flight.duration))<1){settle();return}
   for(const animation of flight.animations)animation.reverse()
   sync();return
  }
  cancelFlight()
  cancelAnimationFrame(dragFrame);dragFrame=0
  const from=pos,distance=to-from
  stop=to
  if(scene.contains(document.activeElement))stops[wrap(stop)].focus({preventScroll:true})
  if(!visibleNow||Math.abs(distance)<.001||reduced||!w){settle();return}
  motion(true)
  sync()
  const regular=tracks&&Math.abs(distance)===1&&Number.isInteger(from)
  const duration=regular?stepTime:Math.round(270+680*Math.abs(distance)**.73)
  // Interpolate transforms at the display refresh rate. Only keyframes are
  // made here. There is no JS timer or canvas draw on each frame of travel.
  const animations=[]
  for(const s of sheets){
   let r=wrap(s.row-from*2+1,2*total)-1
   if(distance<0&&r>=1.995)r-=2*total
   const end=r-distance*2
   const visible=Math.min(r,end)<1.995&&Math.max(r,end)>-(.34+.13*portrait)
   display(s,visible)
   if(!visible)continue
   s.el.style.zIndex=8-Math.floor(r)
   if(regular){
    const row=Math.min(r,end)+2
    const a=tracks[row*2+(s.side>0?1:0)]
    a.playbackRate=1
    a.effect.target=s.el
    a.effect.updateTiming({direction:distance>0?'normal':'reverse'})
    a.play()
    animations.push(a)
   }else{
    animations.push(s.el.animate(pathFor(s,r,distance,duration),{duration,fill:'both'}))
   }
  }
  if(!animations.length){settle();return}
  const trip=flight={animations,from,to,duration}
  animations[0].onfinish=()=>{
   if(trip!==flight)return
   const dir=pending
   pending=0
   if(!dir){settle();return}
   cancelFlight()
   pos=stop=wrap(stop)
   travel(stop+dir)
  }
 }
 function flightDirection(){
  return Math.sign(flight.to-flight.from)*(stop===flight.to?1:-1)
 }
 function nudge(d){
  pending=0
  if(flight&&Math.abs(d)===1){
   const dir=flightDirection()
   if(d===dir){pending=d;return}
  }
  travel(stop+d)
 }
 listen(root,'click',e=>{
  if(performance.now()<preventUntil&&e.target.closest('.walkCell')){e.preventDefault();e.stopPropagation();return}
  if(e.target.closest('a'))stopPreview()
  const b=e.target.closest('button')
  if(!b)return
  if(b.hasAttribute('data-stop')){
   const forward=wrap(Number(b.dataset.stop)-stop)
   if(forward===0)return
   pending=0;travel(stop+(forward>total/2?forward-total:forward));return
  }
  switch(b.dataset.walk){
   case 'prev':nudge(-1);break
   case 'next':nudge(1);break
   case 'full':(document.fullscreenElement?document.exitFullscreen():root.requestFullscreen())?.catch(()=>{});break
  }
 })
 listen(root,'wheel',e=>{
  if(e.ctrlKey||e.metaKey||!e.deltaY||sub||menu.open)return
  if(!inCenter(e)||e.target.closest('.walkFoot,.walkHead')){
   accum=pending=0
   return
  }
  if(!root.classList.contains('walkActive')){
   const y=bounds().top
   if(Math.abs(y)<innerHeight*.3&&Math.sign(y)===Math.sign(e.deltaY)){
    e.preventDefault()
    window.scrollBy({top:y,behavior:'instant'});refresh()
   }
   return
  }
  e.preventDefault()
  const now=performance.now(),d=e.deltaY*(e.deltaMode===1?24:e.deltaMode===2?h:1)
  const gap=now-lastTick;lastTick=now
  // An inertial trackpad tail belongs to the same gesture. A deliberate
  // reverse can interrupt immediately without jumping to the next stop.
  const reverse=flight&&Math.sign(d)!==flightDirection()
  if(gap>135||Math.sign(accum)!==Math.sign(d))accum=0
  if(!reverse&&(now-lastWheel<240||(gap<95&&now-lastWheel<740)))return
  accum+=d
  if(Math.abs(accum)<31)return
  const dir=Math.sign(accum);accum=0
  lastWheel=now;nudge(dir)
 },{passive:false})
 listen(document,'keydown',e=>{
  if(e.defaultPrevented||e.metaKey||e.altKey||e.ctrlKey||!visibleNow||menu.open||!centered()||e.target.matches('input,select,video'))return
  const k=e.key
  if(['Escape','PageDown','PageUp'].includes(k)&&!full()){
   e.preventDefault();go(k==='PageUp'?'workcell':'models');return
  }
  if(k==='Home'||k==='End'){
   e.preventDefault();pending=0
   const delta=wrap((k==='Home'?0:total-1)-stop)
   travel(stop+(delta>total/2?delta-total:delta));return
  }
  const d=({ArrowUp:1,ArrowRight:1,PageDown:1,ArrowDown:-1,ArrowLeft:-1,PageUp:-1,Home:-total,End:total})[k]
  if(d){e.preventDefault();if(!e.repeat)nudge(d)}
 })
 // A swipe starting at the edge stays with the page as it crosses the center.
 function beginDrag(point,id){
  if(flight||!visibleNow||!centered()||!inCenter(point))return
  drag={y:point.clientY,from:pos,id,moved:false}
 }
 function moveDrag(y){
  const dy=drag.y-y
  if(!drag.moved&&Math.abs(dy)<9)return
  if(!drag.moved){
   if(drag.id!=='touch')scene.setPointerCapture(drag.id)
   drag.moved=true
   motion(true)
  }
  drag.dy=dy
  if(!reduced){
   pos=drag.from+range(dy/(h*.63),-1,1)
   if(!dragFrame)dragFrame=requestAnimationFrame(()=>{dragFrame=0;project()})
  }
 }
 function endDrag(id,cancel=false){
  if(drag?.id!==id)return
  if(drag.moved){
   preventUntil=performance.now()+275
   nudge(cancel||Math.abs(drag.dy)<32?0:Math.sign(drag.dy))
  }
  drag=null
 }
 listen(scene,'pointerdown',e=>{
  if(e.pointerType!=='touch'&&e.button===0&&e.isPrimary)beginDrag(e,e.pointerId)
 })
 listen(scene,'pointermove',e=>{
  if(e.pointerType==='mouse')scene.classList.toggle('walkCenter',inCenter(e))
  if(drag?.id===e.pointerId)moveDrag(e.clientY)
 })
 listen(scene,'pointerup',e=>endDrag(e.pointerId))
 listen(scene,'pointercancel',e=>endDrag(e.pointerId,true))
 listen(scene,'touchstart',e=>{
  if(e.touches.length===1)beginDrag(e.touches[0],'touch')
  else endDrag('touch',true)
 },{passive:true})
 listen(scene,'touchmove',e=>{
  if(drag?.id!=='touch')return
  if(e.touches.length!==1||!e.cancelable){endDrag('touch',true);return}
  e.preventDefault()
  moveDrag(e.touches[0].clientY)
 },{passive:false})
 listen(scene,'touchend',()=>endDrag('touch'),{passive:true})
 listen(scene,'touchcancel',()=>endDrag('touch',true),{passive:true})
 listen(root,'dragstart',e=>e.preventDefault())
 listen(document,'visibilitychange',refresh)
 listen(document,'fullscreenchange',refresh)
 listen(window,'scroll',()=>{
  if(!offstage)refresh()
 },{passive:true})
 document.fonts.ready.then(()=>{
  if(!abort.signal.aborted&&!sub&&hash()==='aisle'&&at==='aisle'&&Math.abs(bounds().top)<innerHeight*.3&&!full()){
   root.scrollIntoView({behavior:'instant'});refresh()
  }
 })
 let lastWidth=innerWidth
 listen(window,'resize',()=>{
  // Hiding a mobile toolbar changes height while scrolling the page.
  if(innerWidth!==lastWidth&&!sub&&!full()&&root.classList.contains('walkActive')&&at==='aisle')root.scrollIntoView({behavior:'instant'})
  lastWidth=innerWidth
  refresh()
 })
 const menuState=new MutationObserver(refresh)
 menuState.observe(menu,{attributes:true,attributeFilter:['open']})
 listen(root,'click',e=>{if(full()&&e.target.closest('a'))document.exitFullscreen().catch(()=>{})},{capture:true})
 const approach=new IntersectionObserver(([entry])=>{
  near=entry.isIntersecting
  if(!offstage||abort.signal.aborted)return
  clearTimeout(releaseTimer)
  if(near&&canShow())primeBay()
  else releaseTimer=setTimeout(release,1800)
 },{rootMargin:Math.round(innerHeight*1.55)+'px 0px'})
 approach.observe(root)
 const view=new IntersectionObserver(refresh,{threshold:[0,.5,.72,.96]});view.observe(root)
 const obs=new ResizeObserver(()=>{resize();refresh()});obs.observe(scene)
 refresh();resize();sync()
 if(!root.requestFullscreen)q('[data-walk=full]').hidden=true
 aisleExit=()=>{
  stopPreview()
  cancelFlight();cancelAnimationFrame(dragFrame);release()
  menuState.disconnect();obs.disconnect();view.disconnect();approach.disconnect();abort.abort()
  root.classList.add('walkOffstage')
  root.classList.remove('walkActive','walking')
  for(const s of sheets)if(s.on){
   s.on=false;s.el.hidden=true
  }
  if(document.fullscreenElement===root)document.exitFullscreen().catch(()=>{})
 }
}
