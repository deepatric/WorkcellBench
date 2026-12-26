/* Four stations per bay. Draw ceiling reflections at the projected floor positions. */
let aisleExit=null, aisleRefresh=null, aisleStop=0
function unmountAisle(){aisleExit?.();aisleExit=null;aisleRefresh=null}
function aislePage(){
 const ctrl=(name,icon,label)=>`<button data-walk="${name}" title="${label}" aria-label="${label}">${ic(icon,19)}</button>`
 return `<div id="aisleTour" class="walkOffstage">
  <div class="walkHead"><a class="prevChapter" href="#families">${ic('up',14)}Task families</a>
   <span class="walkInstruction"><span class="walkDesktop">Scroll in the center to move · Scroll at the edges to browse the page</span><span class="walkMobile">Swipe at the sides to scroll</span><span class="walkFull">Scroll to move · Select a workcell</span></span>
   <a class="walkAll" href="#list">${ic('grid',15)}All workcells</a>
  </div>
  <div class="walkScene" role="group" aria-label="Move along the aisle. Use the arrow keys, then press Tab to choose a workcell.">
   <img class="walkPlate" decoding="async" src="assets/aisle/small/night.webp" alt="" draggable="false">
   <canvas class="walkTrack" width="880" height="495" aria-hidden="true"></canvas>
   <div class="walkDepth"></div>
   <div class="walkAtmos" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
   ${CELLS.map(c=>`<a class="walkCell" data-station="${c.id}" href="#poster/${c.id}" aria-label="${c.id} · ${groupName(c)} · ${local(c).title}" draggable="false" hidden inert aria-hidden="true">
    <img alt="" class="walkArm" draggable="false" decoding="async">
    <span class="walkArea"></span><span class="walkBadge"><b>${c.id}</b><span>${local(c).title}</span></span>
   </a>`).join('')}
  </div>
  <div class="walkFoot">
   <a href="#metrics" class="walkHint">Evaluation ${ic('down',17)}</a>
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
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches, total=stops.length
 const web=typeof webDelivery==='function' && webDelivery()

 const wrap=(n,m=total)=>(n%m+m)%m
 let stop=wrap(history.state?.aisleStop??aisleStop),pos=stop
 let visibleNow=false,offstage=true,moving=false,reported=-1
 const full=()=>document.fullscreenElement===root
 function bounds(){return root.getBoundingClientRect()}
 function centered(){return full()||Math.abs(bounds().top)<Math.max(5,innerHeight*.058)}
 // An edge always belongs to the page, even when a workcell overlaps it.
 function inCenter(point){
  if(full())return true
  const x=point.clientX/innerWidth,y=point.clientY/innerHeight
  return x>.22&&x<.78&&y>.18&&y<.82
 }
 let raf=0,dragFrame=0,drag=null,preventUntil=0,lastWheel=-Infinity,accum=0,lastTick=0,pending=0
 let w=0,h=0,portrait=0,depth=0,phase=-1,lastLight=-Infinity
 const sheets=cells.map((el,i)=>({
  el,img:arms[i],base:'assets/aisle/'+el.dataset.station+'-arms',
  side:i%2?1:-1,row:i>>1,on:false,src:'',z:-1,alpha:-1
 }))
 // Reuse the same gradient for every projected reflection. Only the faint
 // reflections need a capped refresh rate. The camera still follows the display.
 const pool=document.createElement('canvas')
 pool.width=pool.height=96
 const light=pool.getContext('2d')
 if(light){
  const gradient=light.createRadialGradient(48,48,0,48,48,48)
  gradient.addColorStop(0,'rgb(144,185,241)')
  gradient.addColorStop(1,'rgba(105,166,243,0)')
  light.fillStyle=gradient;light.fillRect(0,0,96,96)
 }
 function reflect(now){
  const shift=wrap(pos*2,.5)
  if(!g||!light||phase===shift||(moving&&now-lastLight<32))return
  phase=shift;lastLight=now
  const width=track.width,height=track.height
  g.clearRect(0,0,width,height)
  for(let row=0;row<13;row++){
   const z=row*.5-shift+.09
   if(z<-.18)continue
   const inv=1/(1+z*(1.84-.61*portrait))
   const y=(.257+inv*.52)*height
   const intensity=range(inv*1.95)*range((1.06-y/height)*5)
   if(intensity<=0)continue
   const dx=width*inv,sy=height*inv*inv*.099
   for(let j=-1;j<=1;j++){
    const x=width*.5+j*.385*dx,sx=dx*(j===0?.085:.121)
    g.globalAlpha=intensity*(j===0?.057:.05)
    g.drawImage(pool,x-sx,y-sy,2*sx,2*sy)
   }
  }
 }
 // The live tour is often crossed on the way to another chapter. Keep the
 // lightweight stills until the visitor stops, and never fetch offscreen.
 let loopTimer=0
 function queueLoops(){
  clearTimeout(loopTimer)
  loopTimer=setTimeout(()=>{
   loopTimer=0
   if(visibleNow&&!moving)for(const s of sheets)if(s.on)source(s)
  },110)
 }
 function source(s){
  const looping=visibleNow&&!moving&&!loopTimer
  const small=looping&&(web||(s.row%2===1&&w<=1750)||w<=1050)
  const base=small?s.base.replace('aisle/','aisle/small/'):s.base
  const still=s.base+'-still.webp'
  const src=!s.on||offstage?'':looping?base+'.webp':still
  if(src===s.src)return
  // A slow response must not cancel the tiny initial image before it can
  // paint. The load/error listener below resumes the same pending upgrade.
  if(web&&looping&&src&&s.src===still&&!s.img.complete)return
  s.src=src
  if(src)s.img.src=src
  else s.img.removeAttribute('src')
 }
 if(web)for(const s of sheets){
  const ready=()=>{if(s.src.endsWith('-still.webp'))source(s)}
  listen(s.img,'load',ready)
  listen(s.img,'error',ready)
 }
 function motion(value){
  if(value===moving)return
  moving=value
  root.classList.toggle('walking',value)
  if(moving)for(const s of sheets)if(s.on)source(s)
 }
 function project(ts=performance.now()){
  if(!w||!h)return
  reflect(ts)
  for(const s of sheets){
   const r=wrap(s.row-pos*2+1,2*total)-1
   const on=r>=-.61&&r<1.995
   if(on!==s.on){
    s.on=on;s.el.hidden=!on
    source(s)
   }
   if(!on)continue
   // Each station has a fixed layout at its resting depth. During travel
   // scale the composed image, text and shadows together, without reflow.
   const scale=s.rest/(1+r*depth)
   const x=(.5+s.side*(.253+portrait*.005)/(1+r*(.736-portrait*.499)))*w
   const y=(.084+(.619-portrait*.033)/(1+r*(1.222-portrait*.42)))*h
   const style=s.el.style,z=3-Math.floor(r+.61)
   const alpha=range((1.995-r)*1.43)*range((r+.61)*3.8)
   style.transform='translate3d('+(x-s.halfW)+'px,'+(y-s.halfH)+'px,0) scale('+scale+')'
   if(z!==s.z){style.zIndex=z;s.z=z}
   if(alpha!==s.alpha){style.opacity=alpha;s.alpha=alpha}
  }
 }
 function resize(){
  const width=scene.clientWidth,height=scene.clientHeight
  if(!width||!height||(width===w&&height===h))return
  w=width;h=height;portrait=range((1.4-w/h)/.76);depth=.571-portrait*.336;phase=-1
  for(const s of sheets){
   s.rest=1+(s.row%2)*depth
   const bw=(.475+portrait*.055)*w/s.rest,bh=Math.min(.439*h/s.rest,bw*(.658+portrait*.118))
   s.halfW=bw*.5;s.halfH=bh*.5
   const style=s.el.style
   style.setProperty('--bw',bw+'px');style.setProperty('--side',s.side)
   style.width=bw+'px';style.height=bh+'px'
  }
  project()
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
  for(const s of sheets)if(s.on)source(s)
 }
 function settle(){
  cancelAnimationFrame(raf);cancelAnimationFrame(dragFrame)
  raf=dragFrame=0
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
   root.classList.toggle('walkOffstage',offstage)
  }
  if(root.classList.contains('walkActive')!==centeredNow)root.classList.toggle('walkActive',centeredNow)
  if(visibleNow===live&&!changed)return
  visibleNow=live
  if(web&&live)queueLoops()
  if(!live){
   clearTimeout(loopTimer);loopTimer=0
   pending=accum=0;drag=null
   if(moving||raf){settle();return}
  }
  sync()
 }
 aisleRefresh=refresh
 function travel(to){
  const target=to
  if(target===stop&&raf)return
  cancelAnimationFrame(raf);cancelAnimationFrame(dragFrame);raf=dragFrame=0
  const from=pos,dist=Math.abs(from-target)
  stop=target
  if(scene.contains(document.activeElement))stops[wrap(stop)].focus({preventScroll:true})
  if(!visibleNow||dist<.001||reduced){settle();return}
  motion(true)
  sync()
  const start=performance.now(),duration=Math.min(2350,550+dist*920)
  function tick(ts){
   const t=range((ts-start)/duration)
   if(t>=1){
    if(pending){
     const d=pending;pending=0;raf=0;pos=stop=wrap(target);travel(stop+d)
    }else settle()
    return
   }
   // A short acceleration/deceleration period keeps the middle of the shot steady.
   const k=.2,p=(t<k?t*t/(2*k):t>1-k?1-k-(1-t)**2/(2*k):t-k*.5)/(1-k)
   pos=from+(target-from)*p
   project(ts);raf=requestAnimationFrame(tick)
  }
  raf=requestAnimationFrame(tick)
 }
 function nudge(d){pending=0;travel(stop+d)}
 listen(root,'click',e=>{
  if(performance.now()<preventUntil&&e.target.closest('.walkCell')){e.preventDefault();e.stopPropagation();return}
  const b=e.target.closest('button')
  if(!b)return
  if(b.hasAttribute('data-stop')){
   const forward=wrap(Number(b.dataset.stop)-stop)
   if(forward===0)return
   nudge(forward>total/2?forward-total:forward);return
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
  if(!centered()){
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
  if(gap>140||Math.sign(accum)!==Math.sign(d))accum=0
  if(now-lastWheel<425||!d)return
  accum+=d
  if(Math.abs(accum)<31)return
  const dir=Math.sign(accum);accum=0
  if(raf){if(gap>105)pending=dir;return}
  nudge(dir);lastWheel=now
 },{passive:false})
 listen(document,'keydown',e=>{
  if(e.defaultPrevented||e.metaKey||e.altKey||e.ctrlKey||!visibleNow||menu.open||!centered()||e.target.matches('input,select,video'))return
  const k=e.key
  if(['Escape','PageDown','PageUp'].includes(k)&&!full()){
   e.preventDefault();go(k==='PageUp'?'families':'metrics');return
  }
  if(k==='Home'||k==='End'){e.preventDefault();travel(k==='Home'?0:total-1);return}
  const d=({ArrowUp:1,ArrowRight:1,PageDown:1,ArrowDown:-1,ArrowLeft:-1,PageUp:-1,Home:-total,End:total})[k]
  if(d){e.preventDefault();if(!e.repeat)nudge(d)}
 })
 // A swipe starting at the edge stays with the page as it crosses the center.
 function beginDrag(point,id){
  if(raf||!visibleNow||!centered()||!inCenter(point))return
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
   if(!dragFrame)dragFrame=requestAnimationFrame(ts=>{dragFrame=0;project(ts)})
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
  if(loopTimer)queueLoops()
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
 const view=new IntersectionObserver(refresh,{threshold:[0,.5,.72,.96]});view.observe(root)
 const obs=new ResizeObserver(()=>{resize();refresh()});obs.observe(scene)
 refresh();resize();sync()
 if(!root.requestFullscreen)q('[data-walk=full]').hidden=true
 aisleExit=()=>{
  clearTimeout(loopTimer)
  cancelAnimationFrame(raf);cancelAnimationFrame(dragFrame)
  menuState.disconnect();obs.disconnect();view.disconnect();abort.abort()
  root.classList.add('walkOffstage')
  root.classList.remove('walkActive','walking')
  for(const s of sheets)if(s.on){
   s.on=false;s.el.hidden=true;source(s)
  }
  if(document.fullscreenElement===root)document.exitFullscreen().catch(()=>{})
 }
}
