const unitViews=[
 {title:'One workcell, one order',summary:'A workcell combines robots, equipment and materials to fill an order. Here, two arms and a pad printer give five bear shells red noses.',
  notes:[
   ['Bear shells','The input bin holds unprinted shells in different orientations. The left arm must pick one and orient it for printing.'],
   ['Pad printer','The pad presses red ink onto the raised nose of a shell held in the fixture.'],
   ['Robot arms','The left arm loads the fixture. The right arm collects the printed shell once the pad retracts.'],
   ['Output bin','The right arm releases each printed shell into this bin. The order calls for five.']
  ]},
 {title:'One production cycle',summary:'The left arm positions a shell. The pad presses down, leaves a red nose and retracts. Only then can the right arm take the shell to the bin.',
  notes:[
   ['Pick','The left arm picks a shell from the input bin and turns it face up.'],
   ['Print','The pad descends onto the nose. The right arm has to wait for it to lift clear.'],
   ['Position','The left arm places the shell in the fixture with its nose directly under the pad.'],
   ['Deliver','The right arm grips the printed shell, moves it over the output bin and releases it.']
  ]},
 {title:'What counts as output?',summary:'One printed shell is in the bin. Four more will fill the order. Productivity is the number of accepted shells delivered per unit of time.',
  notes:[
   ['Input','Picking a shell moves the job forward. It earns no output credit on its own.'],
   ['Pad retracted','The pad has lifted clear of the shell. The right arm can now safely reach the fixture.'],
   ['Fixture','The fixture is empty again. A shell left here would not count, even with a perfectly printed nose.'],
   ['Delivered','This printed shell is in the output bin. It counts once toward the five required for the order.']
  ]}
]
function workcellConcept(){
 return `<div class="unitStage" data-view="0"><div class="conceptTitle">
  ${chapterMark(3)}
  <h2>Inside a workcell<span>.</span></h2>
  <a class="noseLink" href="#poster/A02"><b>A02</b> Bear nose pad printing ${ic('go',15)}</a>
  <div class="unitNarrative">
   <div class="unitRail" aria-hidden="true"><i></i></div>
   <h3 class="unitCaption"></h3>
   <p class="unitExplanation" aria-live="polite"></p>
  </div>
  <div class="noseDetail">
   <div class="nosePair">
    <figure><img src="nose-blank.webp" width="450" height="338" loading="lazy" alt="Bear shell with an unprinted nose"><figcaption>Unprinted</figcaption></figure>
    <i aria-hidden="true">→</i>
    <figure><img src="nose-red.webp" width="450" height="338" loading="lazy" alt="Bear shell with a red nose"><figcaption>Printed</figcaption></figure>
   </div>
   <div class="noseLive"><div><img src="nose-press.webp" alt="The nose after the printing pad lifts" loading="lazy"><canvas width="512" height="384" aria-hidden="true" hidden></canvas></div>
    <div><span>Pad detail</span><strong>Print</strong></div>
   </div>
   <div class="unitScore"><img src="nose-bin.webp" alt="One printed shell released into the output bin" loading="lazy">
    <div><strong><b>1</b> / 5</strong><span>Shells delivered</span><div class="noseTally" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div></div>
   </div>
  </div>
 </div>
 <div class="unitDiagram" data-view="0">
  <div class="unitModel"><div class="unitVisual">
   <img class="unitStill" loading="lazy" width="1152" height="648" src="nose-start.webp" alt="Two arms flank a pad printer, with unprinted bear shells on the left and an empty bin on the right.">
   <img class="unitResult" loading="lazy" width="1152" height="648" src="nose-finish.webp" alt="A printed shell in the right output bin." aria-hidden="true">
   <video class="unitLayer" id="unitProcess" muted playsinline loop preload="none" disablepictureinpicture disableremoteplayback aria-label="A02. The left arm loads a shell, the pad prints its nose and lifts, then the right arm delivers it."></video></div>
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
 const result=$('.unitResult',model),detail=$('.noseLive',stage)
 const inset=$('canvas',detail),brush=inset.getContext('2d')
 const nativeFrames=typeof movie.requestVideoFrameCallback==='function'
 let visibleFrame=false,requested=false,view=0,active=-1,geometry=[],request=null,lastPhase='',fallback=false
 let lastShot=null
 function eligible(){return view===1&&onStage.has('workcell')&&canShow()}
 function positionForTime(t){
  if(view!==1||!visibleFrame||movie.readyState<2)return
  let shot=noseShots[0]
  for(const candidate of noseShots)if(t>=candidate.at)shot=candidate
  // Follow the shaft just above the contact point, leaving the nose visible.
  if(shot.pin===1||lastShot?.pin===1){
   const extension=Math.max(0,Math.min(1,(t-5.42)/.43,(7.39-t)/.27))
   point(1,.50,.592+extension*.137)
  }
  if(shot!==lastShot){
   lastShot=shot
   phases(String(shot.pin))
   $('span',detail).textContent=shot.camera
   $('strong',detail).textContent=shot.name
  }
  if(brush){
   brush.drawImage(movie,...shot.rect,0,0,inset.width,inset.height)
   inset.hidden=false
  }
  if(loupe)paintLens()
 }
 function scheduleFrame(){
  if(request!==null||!eligible()||movie.paused)return
  request=nativeFrames?movie.requestVideoFrameCallback(didPaint):requestAnimationFrame(didPaint)
 }
 function didPaint(now,meta){
  request=null
  if(!eligible())return
  if(!movie.seeking&&movie.readyState>=2){
   visibleFrame=true
   diagram.classList.add('hasMotion')
   positionForTime(meta?.mediaTime??movie.currentTime)
  }
  scheduleFrame()
 }
 function rest(){
  if(request!==null){
   if(nativeFrames)movie.cancelVideoFrameCallback(request)
   else cancelAnimationFrame(request)
   request=null
  }
  movie.pause()
  if(view!==1){
   visibleFrame=false
   diagram.classList.remove('hasMotion')
   if(movie.readyState&&movie.currentTime>.01)movie.currentTime=0
   phases('')
   lastShot=null
   inset.hidden=true
   $('span',detail).textContent='Pad detail'
   $('strong',detail).textContent='Print'
  }
 }
 function refresh(){
  if(onStage.has('workcell')&&canShow()&&!requested&&(view===1||!navigator.connection?.saveData)){
   requested=true
   movie.muted=true
   movie.preload='auto'
   movie.src='nose-cycle.mp4'
  }
  if(!eligible()){rest();return}
  if(movie.paused&&!fallback)movie.play().then(scheduleFrame).catch(e=>{
   if(e.name!=='AbortError'&&eligible())fallback=true
  })
  else scheduleFrame()
 }
 movie.addEventListener('playing',scheduleFrame)
 movie.addEventListener('timeupdate',()=>{
  if(eligible()&&!movie.paused&&!visibleFrame&&movie.currentTime>0&&movie.readyState>=2){
   visibleFrame=true
   diagram.classList.add('hasMotion')
   positionForTime(movie.currentTime)
  }
 })
 stage.addEventListener('pointerup',()=>{if(eligible()&&fallback){fallback=false;refresh()}})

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
  for(const [i,pos]of noseStations[view].entries())point(i,...pos)
  positionForTime(movie.currentTime)
 }
 // The magnifier samples the displayed source. It never seeks or starts
 // another video, and only draws while the pointer is held down.
 let loupe=null,ctx=null
 function paintLens(){
  const source=visibleFrame?movie:view===2&&result.naturalWidth?result:idle
  if(!loupe||!ctx||(source===idle&&!idle.naturalWidth))return
  const {w,h,u,v}=loupe
  ctx.clearRect(0,0,lens.width,lens.height)
  ctx.drawImage(source,...(visibleFrame?[0,90,1152,648]:[0,0,source.naturalWidth,source.naturalHeight]),lens.width/2-w*u,lens.height/2-h*v,w,h)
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
  idle.setAttribute('aria-hidden',String(n!==0))
  result.setAttribute('aria-hidden',String(n!==2))
  movie.setAttribute('aria-hidden',String(n!==1))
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
