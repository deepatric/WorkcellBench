// The inspection cell is one example. The acceptance rule belongs to the job.
const unitViews=[
 {title:'The unit of evaluation',summary:'A workcell is a production unit with a shared goal, a set of resources and rules for accepting the result.',
  notes:[
   ['Robot arms','Two arms share one production goal. The left arm loads parts and the right arm delivers those that pass inspection.'],
   ['Equipment','The fixture positions each part under a movable inspection head.'],
   ['Materials','The input conveyor supplies parts as the cell runs. The arms work through a continuous stream.'],
   ['Output','The output conveyor receives parts that have passed inspection.']
  ]},
 {title:'One continuous process',summary:'The right arm delivers a part inspected earlier. Once both arms clear the fixture, the next part advances and the scanner descends.',
  notes:[
   ['Load','The left arm loads a fresh part while the right arm handles an earlier one.'],
   ['Unload','The right arm can deliver this part because it passed inspection in an earlier cycle.'],
   ['Advance','The fixture waits for both grippers to clear before moving the next part under the inspection head.'],
   ['Inspect','The head lowers, scans the stationary part and rises. A green light means the part is ready for delivery.']
  ]},
 {title:'Measuring productivity',summary:'We measure productivity as accepted output per unit of time. Here, a part must pass inspection and reach the output belt.',
  notes:[
   ['Inspection','The camera checks that the insert is seated correctly. Passing this check alone earns no output credit.'],
   ['Delivery','The right arm must release the inspected part onto the output belt before time runs out.'],
   ['In progress','This part is still in the fixture. Even a successful inspection leaves one step to go.'],
   ['Accepted output','This part passed inspection and reached the output belt on time. It counts once, regardless of how many actions it took.']
  ]}
]
function workcellConcept(){
 return `<div class="unitStage" data-view="0"><div class="conceptTitle">
  ${chapterMark(3)}
  <h2>Inside a workcell<span>.</span></h2>
  <div class="unitNarrative">
   <div class="unitRail" aria-hidden="true"><i></i></div>
   <h3 class="unitCaption"></h3>
   <p class="unitExplanation" aria-live="polite"></p>
  </div>
  <div class="unitScore"><span>Passed</span><span>Delivered</span><strong><b>+1</b> accepted unit</strong></div>
 </div>
 <div class="unitDiagram" data-view="0">
  <div class="unitModel"><div class="unitVisual"><img class="unitStill" loading="lazy" decoding="sync" src="unit-idle.webp" width="2592" height="1440" alt="Two robot arms beside an inspection fixture, with incoming parts on the left and finished units on the right.">
   <video class="unitLayer" id="unitProcess" muted playsinline loop preload="none" disablepictureinpicture disableremoteplayback aria-label="The two arms clear the fixture. A part advances and the inspection head lowers, scans the part, then rises."></video></div>
   <svg viewBox="0 0 1000 556" aria-hidden="true" preserveAspectRatio="none">
   <g class="unitFlow"><path d="M124 331L271 352Q322 348 379 266L494 306L637 325Q693 368 856 380" /></g>
   <g class="unitAccept"><path d="M755 318l17 18 28-41"/></g>
   </svg>
  </div>
  <svg class="unitLeads" viewBox="0 0 1400 600" aria-hidden="true" preserveAspectRatio="none">
   ${unitViews[0].notes.map((_,i)=>`<g data-pin="${i}"><path/><g class="target"><circle class="aura" r="8"/><circle class="center" r="3.8"/><circle class="hit" r="19"/></g></g>`).join('')}
  </svg>
  ${unitViews[0].notes.map((n,i)=>`<button class="unitNote part${i}" type="button" data-unit="${i}" aria-pressed="false"><span>${n[0]}</span></button>`).join('')}
  <canvas class="unitLens" aria-hidden="true" width="360" height="360" hidden></canvas>
 </div>
 </div>`
}
const conceptRoutes=['workcell','process','acceptance']
const conceptRoute=()=>conceptRoutes[Number($('.unitDiagram')?.dataset.view)]||'workcell'
// Preserve older deep links without giving the reader a stage selector.
function conceptScrollOffset(step){
 const distance=$('#workcell').offsetHeight-$('.unitStage').offsetHeight
 return Math.max(0,distance)*[0,.55,.91][step]
}
let syncConceptPlayback=()=>{}
function initConcept(){
 const diagram=$('.unitDiagram'),model=$('.unitModel'),path=$('.unitLeads'),copy=$('.unitExplanation')
 const section=$('#workcell'),stage=$('.unitStage'),caption=$('.unitCaption',stage),rail=$('.unitRail i')
 const lens=$('.unitLens'),idle=$('img',model),parts=$$('.unitNote'),movie=$('#unitProcess')
 // Offset the marker to the rim of the head so the two status lights stay visible.
 const sensor=frame=>[frame[4]+.032,frame[5]+.012]
 const first=unitTrack[0]
 const coords=[
  [[.248,.103],sensor(first),[.1919,.6017],[.785,.655]],
  [first.slice(0,2),first.slice(2,4),[.402,.619],sensor(first)],
  [[first[4]-.032,first[5]+.012],first.slice(2,4),[.495,.561],[.785,.655]]
 ]
 const visual=$('.unitVisual',model)
 const ready=()=>visual.classList.add('ready')
 if(idle.complete&&idle.naturalWidth)ready()
 else idle.addEventListener('load',ready,{once:true})
 let picture=null,frameSource='',startedAt=0,switchTimer=0
 const nativeFrames=typeof movie.requestVideoFrameCallback==='function'
 let view=0,active=-1,geometry=[],request=null,requested=false,failed=false,visibleFrame=false,lastPhase=''
 const pins=parts.map((b,i)=>{
  const group=$('[data-pin="'+i+'"]',path)
  return {group,leader:$('path',group),target:$('.target',group)}
 })
 function point(i,u,v){
  const ref=geometry[i]
  if(!ref)return
  const {x0,y0,ox,oy,w,h}=ref
  const x=ox+u*w,y=oy+v*h
  const mid=`${x0} ${y0+(y-y0)*.35}`
  pins[i].leader.setAttribute('d',`M${x0} ${y0} L${mid} L${x} ${y}`)
  pins[i].target.setAttribute('transform',`translate(${x} ${y})`)
 }
 function phases(key){
  if(key===lastPhase)return
  lastPhase=key
  for(const [i,b]of parts.entries()){
   const live=key.includes(String(i))
   b.classList.toggle('currentStep',live)
   pins[i].group.classList.toggle('currentStep',live)
  }
 }
 // The grippers and the inspection marker share the rendered frame clock.
 // Read the scan and pass cues from the same 6 s cycle as the renderer.
 function positionForTime(time){
  if(view!==1||!visibleFrame||!geometry.length)return
  const progress=time/(picture?6:movie.duration||6)
  const frame=unitTrack[Math.round(progress*unitTrack.length)%unitTrack.length]
  point(0,frame[0],frame[1])
  point(1,frame[2],frame[3])
  point(3,...sensor(frame))
  const t=progress*6
  const check=t<3.76?'idle':t<4.23?'lowering':t<4.93?'scanning':'passed'
  if(diagram.dataset.check!==check)diagram.dataset.check=check
  phases((t<1.73||t>=5.72?'0':'')+(t>=.57&&t<2.65?'1':'')+(t>=2.31&&t<3.75?'2':'')+(t>=3.76?'3':''))
 }
 function leadLines(){
  const box=diagram.getBoundingClientRect(),target=model.getBoundingClientRect()
  if(!box.width||!target.height)return
  geometry=parts.map((button,i)=>{
   const b=button.getBoundingClientRect()
   return {
    x0:b.left+b.width/2-box.left,
    y0:(i<2?b.bottom:b.top)-box.top,
    ox:target.left-box.left,oy:target.top-box.top,w:target.width,h:target.height
   }
  })
  path.setAttribute('viewBox',`0 0 ${box.width} ${box.height}`)
  for(const [i,pos]of coords[view].entries())point(i,...pos)
  positionForTime(picture?(performance.now()-startedAt)/1000%6:movie.currentTime)
 }
 function eligible(){
  return view===1&&onStage.has('workcell')&&canShow()&&!failed
 }
 // Keep an opaque contribution from the still until a decoded frame is
 // on the compositor. The shadow and the labels stay outside this blend.
 function changeLayer(show){
  if(visibleFrame===show)return
  visibleFrame=show
  cancelAnimationFrame(switchTimer)
  visual.classList.add('blending')
  diagram.classList.toggle('hasMotion',show)
  const settle=()=>{
   if(show!==visibleFrame)return
   const opacity=Number(getComputedStyle(idle).opacity)
   if(show?opacity>.01:opacity<.99){
    switchTimer=requestAnimationFrame(settle)
    return
   }
   visual.classList.remove('blending')
   if(visibleFrame||view===1)return
   if(picture){
    picture.removeAttribute('src')
    startedAt=0
   }else if(movie.readyState>=1&&movie.currentTime>.01)movie.currentTime=0
  }
  switchTimer=requestAnimationFrame(settle)
 }
 function scheduleFrame(){
  if(request!==null||!eligible()||(picture?!startedAt:movie.paused))return
  request=nativeFrames&&!picture?movie.requestVideoFrameCallback(didPaint):requestAnimationFrame(didPaint)
 }
 function didPaint(now,meta){
  request=null
  if(!eligible())return
  const time=picture?Math.max(0,now-startedAt)/1000%6:meta?.mediaTime??movie.currentTime
  // Cover the loop seek with the matching rest pose while the video
  // decoder queues the first sample of the new cycle.
  if(!picture&&movie.duration-time<.15)changeLayer(false)
  else if(picture||movie.readyState>=2&&!movie.seeking)changeLayer(true)
  positionForTime(time)
  if(loupe)paintLens()
  scheduleFrame()
 }
 function rest(){
  if(request!==null){
   if(nativeFrames&&!picture)movie.cancelVideoFrameCallback(request)
   else cancelAnimationFrame(request)
   request=null
  }
  if(!movie.paused)movie.pause()
  if(view!==1||failed){
   changeLayer(false)
   delete diagram.dataset.check
   phases('')
  }
 }
 function useFrames(){
  if(picture)return
  rest()
  movie.style.display='none'
  picture=new Image()
  picture.className='unitLayer'
  picture.alt=''
  picture.decoding='async'
  picture.onload=()=>{
   if(!picture.hasAttribute('src')||!picture.naturalWidth)return
   startedAt=performance.now()
   scheduleFrame()
  }
  picture.onerror=()=>{
   if(!picture.hasAttribute('src'))return
   failed=true
   diagram.classList.add('motionUnavailable')
   rest()
  }
  visual.append(picture)
  // Keep one compressed copy across scroll passes. Remounting the image
  // restarts frame zero together with the inspection markers.
  const src='unit-motion.webp'
  if(location.protocol==='file:'){frameSource=src;return}
  fetch(src,{cache:'force-cache'}).then(r=>{
   if(!r.ok)throw Error('Motion not available')
   return r.blob()
  }).then(blob=>URL.createObjectURL(blob)).catch(()=>src).then(url=>{
   frameSource=url
   if(eligible())refresh()
  })
 }
 function refresh(){
  const nearby=onStage.has('workcell')&&canShow()
  if(nearby&&!requested&&!failed&&(view===1||!navigator.connection?.saveData)){
   requested=true
   if(useImageAlpha)useFrames()
   else{
    movie.preload='auto'
    movie.src='unit-process.webm'
   }
  }
  if(!eligible()){rest();return}
  if(picture){
   if(frameSource&&!picture.hasAttribute('src'))picture.src=frameSource
   scheduleFrame()
  }else if(movie.paused)movie.play().then(scheduleFrame).catch(e=>{
   if(e.name!=='AbortError'&&eligible()){useFrames();refresh()}
  })
  else scheduleFrame()
 }
 movie.addEventListener('playing',scheduleFrame)
 movie.addEventListener('error',()=>{useFrames();refresh();leadLines()})
 // The magnifier samples the displayed source. It never seeks or starts
 // another video, and only draws while the pointer is held down.
 let loupe=null,ctx=null
 function paintLens(){
  const source=visibleFrame?(picture||movie):idle
  if(!loupe||!ctx||(source===idle&&!idle.naturalWidth))return
  const {w,h,u,v}=loupe
  ctx.clearRect(0,0,lens.width,lens.height)
  ctx.drawImage(source,lens.width/2-w*u,lens.height/2-h*v,w,h)
 }
 function moveLens(e){
  if(!loupe||loupe.id!==e.pointerId)return
  const {box,parent,radius}=loupe
  const x=Math.min(box.right,Math.max(box.left,e.clientX))
  const y=Math.min(box.bottom,Math.max(box.top,e.clientY))
  loupe.u=(x-box.left)/box.width
  loupe.v=(y-box.top)/box.height
  const left=Math.max(radius,Math.min(parent.width-radius,x-parent.left))
  lens.style.transform='translate3d('+(left-radius)+'px,'+(y-parent.top-radius)+'px,0)'
  paintLens()
 }
 function closeLens(){
  if(!loupe)return
  const id=loupe.id
  loupe=null
  lens.hidden=true
  model.classList.remove('inspecting')
  if(model.hasPointerCapture(id))model.releasePointerCapture(id)
 }
 model.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0||e.pointerType==='touch')return
  annotate(-1)
  ctx??=lens.getContext('2d')
  if(!ctx)return
  model.setPointerCapture(e.pointerId)
  lens.hidden=false
  model.classList.add('inspecting')
  const box=model.getBoundingClientRect(),scale=2.1*lens.width/lens.clientWidth
  loupe={id:e.pointerId,box,parent:diagram.getBoundingClientRect(),radius:lens.offsetWidth/2,w:box.width*scale,h:box.height*scale}
  moveLens(e)
 })
 model.addEventListener('pointermove',moveLens)
 for(const type of ['pointercancel','pointerup','lostpointercapture'])model.addEventListener(type,closeLens)
 window.addEventListener('blur',closeLens)
 // Hover previews a note. A click keeps it in place throughout the same step.
 function annotate(index,preview=false){
  if(!preview)active=index
  const info=unitViews[view]
  for(const [i,b] of parts.entries()){
   b.setAttribute('aria-pressed',String(i===active))
   pins[i].group.classList.toggle('lit',index===i)
  }
  copy.textContent=index<0?info.summary:info.notes[index][1]
 }
 for(const [i,b] of parts.entries()){
  b.onclick=()=>annotate(i===active?-1:i)
  const spot=$('.hit',pins[i].group)
  spot.onclick=()=>b.click()
  for(const node of [b,spot]){
   node.onpointerenter=e=>{if(e.pointerType==='mouse'&&!e.buttons)annotate(i,true)}
   node.onpointerleave=()=>annotate(active,true)
  }
 }
 stage.addEventListener('click',e=>{if(!e.target.closest('.unitNote,[data-pin]'))annotate(-1)})
 window.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&onStage.has('workcell')){closeLens();annotate(-1)}
 })
 function setStep(n){
  closeLens()
  view=n
  const info=unitViews[n]
  diagram.dataset.view=stage.dataset.view=String(n)
  caption.textContent=info.title
  parts.forEach((b,i)=>{$('span',b).textContent=info.notes[i][0]})
  annotate(-1)
  refresh()
  leadLines()
 }
 // Pin with CSS only. The first cycle starts when the lower viewport
 // edge passes the midpoint of the chapter. Native scroll works both ways.
 let distance=1,edge=0,start=0,scheduled=0
 function measure(){
  edge=parseFloat(getComputedStyle(stage).top)||0
  distance=Math.max(1,section.offsetHeight-stage.offsetHeight)
  start=Math.max(.22,(distance-stage.offsetHeight)/(2*distance))
 }
 function readScroll(){
  scheduled=0
  if(!onStage.has('workcell')||!canShow())return
  const progress=Math.min(1,Math.max(0,(edge-section.getBoundingClientRect().top)/distance))
  const next=progress<start?0:progress<.79?1:2
  rail.style.transform='scaleX('+Math.min(1,progress/.79)+')'
  if(view!==next)setStep(next)
 }
 window.addEventListener('scroll',()=>{
  if(loupe)closeLens()
  if(onStage.has('workcell')&&!scheduled)scheduled=requestAnimationFrame(readScroll)
 },{passive:true})
 syncConceptPlayback=()=>{
  if(!canShow()||!onStage.has('workcell'))closeLens()
  else{measure();readScroll()}
  refresh()
 }
 function resize(){
  closeLens()
  measure()
  readScroll()
  leadLines()
 }
 setStep(0)
 const ro=new ResizeObserver(resize)
 for(const n of [section,stage,diagram,model])ro.observe(n)
 document.fonts.ready.then(resize)
}
