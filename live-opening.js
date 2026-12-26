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
 const portrait=innerWidth/innerHeight<.88,ratio=portrait?.75:16/9
 const stage=document.documentElement.dataset.opening==='live'
 // Keyframes use the exact frame numbers of the silent source. Only the
 // workcell imagery comes from the media stream. All text and timing are live.
 const cues=stage
  ?{length:1068,belts:432,grid:526,last:824,zoom:955,second:3420,exit:2710,close:6570,pulse:3000}
  :{length:1035,belts:623.4,grid:717,last:807.6,zoom:921.6,second:5290,exit:4450,close:9730,pulse:4780}
 const streaming=stage&&useStream()
 const file=streaming?'assets/stream/'+(portrait?'portrait':'stage')+'.mp4?v=2':'assets/english/'+(stage?'stage-':'flow-')+(portrait?'portrait':compactScreen()?'compact':'wide')+'.mp4'
 const punctuate=text=>stage?text.replace(/\./g,'<span class="period">.</span>'):text
 const pair=(a,b)=>`<span class="liveCut"><b>${punctuate(a)}</b></span> <span class="liveCut"><b>${punctuate(b)}</b></span>`
 const layer=document.createElement('div')
 layer.id='opening';layer.className='liveFilm';layer.dataset.phase='question'
 layer.innerHTML=`
  <div class="liveQuestion">${pair('How much can two arms','deliver in 20 minutes<em>?</em>')}</div>
  <div class="livePlate">
   <div class="liveProjection"><video muted playsinline preload="auto" disablepictureinpicture disableremoteplayback aria-label="Sixteen industrial workcells merge into four views, then one. The two arms form the WorkcellBench mark."></video></div>
   <div class="liveTint"></div>
   <div class="liveStatement">
    <strong>${pair('Long runs.','Changing conditions.')}</strong>
    <p>${pair('Two robot arms work together across','a range of industrial workcells.')}</p>
   </div>
   <div class="liveStatement">
    <strong>${pair('From actions','to products.')}</strong>
    <p>${pair('We measure productivity by how much','work passes inspection per unit of time.')}</p>
   </div>
   <div class="livePulse" aria-hidden="true"><i></i><b></b></div>
  </div>
  <img class="liveMark" src="assets/brand/mark.svg" alt="" hidden>`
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
 let camera=null,preload=0,stall=0,startY=null,done=false,launched=false,armed=false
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

 // Offload text positions and the camera to browser animation tracks. Only
 // transport events (seek, stall, tab visibility) need to resync the clock.
 function syncFilm(){
  if(layer.dataset.phase!=='film'||done)return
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
 function size(){
  if(layer.dataset.phase==='landing'){finish();return}
  const width=layer.clientWidth,height=layer.clientHeight
  if(!width||!height)return
  const fit=Math.min(width,height*ratio)
  projection.style.aspectRatio=String(ratio);projection.style.width=fit+'px'
  projection.dataset.edges=fit/ratio<height-1?'horizontal':fit<width-1?'vertical':'none'
  if(camera){camera.cancel();timeline.splice(timeline.indexOf(camera),1);camera=null}
  const fixed=!portrait&&width/height>=1.32&&width/height<=2.08
  const start=fixed?1:Math.max(1,height*ratio/fit)
  const end=stage||portrait||fixed?1:Math.min(1.48,Math.max(width,height*ratio)/fit)
  if(start!==1||end!==1){
   const key=(frame,k)=>({offset:frame/cues.length,transform:'scale('+k+')',easing:smooth})
   camera=motion(timeline,projection,[key(0,start),key(cues.belts,start),key(cues.grid,1),key(cues.last,1),key(cues.zoom,end),key(cues.length,end)],cues.length*1000/60,0,'linear')
   syncFilm()
  }
 }
 size();on(window,'resize',size)
 const fromBelow={opacity:0,transform:'translateY(104%)'},atRest={opacity:1,transform:'translateY(0)'},above={opacity:0,transform:'translateY(-104%)'}
 function compose(){
  if(composed||done)return
  composed=true
  if(!stage)motion(timeline,plate,[{opacity:0},{opacity:1}],310,0,smooth).onfinish=()=>{
   if(!done&&layer.dataset.phase==='film')arms.pause()
  }
  motion(timeline,$('.liveTint',layer),[{opacity:1},{opacity:0}],(cues.grid-cues.belts)*1000/60,cues.belts*1000/60,smooth)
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
 function guard(){
  clearTimeout(stall)
  if(!document.hidden)stall=setTimeout(finish,6500)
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
  on(film,'progress',()=>{
   if(film.buffered.length&&film.buffered.end(0)>=film.duration-.08)clipBank.setup()
  })
 }
 function prepare(){
  if(done||film.hasAttribute('src')||document.hidden)return
  firstRequest=performance.now()
  film.src=file
 }
 function play(){
  if(done||document.hidden||layer.dataset.phase!=='film')return
  guard();prepare()
  film.play().catch(()=>{if(!document.hidden&&!done)finish()})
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
 on(film,'playing',()=>{clearTimeout(stall);syncFilm()})
 on(film,'waiting',()=>{guard();syncFilm()})
 for(const ev of ['pause','ratechange','seeking','seeked'])on(film,ev,syncFilm)
 on(film,'ended',land)
 on(document,'visibilitychange',()=>{
  if(layer.dataset.phase==='film'){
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
