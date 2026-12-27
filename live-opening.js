// Live typography over one continuous, text-free workcell film.
// The hero arms in the question are the same element that resumes at the title.
let finishOpening=null
let waitingForFilm=useOpening&&!prefers.matches&&(!location.hash||location.hash==='#cover')
function endOpening(){finishOpening?.()}
function startOpening(){
 waitingForFilm=false
 const homeRoot=$('#home'),head=$('header'),arms=$('#robot')
 if(!useOpening||sub||finishOpening||!arms)return
 const word=$('.titleWord'),sign=$('.titleMark'),subline=$('.relayIntro p'),bridge=$('.bridge'),links=$('.relayFoot')
 const abort=new AbortController()
 const on=(el,ev,f,opt={})=>el.addEventListener(ev,f,{...opt,signal:abort.signal})
 const aspect=innerWidth/innerHeight,portrait=aspect<1.12,phone=aspect<.62
 const ratio=phone?6/13:portrait?.75:16/9
 const stage=document.documentElement.dataset.opening==='live'
 // The silent masters carry 2,136 frames over 17.8 seconds. Use the
 // actual media clock, so a 60 Hz display still lands on the same pose.
 const frameMS=1000/120
 const camera={belts:864,grid:1052,close:1630,turn:1782,mark:2050}
 const cues=stage
  ?{second:3420,exit:2710,close:6570,pulse:3000}
  :{second:5290,exit:4450,close:9730,pulse:4780}
 const streaming=stage&&useStream()
 const white=document.documentElement.dataset.skin==='white'
 const sigil=white?'mark-ink.svg':'assets/brand/mark.svg'
 // Every master uses the same camera clock and a fresh transparent PiPER
 // render composited onto its own backdrop. Play just one decoder.
 const file=white?(phone?'arrival-white-phone.mp4':portrait?'arrival-white-portrait.mp4':'arrival-white.mp4')
                 :(phone?'arrival-steel-phone.mp4':portrait?'arrival-steel-portrait.mp4':'arrival-steel.mp4')
 const punctuate=text=>stage?text.replace(/\./g,'<span class="period">.</span>'):text
 const pair=(a,b)=>`<span class="liveCut"><b>${punctuate(a)}</b></span> <span class="liveCut"><b>${punctuate(b)}</b></span>`
 const layer=document.createElement('div')
 layer.id='opening';layer.className='liveFilm';layer.dataset.phase='question'
 layer.innerHTML=`
  <div class="liveQuestion">${pair('How much can two arms','deliver in 20 minutes<em>?</em>')}</div>
  <div class="livePlate">
   <div class="liveProjection ${portrait?'upright':'wide'}">
    <video muted playsinline preload="auto" disablepictureinpicture disableremoteplayback aria-label="Sixteen industrial workcells merge into four views, then one. The two arms form the WorkcellBench mark."></video>
    <img class="arrivalSeal" src="${sigil}" alt="">
   </div>
   <div class="liveStatement">
    <strong>${pair('Workcells','in motion.')}</strong>
   </div>
   <div class="liveStatement">
    <strong>${pair('Six task','families.')}</strong>
   </div>
   <div class="livePulse" aria-hidden="true"><i></i><b></b></div>
  </div>
  <img class="liveMark" src="${sigil}" alt="" hidden>`
 if(stage){
  const skip=document.createElement('button')
  skip.type='button'
  skip.id='introSkip'
  skip.setAttribute('aria-label','Skip intro')
  skip.innerHTML=`Skip <svg width="16" height="16" aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round"><path d="m3.3 4.7 6 5.3-6 5.3M10 4.7l6 5.3-6 5.3"/></svg>`
  layer.append(skip)
  on(skip,'click',e=>{
   e.stopPropagation()
   finish()
   if(e.detail===0)$('header a').focus({preventScroll:true})
  })
 }
 document.body.append(layer)
 document.body.classList.add('openingLive')
 homeRoot.inert=head.inert=true
 const film=$('video',layer),projection=$('.liveProjection',layer),plate=$('.livePlate',layer),mark=$('.liveMark',layer)
 const questions=$$('.liveQuestion b',layer),statements=$$('.liveStatement',layer)
 const intro=[],timeline=[],landing=[]
 const ease='cubic-bezier(.2,.76,.22,1)',smooth='cubic-bezier(.33333,0,.66667,1)'
 let preload=0,stall=0,startY=null,done=false,launched=false,armed=false
 let composed=false,asked=false,readyTimer=0
 film.muted=true
 function motion(group,element,frames,duration,delay=0,easing=ease){
  const anim=element.animate(frames,{delay,duration,easing,fill:'both'})
  if(group===timeline||document.hidden){anim.pause();anim.currentTime=0}
  group.push(anim)
  return anim
 }
 // Use a clock without a visual target so a hold cannot promote the
 // entire viewport to a new translucent compositing layer.
 function after(group,ms,callback){
  const clock=new Animation(new KeyframeEffect(null,[],ms),document.timeline)
  group.push(clock)
  // In embedded views the compositor keeps playing even if the host
  // only delivers a single animation-finish notification each second.
  let fired=false,backup
  const clear=()=>clearTimeout(backup)
  const fire=()=>{
   if(fired||done||document.hidden)return
   fired=true;clear();callback()
  }
  clock.onfinish=fire
  clock.play()
  if(document.hidden)clock.pause()
  if(stage&&!document.hidden){
   backup=setTimeout(fire,ms+85)
   abort.signal.addEventListener('abort',clear,{once:true})
   on(document,'visibilitychange',clear,{once:true})
  }
 }
 function releasePlate(){
  if(!film.hasAttribute('src'))return
  film.pause();film.removeAttribute('src');film.load()
 }
 function finish(){
  if(done)return
  done=true;finishOpening=null
  abort.abort();clearTimeout(preload);clearTimeout(stall);clearTimeout(readyTimer)
  for(const a of [...intro,...timeline,...landing])a.cancel()
  releasePlate()
  layer.remove()
  document.body.classList.remove('openingLive','liveLanding')
  homeRoot.inert=head.inert=false
  robot()
  if(streaming)clipBank.setup()
 }
 finishOpening=finish
 on(film,'error',finish)
 on(window,'pagehide',finish)
 on(window,'keydown',e=>{
  if(stage&&e.key==='Tab'&&layer.dataset.phase!=='landing'){
   e.preventDefault();$('#introSkip',layer).focus({preventScroll:true});return
  }
  if(e.target.id==='introSkip'&&(e.key===' '||e.key==='Enter'))return
  if(!['Escape',' ','Enter','ArrowDown','PageDown','Tab'].includes(e.key))return
  if(e.key!=='Tab')e.preventDefault()
  finish()
 },{capture:true})
 on(window,'wheel',e=>{
  if(!e.ctrlKey&&Math.abs(e.deltaY)>6){
   if(e.cancelable&&layer.dataset.phase!=='landing')e.preventDefault()
   finish()
  }
 },{passive:false})
 on(layer,'touchstart',e=>{startY=e.touches[0].clientY},{passive:true})
 on(layer,'touchmove',e=>{
  if(startY===null||Math.abs(e.touches[0].clientY-startY)<25)return
  if(e.cancelable)e.preventDefault()
  finish()
 },{passive:false})
 on(window,'scroll',()=>{if(scrollY>24)finish()},{passive:true})
 on(prefers,'change',()=>{if(prefers.matches)finish()})

 // Offload text positions and the logo handoff to the compositor. Only
 // transport events (seek, stall, tab visibility) need to resync the clock.
 function syncFilm(){
  if(layer.dataset.phase!=='film'||done||switching)return
  const t=film.currentTime*1000
  const running=!document.hidden&&!film.paused&&!film.seeking&&film.readyState>=3
  for(const animation of timeline){
   if(animation.playbackRate!==film.playbackRate)animation.playbackRate=film.playbackRate
   if(!running||animation.playState!=='running'||Math.abs(animation.currentTime-t)>45)animation.currentTime=t
   const active=running&&t<animation.effect.getComputedTiming().endTime
   if(active&&animation.playState!=='running')animation.play()
   else if(!active&&animation.playState==='running')animation.pause()
  }
 }
 // Frame the entire cell from edge to edge. Preserve the physical camera's
 // aspect ratio and the exact final mark position through viewport resizes.
 projection.style.setProperty('--aspect',ratio)
 // Pan just enough to reach the top and bottom edges at 16:10 and 3:4.
 // Return to the physical camera before the robot bases enter the frame.
 let lens
 function lensKeys(){
  const fit=ratio*plate.clientHeight/Math.max(1,plate.clientWidth)
  const framing=available=>Math.max(1,Math.min(1.29,fit/available))
  const beltView=framing(phone?1:portrait?.918:.934)
  const gridView=framing(phone?1:portrait?.738:1)
  const key=(zoom,frame)=>({transform:'scale('+zoom+')',offset:frame/camera.turn,easing:smooth})
  return [key(beltView,0),key(beltView,camera.belts),key(gridView,camera.grid),key(gridView,camera.close),key(1,camera.turn)]
 }
 on(window,'resize',()=>{
  if(layer.dataset.phase==='landing')finish()
  else lens?.effect.setKeyframes(lensKeys())
 })
 const fromBelow={opacity:0,transform:'translateY(104%)'},atRest={opacity:1,transform:'translateY(0)'},above={opacity:0,transform:'translateY(-104%)'}
 function compose(){
  if(composed||done)return
  composed=true
  lens=motion(timeline,film,lensKeys(),camera.turn*frameMS,0,'linear')
  // The vector mark resolves over the physical silhouette before the film
  // fades. No backdrop filter or independently timed footage can drift.
  const markAt=camera.mark*frameMS
  motion(timeline,$('.arrivalSeal',projection),[{opacity:0},{opacity:1}],410,markAt,smooth)
  motion(timeline,film,[{opacity:1},{opacity:0}],380,markAt+288,smooth)
  if(!stage)motion(timeline,plate,[{opacity:0},{opacity:1}],310,0,smooth).onfinish=()=>{
   if(!done&&layer.dataset.phase==='film')arms.pause()
  }
  if(!stage)for(const [index,el] of questions.entries())motion(timeline,el,[atRest,above],285,index*65,smooth)
  for(const [index,statement] of statements.entries()){
   // In V3 move two whole lines per statement. A word crossing a clip
   // boundary no longer repaints a separate layer or beats its neighbour.
   if(stage){
    for(const [i,line] of [...statement.children].entries()){
     const incoming=(index?cues.second:90)+i*112
     const outgoing=(index?cues.close:cues.exit)+i*62
     const length=outgoing+488-incoming
     const stay={opacity:1,transform:'translate3d(0,0,0)'}
     motion(timeline,line,[
      {opacity:0,transform:'translate3d(0,.48em,0)',offset:0,easing:'cubic-bezier(.18,.7,.16,1)'},
      {...stay,offset:714/length},
      {...stay,offset:(outgoing-incoming)/length,easing:smooth},
      {opacity:0,transform:'translate3d(0,-.32em,0)',offset:1}
     ],length,incoming,'linear')
    }
    continue
   }
   for(const [i,text] of statement.querySelectorAll('b').entries()){
    const stagger=[0,96,194,246][i]
    const incoming=(index?cues.second:296)+stagger
    const outgoing=(index?cues.close:cues.exit)+stagger*.54
    const length=outgoing+425-incoming
    motion(timeline,text,[
     {...fromBelow,offset:0,easing:ease},
     {...atRest,offset:790/length},
     {...atRest,offset:(outgoing-incoming)/length,easing:smooth},
     {...above,offset:1}
    ],length,incoming,'linear')
   }
  }
  motion(timeline,$('.livePulse i',layer),[
   {opacity:0,transform:'scaleX(0)'},{opacity:1,offset:.5,transform:'scaleX(.61)'},{opacity:0,transform:'scaleX(1)'}
  ],stage?664:640,cues.pulse,smooth)
  motion(timeline,$('.livePulse b',layer),[
   {opacity:0,transform:'rotate(-45deg) scale(.05)'},{opacity:1,offset:.43,transform:'rotate(45deg) scale(1)'},{opacity:0,transform:'rotate(135deg) scale(.1)'}
  ],stage?602:580,cues.pulse+20,smooth)
 }
 // A busy decoder or a suspended tab can deliver a waiting event and its
 // recovery far apart. Keep playing while the media clock still advances.
 let retriedAt=-1,recovering=false,switching=false,heldFrame=null
 let lastWait=-1,waitCost=0,underruns=0
 function reduceDecodeLoad(){
  if(recovering||done||document.hidden||film.currentTime>film.duration-1.5)return false
  const resume=film.currentTime
  if(film.readyState<2||!film.videoWidth)return false
  // Keep this exact frame visible while seeking the lower-rate copy.
  const still=document.createElement('canvas')
  still.width=film.videoWidth;still.height=film.videoHeight
  const painter=still.getContext('2d')
  if(!painter)return false
  painter.drawImage(film,0,0)
  still.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none'
  still.setAttribute('aria-hidden','true')
  film.after(still);heldFrame=still
  recovering=switching=true
  clearTimeout(stall)
  for(const animation of timeline)animation.pause()
  film.pause()
  on(film,'loadedmetadata',()=>{
   film.currentTime=resume
   on(film,'seeked',()=>{
    clearTimeout(stall)
    switching=false
    if(!document.hidden)play()
   },{once:true})
  },{once:true})
  film.src=file.replace('arrival-','recovery-')
  film.load()
  stall=setTimeout(()=>{if(switching&&!document.hidden)finish()},10000)
  return true
 }
 function guard(underflow=false){
  clearTimeout(stall)
  if(document.hidden||done)return
  if(switching)return
  const previous=film.currentTime
  // Chrome can report a decode underflow even with the entire stream local.
  // Avoid waiting for a network timeout when the next frames are in memory.
  const cached=underflow&&Math.abs(retriedAt-previous)>=.04&&
   Array.from({length:film.buffered.length},(_,i)=>i).some(i=>
    film.buffered.start(i)<=previous+.02&&film.buffered.end(i)>=Math.min(previous+.4,film.duration-.01))
  if(cached&&!recovering){
   lastWait=performance.now()
   underruns++
  }
  stall=setTimeout(()=>{
   if(done||document.hidden||layer.dataset.phase!=='film')return
   if(film.ended){land();return}
   if(film.currentTime>previous+.04){syncFilm();guard();return}
   if(cached&&underruns>1&&reduceDecodeLoad())return
   if(film.error||Math.abs(retriedAt-previous)<.04){finish();return}
   retriedAt=previous
   // Re-prime a truly stalled decoder once at its existing position.
   if(film.readyState>=1)film.currentTime=previous
   play()
  },cached?180:6500)
 }
 let firstRequest=0,questionComplete=false,dissolving=false
 function revealReady(){
  if(done||document.hidden||!streaming||!questionComplete||dissolving||!armed||film.readyState<2)return
  const seconds=film.buffered.length?film.buffered.end(0):0
  const elapsed=(performance.now()-firstRequest)/1000
  // On a slow connection keep the moving arms visible while the film
  // builds a safe lead. Never start a dissolve onto an empty decoder.
  if(seconds<film.duration-.16&&film.networkState!==1
    &&(seconds<2.5||seconds<elapsed*1.16))return
  dissolving=true
  for(const [i,line] of questions.entries())
   motion(intro,line,[atRest,{opacity:0,transform:'translateY(-74%)'}],340,i*40,smooth)
  motion(intro,plate,[{opacity:0},{opacity:1}],380,0,smooth).onfinish=begin
 }
 if(streaming){
  for(const ev of ['loadeddata','progress','canplaythrough','suspend'])on(film,ev,revealReady)
  // Delay background catalogue transfers until the heavy mosaics are gone.
  on(film,'ended',()=>clipBank.setup(),{once:true})
 }
 function prepare(){
  if(done||film.hasAttribute('src')||document.hidden)return
  firstRequest=performance.now()
  film.src=file
 }
 function play(){
  if(done||switching||document.hidden||layer.dataset.phase!=='film')return
  guard();prepare()
  film.play().catch(e=>{
   if(document.hidden||done||layer.dataset.phase!=='film')return
   if(e.name==='AbortError')guard()
   else finish()
  })
 }
 function begin(){
  if(done||launched)return
  launched=true
  compose()
  // Preload has already decoded the first frame under the question.
  // Let the outgoing pose dissolve without running two clocks at once.
  if(stage)arms.pause()
  layer.dataset.phase='film'
  play()
 }
 on(film,'playing',()=>{
  if(switching)return
  clearTimeout(stall)
  if(heldFrame){heldFrame.remove();heldFrame=null}
  if(lastWait>=0&&!recovering){
   waitCost+=performance.now()-lastWait
   lastWait=-1
   if(underruns>=3&&waitCost>210&&reduceDecodeLoad())return
  }
  syncFilm()
 })
 on(film,'waiting',()=>{guard(true);syncFilm()})
 for(const ev of ['pause','ratechange','seeking','seeked'])on(film,ev,syncFilm)
 on(film,'ended',land)
 on(document,'visibilitychange',()=>{
  if(layer.dataset.phase==='film'){
   lastWait=-1
   if(document.hidden){clearTimeout(stall);arms.pause();film.pause();syncFilm()}
   else play()
  }else{
   if(streaming&&!document.hidden){prepare();revealReady()}
   const active=layer.dataset.phase==='question'?intro:landing
   for(const a of active){
    if(a.playState==='finished')continue
    if(document.hidden)a.pause()
    else if(a.playState==='paused')a.play()
   }
  }
 })

 // The final video frame is held still while the SVG replaces it. Both are
 // registered to the same center and width. Start moving only after the cut.
 function land(){
  if(done||layer.dataset.phase!=='film')return
  clearTimeout(stall)
  const target=sign.getBoundingClientRect(),box=film.getBoundingClientRect()
  const initial=box.width*.375*(portrait?1.42:1)
  if(!target.width||!initial)return finish()
  layer.dataset.phase='landing';document.body.classList.add('liveLanding')
  const cx=box.x+box.width*.5,cy=box.y+box.height*.5
  const dx=target.x+target.width*.5-cx,dy=target.y+target.height*.5-cy
  const scale=target.width/initial,delta=cx+initial/2-target.right
  mark.style.width=initial+'px'
  mark.hidden=false
  const enter=150,duration=1040
  const fade=motion(landing,plate,[{opacity:1},{opacity:0}],enter,0,'linear')
  if(stage)fade.onfinish=releasePlate
  motion(landing,mark,[
   {transform:'translate3d(0,0,0) scale(1)'},
   {transform:`translate3d(${dx}px,${dy}px,0) scale(${scale})`}
  ],duration,enter,smooth)
  // Keep a constant gap between the sliding mark and the first letter.
  motion(landing,word,[
   {transform:'translate3d('+delta+'px,0,0)'},{transform:'translate3d(0,0,0)'}
  ],duration,enter,smooth)
  motion(landing,word,[
   {opacity:0,clipPath:'inset(0 100% 0 0)'},{opacity:1,clipPath:'inset(0 0% 0 0)'}
  ],640,875,ease)
  motion(landing,subline,[
   {opacity:0,transform:'translateY(60%)',clipPath:'inset(0 0 100% 0)'},
   {opacity:1,transform:'translateY(0)',clipPath:'inset(0 0 0 0)'}
  ],590,1110,ease)
  motion(landing,head,[{opacity:0},{opacity:1}],480,1300)
  motion(landing,links,[{opacity:0},{opacity:1}],480,1300)
  motion(landing,bridge,[
   {opacity:0,transform:'translateY(-39%)'},{opacity:1,transform:'translateY(-50%)'}
  ],840,980).onfinish=finish
  // Reclaim the old decoder before resuming the arms, while still hidden.
  if(stage)after(landing,430,robot)
  else robot()
 }
 // Start from the first decoded arm frame. The loop's static poster depicts a
 // different pose and must not appear for one frame before the opening.
 on(arms,'playing',()=>{
  if(armed||launched||done)return
  armed=true
  if(streaming){revealReady();return}
  if(stage)ask()
  motion(intro,bridge,[{opacity:0},{opacity:1}],390)
 },{once:true})
 arms.muted=true;arms.preload='auto'
 if(!stage)arms.src=arms.dataset.src
 // On the production route robot() warms the first decoded frame before
 // playing, also when someone immediately skips the opening.
 robot()
 if(!stage)preload=setTimeout(prepare,690)
 function ask(){
  if(done||asked)return
  asked=true
  if(streaming){
   for(const [index,text] of questions.entries())motion(intro,text,[fromBelow,atRest],760,index*170)
   motion(intro,bridge,[{opacity:0},{opacity:1}],430)
   preload=setTimeout(()=>{compose();prepare()},370)
   after(intro,2280,()=>{questionComplete=true;revealReady()})
   return
  }
  if(stage){
   // Run the complete question on one timeline, including the dissolve.
   // The media clock starts only once its surface has actually been revealed.
   // This avoids the low frame-rate mode for invisible video in webviews.
   const end=2653
   for(const [i,text] of questions.entries()){
    const delay=i*172,duration=end-delay
    motion(intro,text,[
     {...fromBelow,offset:0,easing:ease},
     {...atRest,offset:770/duration},
     {...atRest,offset:(2265+56*i-delay)/duration,easing:smooth},
     {opacity:0,transform:'translateY(-74%)',offset:1}
    ],duration,delay,'linear')
   }
   motion(intro,plate,[{opacity:0},{opacity:1}],366,end-366,smooth).onfinish=begin
   preload=setTimeout(()=>{compose();prepare()},950)
   return
  }
  for(const [index,text] of questions.entries()){
   const rise=motion(intro,text,[fromBelow,atRest],768,index*185)
   if(index)rise.onfinish=()=>{
    if(done)return
    after(intro,1700,begin)
   }
  }
 }
 // Start text on the warmed arm frame. A media error must not strand a visitor.
 if(streaming){
  readyTimer=setTimeout(finish,26500)
  on(film,'playing',()=>clearTimeout(readyTimer),{once:true})
  on(arms,'error',()=>{armed=true;revealReady()},{once:true})
  Promise.race([document.fonts.ready,new Promise(ok=>setTimeout(ok,240))]).then(ask)
 }else if(stage){
  readyTimer=setTimeout(ask,1050)
  on(arms,'error',ask,{once:true})
 }else Promise.race([document.fonts.ready,new Promise(ok=>setTimeout(ok,310))]).then(ask)
}
