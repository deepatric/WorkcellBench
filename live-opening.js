// Live typography over one continuous, text-free workcell film.
// The opening question follows one handoff. Only the title repeats the loop.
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
 const {portrait,phone,master,file}=openingTake()
 const ratio=phone?6/13:portrait?.75:16/9
 const stage=document.documentElement.dataset.opening==='live'
 // The silent masters carry 2,136 frames over 17.8 seconds. Use the
 // actual media clock, so a 60 Hz display still lands on the same pose.
 const frameMS=1000/120
 const camera={belts:864,grid:1052,close:1630,turn:1782,mark:2050}
 const cues=stage
  ?{second:3420,exit:2710,close:6570,pulse:3000}
  :{second:5290,exit:4450,close:9730,pulse:4780}
 const streaming=stage
 const white=document.documentElement.dataset.skin==='white'
 const sigil=white?'mark-ink.svg':'assets/brand/mark.svg'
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
    <strong>${pair('Realistic industrial','workcells.')}</strong>
   </div>
   <div class="liveStatement">
    <strong>${pair('From actions','to products.')}</strong>
   </div>
   ${white?'':'<div class="livePulse" aria-hidden="true"><i></i><b></b></div>'}
  </div>
  <button id="introPlay" type="button" hidden><svg width="15" height="15" viewBox="0 0 14 14" aria-hidden="true"><path fill="currentColor" d="M3 1.5L12 7 3 12.5Z"/></svg>Play intro</button>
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
 if(stage)adoptOpening($('video',layer),file)
 document.body.append(layer)
 document.body.classList.add('openingLive')
 homeRoot.inert=head.inert=true
 const film=$('video',layer),projection=$('.liveProjection',layer),plate=$('.livePlate',layer),mark=$('.liveMark',layer)
 const questions=$$('.liveQuestion b',layer),statements=$$('.liveStatement',layer)
 if(white&&stage)mountStepBelts(film,plate,abort.signal)
 const intro=[],timeline=[],landing=[]
 const ease='cubic-bezier(.2,.76,.22,1)',smooth='cubic-bezier(.33333,0,.66667,1)'
 let preload=0,stall=0,startY=null,done=false,launched=false
 let composed=false,asked=false,readyTimer=0
 film.defaultMuted=film.muted=film.playsInline=true
 film.setAttribute('webkit-playsinline','')
 const tap=$('#introPlay',layer)
 let questionTimer=0,filmTimer=0,tryTimer=0
 let questionElapsed=0,lastTick=null,holding=false
 // Each letter occupies its final position from the outset. Only the newly
 // typed character and the amber insertion point change on a keystroke.
 function typeLine(group,start,pace,pause){
  const glyphs=[]
  let cursor=start,shown=0
  for(const line of group){
   const text=line.textContent
   line.setAttribute('aria-label',text)
   line.replaceChildren()
   for(const char of text){
    const span=document.createElement('span')
    span.className='keyGlyph'
    span.textContent=char
    span.setAttribute('aria-hidden','true')
    line.append(span)
    glyphs.push({span,at:cursor})
    cursor+=pace*(char===' '?1.45:/[.,?]/.test(char)?2.3:1)
   }
   cursor+=pause
  }
  return t=>{
   let last
   while(shown<glyphs.length&&glyphs[shown].at<=t){
    if(shown)glyphs[shown-1].span.classList.remove('typing')
    last=glyphs[shown++]
    last.span.classList.add('typed')
   }
   if(last){
    if(shown<glyphs.length)last.span.classList.add('typing')
   }
   return shown<glyphs.length
  }
 }
 // Align the first line with contact, "deliver" with the receiving grip,
 // and the question mark with the left gripper clearing the part.
 const typeQuestion=typeLine(questions,80,49,125)
 const beltWriters=statements.map((block,i)=>typeLine($$('b',block),i?cues.second+45:105,i?35:31,60))
 const passLength=3000
 let pass=null,passNode=null,passContext=null,passFrame=-1
 let playRequested=false,passTimer=0
 function releasePass(){
  clearTimeout(passTimer)
  cancelAnimationFrame(questionTimer)
  passNode?.remove()
  if(pass?.v){
   pass.v.pause()
   pass.v.removeAttribute('src')
   pass.v.load()
  }
  if(pass?.frames)pass.frames.length=0
  pass=passNode=passContext=null
 }
 function useStrips(){
  if(done||holding||!pass?.v)return
  questionElapsed=Math.max(questionElapsed,Math.min(passLength,pass.v.currentTime*1000))
  releasePass()
  attachPass(loadExchange(true))
  if(asked&&!document.hidden)runPass()
 }
 function attachPass(source){
  pass=source
  lastTick=null
  passNode=pass.v||document.createElement('canvas')
  passNode.className='armLoop openingExchange'
  passNode.setAttribute('aria-hidden','true')
  bridge.prepend(passNode)
  if(pass.v){
   const v=pass.v
   if(v.error){useStrips();return}
   on(v,'error',()=>{if(pass?.v===v)useStrips()})
  }else{
   passNode.width=864
   passNode.height=228
   passContext=passNode.getContext('2d')
   if(!passContext){finish();return}
   // Decode the first sheet ahead of the first paint, then stay one ahead.
   pass.frames[0].decode?.().catch(()=>{})
  }
 }
 function runPass(){
  if(!pass||done||holding||document.hidden)return
  cancelAnimationFrame(questionTimer)
  lastTick=null
  if(pass.v){
   const v=pass.v
   playRequested=false
   clearTimeout(passTimer)
   passTimer=setTimeout(()=>{if(!document.hidden&&pass?.v===v&&v.currentTime===0)useStrips()},7000)
  }
  questionTimer=requestAnimationFrame(clockQuestion)
 }
 function samplePass(now){
  if(pass.v){
   const v=pass.v
   if(!playRequested&&!v.ended){
    // Start with enough of the short clip in hand to avoid a false start.
    // Browsers that disallow preload must be allowed to initiate play().
    if(lastTick===null)lastTick=now
    if(v.currentTime===0){
     const buffered=v.buffered.length?v.buffered.end(0):0
     if(now-lastTick<220)return false
     if(v.networkState===2&&now-lastTick<2750&&buffered<2.97)return false
    }
    playRequested=true
    v.play().catch(e=>{
     if(!done&&!document.hidden&&pass?.v===v&&e.name!=='AbortError')useStrips()
    })
   }
   if(v.readyState<2||(!v.ended&&v.currentTime===0))return false
   questionElapsed=v.ended?passLength:Math.min(passLength,v.currentTime*1000)
  }else{
   // Hold both the typewriter and the current pose if a strip arrives late.
   // Never catch up by jumping over the instant when the grippers change roles.
   const next=Math.min(passLength,questionElapsed+(lastTick===null?0:Math.min(50,Math.max(0,now-lastTick))))
   lastTick=now
   const frame=Math.min(89,Math.floor(next*.03)),sheet=Math.floor(frame/18)
   const img=pass.frames[sheet]
   if(!img.complete)return false
   if(!img.naturalWidth){finish();return false}
   if(frame!==passFrame){
    if(Math.floor(passFrame/18)!==sheet){
     if(sheet)pass.frames[sheet-1]=null
     pass.frames[sheet+1]?.decode?.().catch(()=>{})
    }
    const tile=frame%18
    passContext.clearRect(0,0,864,228)
    passContext.drawImage(img,(tile%3)*864,Math.floor(tile/3)*228,864,228,0,0,864,228)
    passFrame=frame
   }
   questionElapsed=next
  }
  if(!passNode.hasAttribute('data-ready')){
   passNode.setAttribute('data-ready','')
   prepare()
  }
  return true
 }
 function clockQuestion(now){
  if(done||document.hidden||holding||dissolving||launched||!pass)return
  if(samplePass(now)){
   const typing=typeQuestion(questionElapsed)
   if(!typing&&(pass.v?pass.v.ended:questionElapsed>=passLength)){
    holding=questionComplete=true
    clearTimeout(passTimer)
    readyTimer=setTimeout(askToPlay,9500)
    revealReady()
    return
   }
  }
  if(!done)questionTimer=requestAnimationFrame(clockQuestion)
 }
 function clockFilm(){
  filmTimer=0
  if(done||document.hidden||switching||film.paused||layer.dataset.phase!=='film')return
  const t=film.currentTime*1000
  if(appleWebKit)syncFilm()
  if(t<7400)for(const write of beltWriters)write(t)
  if(appleWebKit||t<7400)filmTimer=requestAnimationFrame(clockFilm)
 }
 function askToPlay(){
  if(done||document.hidden||film.ended||layer.dataset.phase==='landing')return
  tap.hidden=false
 }
 on(tap,'click',()=>{
  tap.hidden=true
  if(film.error){film.src=master.replace('arrival-','recovery-');film.load()}
  if(launched)play()
  else tryInline()
 })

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
  cancelAnimationFrame(questionTimer);cancelAnimationFrame(filmTimer);clearTimeout(tryTimer)
  for(const a of [...intro,...timeline,...landing])a.cancel()
  releasePass()
  releasePlate()
  layer.remove()
  document.body.classList.remove('openingLive','liveLanding')
  homeRoot.inert=head.inert=false
  robot()
  if(streaming)clipBank.setup()
 }
 finishOpening=finish
 on(film,'error',()=>{
  if(done||layer.dataset.phase==='landing')return
  if(!recovering){
   recovering=true
   film.src=master.replace('arrival-','recovery-')
   if(launched)play()
   else if(questionComplete)tryInline()
  }else askToPlay()
 })
 on(window,'pagehide',finish)
 on(window,'keydown',e=>{
  if(stage&&e.key==='Tab'&&layer.dataset.phase!=='landing'){
   e.preventDefault()
   const controls=$$('button',layer).filter(b=>!b.hidden)
   const index=controls.indexOf(document.activeElement)
   controls[(index+(e.shiftKey?-1:1)+controls.length)%controls.length]?.focus({preventScroll:true})
   return
  }
  if(e.target.closest?.('button')&&(e.key===' '||e.key==='Enter'))return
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
   // WebKit may finish a delayed animation as soon as a paused effect
   // is resumed. Let the media clock drive the effects directly there.
   if(appleWebKit){
    const time=Math.min(t,animation.effect.getComputedTiming().endTime)
    if(animation.currentTime!==time)animation.currentTime=time
    continue
   }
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
   if(!done&&layer.dataset.phase==='film')arms.pause?.()
  }
  if(!stage)for(const [index,el] of questions.entries())motion(timeline,el,[atRest,above],285,index*65,smooth)
  for(const [index,statement] of statements.entries()){
   if(stage){
    const outgoing=index?cues.close:cues.exit
    motion(timeline,statement,[{opacity:1,transform:'translateY(0)'},{opacity:0,transform:'translateY(-.3em)'}],335,outgoing,smooth)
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
  if(!white){
   motion(timeline,$('.livePulse i',layer),[
    {opacity:0,transform:'scaleX(0)'},{opacity:1,offset:.5,transform:'scaleX(.61)'},{opacity:0,transform:'scaleX(1)'}
   ],stage?664:640,cues.pulse,smooth)
   motion(timeline,$('.livePulse b',layer),[
    {opacity:0,transform:'rotate(-45deg) scale(.05)'},{opacity:1,offset:.43,transform:'rotate(45deg) scale(1)'},{opacity:0,transform:'rotate(135deg) scale(.1)'}
   ],stage?602:580,cues.pulse+20,smooth)
  }
 }
 // A busy decoder or a suspended tab can deliver a waiting event and its
 // recovery far apart. Keep playing while the media clock still advances.
 let retriedAt=-1,recovering=file!==master,switching=false,heldFrame=null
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
 let questionComplete=false,dissolving=false,attempting=false,bufferDeadline=0
 function revealReady(){
  if(done||document.hidden||!questionComplete||dissolving||attempting||launched||!tap.hidden)return
  // A just-arrived HD keyframe is insufficient to start the belts smoothly.
  // Briefly hold the complete sentence on a cold connection. WebKit and touch
  // devices may suppress preload entirely, so call play immediately there.
  if(!mobileFilm&&/^https?:$/.test(location.protocol)&&film.networkState===2&&
     (!film.buffered.length||film.buffered.end(0)<1.2)){
   if(!bufferDeadline)bufferDeadline=performance.now()+920
   if(performance.now()<bufferDeadline){
    clearTimeout(preload)
    preload=setTimeout(revealReady,75)
    return
   }
  }
  tryInline()
 }
 function tryInline(){
  if(done||document.hidden||launched||attempting||!questionComplete)return
  prepare()
  attempting=true
  clearTimeout(tryTimer)
  // Never wait for preload, for the arm decoder, or for canplaythrough.
  // Mobile browsers may not fetch even the first byte until play() is called.
  tryTimer=setTimeout(()=>{if(!launched){attempting=false;askToPlay()}},4200)
  film.play().catch(e=>{
   attempting=false
   if(document.hidden||done||launched)return
   if(e.name==='AbortError'&&!film.error)return
   askToPlay()
  })
 }
 function expose(){
  if(done||dissolving||!questionComplete||film.paused)return
  attempting=false
  dissolving=true
  tap.hidden=true
  clearTimeout(tryTimer)
  for(const [i,line] of questions.entries())
   motion(intro,line,[atRest,{opacity:0,transform:'translateY(-38%)'}],225,i*20,smooth)
  motion(intro,plate,[{opacity:0},{opacity:1}],280,0,smooth).onfinish=releasePass
  begin()
 }
 if(streaming)on(film,'ended',()=>clipBank.setup(),{once:true})
 function prepare(){
  if(done||film.hasAttribute('src')||document.hidden)return
  film.src=file
 }
 function play(){
  if(done||switching||document.hidden||layer.dataset.phase!=='film')return
  guard();prepare()
  film.play().catch(e=>{
   if(document.hidden||done||layer.dataset.phase!=='film')return
   if(e.name==='AbortError')guard()
   else askToPlay()
  })
 }
 function begin(){
  if(done||launched)return
  launched=true
  compose()
  // Preload has already decoded the first frame under the question.
  // Let the outgoing pose dissolve without running two clocks at once.
  if(stage)arms.pause?.()
  layer.dataset.phase='film'
  if(film.paused)play()
 }
 on(film,'playing',()=>{
  if(switching)return
  if(!launched&&streaming)expose()
  tap.hidden=true
  if(!filmTimer)clockFilm()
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
   if(document.hidden){clearTimeout(stall);arms.pause?.();film.pause();syncFilm()}
   else play()
  }else{
   if(streaming&&layer.dataset.phase==='question'){
    if(document.hidden){
     cancelAnimationFrame(questionTimer)
     pass?.v?.pause()
     if(!film.paused)film.pause()
    }else{
     if(asked&&!holding)runPass()
     if(holding){attempting=false;revealReady()}
    }
   }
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
 if(!stage){
  on(arms,'playing',()=>{
   if(launched||done)return
   motion(intro,bridge,[{opacity:0},{opacity:1}],390)
  },{once:true})
  arms.muted=true;arms.preload='auto'
  arms.src=arms.dataset.src
  robot()
  preload=setTimeout(prepare,690)
 }
 function ask(){
  if(done||asked)return
  asked=true
  if(streaming){
   for(const text of questions)text.style.opacity='1'
   compose();prepare()
   runPass()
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
 // The still covers decoder startup. The typewriter starts on moving frames.
 if(streaming){
  attachPass(exchangePreload||loadExchange())
  exchangePreload=null
  on(film,'playing',()=>clearTimeout(readyTimer),{once:true})
  const pose=$('.armPose',bridge)
  const decoded=pose?.decode?pose.decode().catch(()=>{}):Promise.resolve()
  const font=document.fonts.load('720 48px Manrope').catch(()=>{})
  const limit=ms=>new Promise(resolve=>setTimeout(resolve,ms))
  Promise.all([Promise.race([decoded,limit(3200)]),Promise.race([font,limit(520)])])
   .then(()=>{if(!done)questionTimer=requestAnimationFrame(()=>{if(!done)questionTimer=requestAnimationFrame(ask)})})
 }else if(stage){
  readyTimer=setTimeout(ask,1050)
  on(arms,'error',ask,{once:true})
 }else Promise.race([document.fonts.ready,new Promise(ok=>setTimeout(ok,310))]).then(ask)
}

// Staggered white-home conveyor. The native text and camera clock stay in charge.
const mountStepBelts=(()=>{
const sat=x=>Math.max(0,Math.min(1,x)), mix=(a,b,t)=>a+(b-a)*t
const span=(t,a,b)=>sat((t-a)/(b-a))
const ease=x=>x*x*(3-2*x), s=(t,a,b)=>ease(span(t,a,b))
const out=(t,a,b)=>1-(1-span(t,a,b))**4
const profiles=[
 {ratio:16/9,sw:1920,sh:1080,tile:550,step:330,gap:10,rows:[[34,344],[736,1046]],fill:.934,grid:1},
 {ratio:.75,sw:1080,sh:1440,tile:697.5,step:472.5,gap:10.125,rows:[[56,448],[992,1384]],fill:.918,grid:.738},
 {ratio:6/13,sw:1080,sh:2340,tile:720,step:520.3125,gap:11.25,rows:[[0,820],[1520,2340]],fill:1,grid:1}
]
const choose=(w,h)=>w/h<.62?2:w/h<1.12?1:0
function cardAspect(src){return src.videoWidth?choose(src.videoWidth,src.videoHeight):choose(src.width,src.height)}
const cache=new WeakMap()
function paint(g,src,t){
 const w=g.canvas.width,h=g.canvas.height,cx=w/2,cy=h/2,ar=w/h,mobile=ar<1.12
 const u=Math.min(w/1500,h/860)*(mobile?1.5:1)
 const p=profiles[cardAspect(src)],vw=src.videoWidth||src.width,vh=src.videoHeight||src.height
 const a=1-s(t,6.34,7.18)
 const shape=(x,y,W,H,color)=>{g.fillStyle=color;g.fillRect(x,y,W,H)}
 function alpha(b,fn){
  if(b<=.0001)return
  g.save();g.globalAlpha*=sat(b);fn();g.restore()
 }

 function rectGrad(x,y,W,H,colors,vertical=false){
  const grad=g.createLinearGradient(x,y,vertical?x:x+W,vertical?y+H:y)
  colors.forEach(([i,c])=>grad.addColorStop(i,c));shape(x,y,W,H,grad)
 }
 function paper(top='#fbfcfe',middle='#e8eff7',bottom='#f5f9fd'){
  rectGrad(0,0,w,h,[[0,top],[.59,middle],[1,bottom]],true)
  const r=g.createRadialGradient(w*.24,h*.45,0,w*.24,h*.45,w*.73)
  r.addColorStop(0,'#ffffffa0');r.addColorStop(1,'#ffffff00');shape(0,0,w,h,r)
 }
 // Match the original film crop before the native grid opens.
 const scaleAt=v=>Math.max(1,Math.min(1.29,p.ratio/ar/v))
 const lens=scaleAt(p.fill)
 const nativeW=w*lens,nativeH=nativeW/p.ratio
 function original(){
  shape(0,0,w,h,'#f6f8fc')
  g.drawImage(src,cx-nativeW/2,cy-nativeH/2,nativeW,nativeH)
 }
 g.save()
 g.imageSmoothingEnabled=true
 if(t>=7.18){original();g.restore();return}
 // Upload each active video once, even when split across many apertures.
 let frame=src
 if(src.videoWidth){
  let store=cache.get(g)
  if(!store){
   const c=document.createElement('canvas')
   store={c,ct:c.getContext('2d',{alpha:false})}
   cache.set(g,store)
  }
  if(store.c.width!==vw||store.c.height!==vh){store.c.width=vw;store.c.height=vh}
  store.ct.drawImage(src,0,0,vw,vh);frame=store.c
 }
 function row(i){
  const dir=i?1:-1,[v0,v1]=p.rows[i],rawH=v1-v0
  const dy=(v0+v1)/2/p.sh
  return {i,dir,rawH,sy:vh*v0/p.sh,sh:vh*rawH/p.sh,
   nativeY:cy+nativeH*(dy-.5),nativeB:nativeH*rawH/p.sh}
 }
 const rows=[row(0),row(1)]

 // The captured strips are periodic. Track each real moving image in
 // source coordinates, never replace its robot motion or reverse time.
 const pitch=p.tile+p.gap, rem=Math.max(0,7.44-t)
 const distance=(rem<.86?rem*rem/1.72:rem-.43)*p.step/pitch
 const nativePitch=nativeW*pitch/p.sw
 const tileRatio=p.tile/pitch
 function cells(r,callback){
  for(let j=0;j<8;j++){
   const q=((j+10.5-r.dir*distance)%8)-4
   const center=p.sw*.5+q*pitch
   if(center+p.tile/2<=0||center-p.tile/2>=p.sw)continue
   const left=center-p.tile*.5, right=center+p.tile*.5
   const inset=2.6*a
   const sx=Math.max(0,left+inset)*vw/p.sw,ex=Math.min(p.sw,right-inset)*vw/p.sw
   if(ex-sx<2)continue
   callback({q,j,mid:center*vw/p.sw,sx,ex,sy:r.sy+1.45*a,sh:r.sh-2.9*a,sw:(p.tile-2*inset)*vw/p.sw})
  }
 }
 // A cover crop keeps screws, trays and arms at their native proportions.
 // When a panel leaves the recorded view, keep the partial crop registered.
 function photo(c,x,y,W,H){
  if(x>=w||x+W<=0||y>=h||y+H<=0||W<=0||H<=0)return
  const scale=Math.max(W/c.sw,H/c.sh)
  const S=W/scale,T=H/scale
  const start=c.mid-S/2
  const l=Math.max(c.sx,start),r=Math.min(c.ex,start+S)
  if(r<=l)return
  g.drawImage(frame,l,c.sy+(c.sh-T)/2,r-l,T,x+(l-start)*scale,y,(r-l)*scale,H)
 }

 // Alternate the high and low carriers during the native line change.
 function steps(){
  for(const r of rows){
   const stride=mix(nativePitch,Math.max(nativePitch*.94,w*(mobile?.72:.304)),a)
   cells(r,c=>{
    const d=r.dir,offset=(d<0?c.q:-c.q)
    const tall=(c.j%2===r.i?1:-1)
    const beat=.12*offset
    const swap=s(t,2.81+beat,3.49+beat)
    const shift=.5+.5*Math.sin(t*2.37+c.j*2.04+r.i*1.52)
    const lift=(.271+.014*shift+.054*tall*(1-2*swap))
    const reveal=out(t,.007+Math.max(0,offset+.9)*.068,.755+Math.max(0,offset+.9)*.075)
    const H=mix(r.nativeB,h*(lift-.11*(1-reveal)),a)
    const W=stride*mix(tileRatio,.956,a)
    const x=cx+c.q*stride-W/2
    const y=mix(r.nativeY,cy+d*(cy-H/2),a)-H/2
    if(x+W<0||x>w)return
    g.save()
    const R=Math.min(18*u,W*.052)*a
    g.beginPath();g.roundRect(x,y,W,H,d<0?[0,0,R,R]:[R,R,0,0]);g.clip()
    photo(c,x,y,W,H)
    g.restore()
   })
  }
 }


 paper('#ecf2fa','#fbfdff','#e6eff8')
 steps()
 // The camera and all four strip edges coincide before releasing the layer.
 alpha(s(t,7.085,7.18),original)
 g.restore()
}
 return (film,plate,signal)=>{
  const canvas=document.createElement('canvas')
  canvas.className='stepBelts'
  canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none'
  canvas.hidden=true
  canvas.setAttribute('aria-hidden','true')
  const g=canvas.getContext('2d',{alpha:false})
  if(!g||typeof g.roundRect!=='function')return
  plate.insertBefore(canvas,plate.querySelector('.liveStatement'))
  let req=0,closed=false,prev=-1
  const callbacks=typeof film.requestVideoFrameCallback==='function'
  function resize(){
   const w=plate.clientWidth,h=plate.clientHeight
   if(!w||!h)return
   const scale=Math.min(devicePixelRatio||1,2160/Math.max(w,h),2)
   canvas.width=Math.round(w*scale)
   canvas.height=Math.round(h*scale)
   prev=-1
   if(film.readyState>=2)render(film.currentTime)
  }
  const obs=new ResizeObserver(resize)
  function close(){
   if(closed)return
   closed=true
   if(callbacks)film.cancelVideoFrameCallback(req)
   else cancelAnimationFrame(req)
   obs.disconnect()
   film.removeEventListener('timeupdate',release)
   film.removeEventListener('loadeddata',first)
   signal.removeEventListener('abort',close)
   canvas.remove()
   canvas.width=canvas.height=1
  }
  function release(){if(film.currentTime>=7.2)close()}
  function render(t){
   if(closed||!plate.isConnected||t>=7.18){close();return}
   if(film.readyState<2||!film.videoWidth||t===prev)return
   prev=t
   paint(g,film,t)
   canvas.hidden=false
  }
  function first(){render(film.currentTime)}
  function next(now,data){
   render(data?.mediaTime??film.currentTime)
   if(!closed)queue()
  }
  function queue(){req=callbacks?film.requestVideoFrameCallback(next):requestAnimationFrame(next)}
  signal.addEventListener('abort',close,{once:true})
  film.addEventListener('timeupdate',release)
  film.addEventListener('loadeddata',first,{once:true})
  obs.observe(plate)
  resize()
  if(!closed)queue()
 }
})()
