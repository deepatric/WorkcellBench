/* Centered hand-off cover and projected factory tour. */
function relayCover(){
 const stage=document.documentElement.dataset.opening==='live'
 const quality=innerWidth<=680?'mobile':compactScreen()?'compact':'wide'
 const src=stage?'handoff-120-'+quality:compactScreen()?'assets/english/relay-light':'assets/relay'
 return `<div class="handoff">
   <div class="relayIntro" lang="en">
    <h1><img class="titleMark" src="${markPath()}" alt=""><span class="titleWord">WorkcellBench</span></h1>
    <p>Robot productivity in dynamic workcells.</p>
   </div>
   <div class="bridge">
    <video id="robot" aria-label="Two PiPER arms pass a workpiece left to right, then right to left." data-src="${src}.webm" data-fallback="assets/english/relay-60-${quality}.webm" data-poster="${stage||compactScreen()?src+'.webp':src+'-still.png'}" preload="none" playsinline muted loop disablepictureinpicture></video>
   </div>
   <div class="relayFoot">
    <div class="entryLinks">${jump('aisle','Walk the aisle','go')}${jump('factory','Factory floor','box')}</div>
   </div>
  </div>`
}
let factoryAbort=null,factoryResize=null
const tour={group:'*',selected:'',labels:true,zoom:1,cx:.5,cy:.5}
function unmountFactory(){
 factoryAbort?.abort();factoryAbort=null
 factoryResize?.disconnect();factoryResize=null
}
const tool=(name,label,icon)=>`<button type="button" data-tool="${name}" aria-label="${label}" title="${label}">${ic(icon,17)}</button>`
const portraitHall=()=>matchMedia('(max-aspect-ratio: 1/1)').matches
function factoryPage(){
 const m=groups()
 return `<div id="factoryHall">
  <div class="hallHead">
   <a href="#cover" class="hallHome">${logo()}</a>
   <h1>Factory floor</h1>
   <div class="hallFilter" aria-label="Workcell family">
    ${m.map((t,i)=>`<button data-family="${abc[i]}" aria-pressed="${tour.group===abc[i]}">${t}</button>`).join('')}
   </div>
   <div class="hallRight">
    <a href="#list" class="hallGrid" title="All workcells">${ic('grid',17)}All workcells</a>
    <a class="hallExit" href="#cover" aria-label="Home" title="Home">${ic('cross',21)}</a></div>
  </div>
  <div class="factoryScene">
   <div class="viewport" tabindex="0" role="group" aria-label="Interactive factory. Use arrow keys to select a workcell.">
    <div class="ground">
     <picture><source media="(max-aspect-ratio:1/1)" srcset="assets/factory-narrow.webp"><img src="assets/factory.webp" alt="" draggable="false" class="plate"></picture>
     <div class="stations">
     ${CELLS.map(c=>{
       const [x,y,w,u,v]=FACTORY_MAP[c.id]
       return `<button class="station" data-station="${c.id}" aria-label="${c.id} ${local(c).title}" aria-pressed="false" style="left:${x*100}%;bottom:${(1-y)*100}%;width:${w*100}%;--label:${(v-y)/w*2368/4320*100}%;--dx:${(u-x)/w*100}%">
        <img class="machine" draggable="false" src="assets/cutouts/${c.id}.webp" alt="" decoding="async">
        <i class="focusMarks"></i>
        <span class="nameplate"><span>${c.id}</span><b>${local(c).title}</b></span>
       </button>`}).join('')}
     </div>
     <div class="wash"></div>
    </div>
   </div>
   <aside class="factoryInfo" hidden></aside>
  </div>
  <div class="hallFoot">
   <div class="hallTips">${ic('box',15)}<span>Drag to pan · Scroll to zoom · Select a workcell</span></div>
   <div class="hallControls">
    <button data-tool="out" aria-label="Zoom out">−</button>
    <button data-tool="fit" title="Fit floor">100%</button>
    <button data-tool="in" aria-label="Zoom in">+</button>
    ${tool('reset','Reset view','reset')}<i></i>
    ${tool('screen','Fullscreen','expand')}
   </div>
   <div class="hallOptions"><button data-tool="labels" aria-pressed="${tour.labels}"><i></i>Labels</button>${jump('list','Index','go')}</div>
  </div>
 </div>`
}
function infoCard(c){
 const d=local(c)
 return `<div class="infoTitle"><small>${c.id} / ${groupName(c)}</small>${tool('clear','Overview','cross')}</div>
  <h2>${d.title}</h2>
  <a class="infoClip" href="#poster/${c.id}" aria-label="View poster"><video muted loop playsinline autoplay disablepictureinpicture ${useStream()?'preload="auto"':`src="${tourClip(c)}"`} poster="${useStream()?stillFor(c,'main'):actionPath(c)+'.jpg'}"></video>${ic('go',20)}</a>
  <div class="infoMetric"><small>Evaluation target</small><b>${d.unit}</b></div>
  <p>${d.criterion}</p>
  <div class="infoButtons">${jump('poster/'+c.id,'Open poster','go','primary')}${tool('previous','Previous cell','left')}${tool('next','Next cell','right')}</div>`
}
function mountFactory(){
 const hall=$('#factoryHall')
 if(!hall)return
 const view=$('.viewport',hall),stage=$('.ground',view),info=$('.factoryInfo',hall),stations=$$('.station',view)
 const state=tour
 let map,r,portrait
 function register(){
  portrait=portraitHall();map=portrait?NARROW_MAP:FACTORY_MAP;r=portrait?9/16:4320/2368;stage.style.aspectRatio=String(r)
  stations.forEach(el=>{const [x,y,w,u,v]=map[el.dataset.station],css=el.style
   css.left=x*100+'%';css.bottom=(1-y)*100+'%';css.width=w*100+'%';css.setProperty('--dx',(u-x)/w*100+'%');css.setProperty('--label',(v-y)/w/r*100+'%')
  })
 }
 register()
 let width=1,height=1,z=1,left=0,top=0,fw=1,fh=1
 factoryAbort=new AbortController()
 const bind=(el,type,fn,opts={})=>el.addEventListener(type,fn,{signal:factoryAbort.signal,...opts})
 const bounded=(n,a,b)=>Math.min(b,Math.max(a,n))
 const allowed=()=>CELLS.filter(c=>state.group==='*'||c.group===state.group)
 function frame(snap=false){
  const w=view.clientWidth,h=view.clientHeight
  if(!w||!h)return
  const portraitView=portrait
  width=w;height=h
  fw=portraitView?Math.min(w*1.15,h*r*1.07):Math.min(w*1.06,h*r*1.082);fh=fw/r
  z=state.zoom
  const x=width/2-state.cx*fw*z,y=height/2-state.cy*fh*z
  const bound=(s,t,q)=>s<t?(t-s)/2:bounded(q,t-s,0)
  left=bound(fw*z,w,x);top=bound(fh*z,h,y)
  state.cx=(w/2-left)/(fw*z);state.cy=(h/2-top)/(fh*z)
  stage.classList.toggle('instant',snap)
  stage.style.width=(fw*z)+'px'
  stage.style.transform=`translate3d(${left}px,${top}px,0)`
  stage.style.setProperty('--inv',1)
  stage.style.setProperty('--ratio',Math.min(1.25,Math.max(portrait?.81:.70,fw*z/(portrait?660:1260))))
  $('[data-tool=fit]',hall).textContent=Math.round(z*100)+'%'
  $('[data-tool=out]',hall).disabled=z<=1
  $('[data-tool=in]',hall).disabled=z>=5
  view.classList.toggle('pannable',z>1)
 }
 function focus(){
  if(state.selected){
   const [x,y,w]=map[state.selected]
   const vh=view.clientHeight,vw=view.clientWidth,base=portrait?Math.min(vw*1.15,vh*r*1.07):Math.min(vw*1.06,vh*r*1.082)
   state.cx=x;state.cy=y-w*.36*r
   state.zoom=bounded(Math.min(vw*(portrait?.73:.55),vh*.85,650)/(base*w),1.6,5)
  }else{state.zoom=1;state.cx=.5;state.cy=.5}
 }
 function zoom(factor,x=width/2,y=height/2,instant=false){
  const next=bounded(z*factor,1,5),u=(x-left)/(fw*z),v=(y-top)/(fh*z)
  state.cx=u+(width/2-x)/(fw*next);state.cy=v+(height/2-y)/(fh*next)
  state.zoom=next;frame(instant)
 }
 function display(snap=false){
  const current=cell(state.selected)
  hall.classList.toggle('selected',!!current)
  info.hidden=!current
  info.innerHTML=current?infoCard(current):''
  if(current&&useStream())clipBank.apply($('.infoClip video',info),clipBank.main(current.id),tourClip(current))
  if(current){
   const [x,y,w]=map[current.id]
   stage.style.setProperty('--aimX',100*x+'%')
   stage.style.setProperty('--aimY',100*(y-w*.36*r)+'%')
   stage.style.setProperty('--beam',w*100+'%');stage.style.setProperty('--beamY',w*r*.91*100+'%')
  }
  const valid=new Set(allowed().map(c=>c.id))
  for(const el of stations){
   const active=!!current&&el.dataset.station===current.id,enabled=valid.has(el.dataset.station)
   el.classList.toggle('dim',!enabled)
   el.setAttribute('aria-pressed',String(active))
   el.disabled=!enabled
  }
  $$('[data-family]',hall).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.family===state.group)))
  hall.classList.toggle('filtered',state.group!=='*')
  hall.classList.toggle('noLabels',!state.labels)
  focus();frame(snap)
 }
 function select(id){
  if(id&&state.selected===id){go('poster/'+id);return}
  state.selected=id;display()
 }
 function step(k){
  const a=allowed(),idx=a.findIndex(c=>c.id===state.selected)
  if(idx!==-1&&(a.length===1||k%a.length===0))return
  select(a[(idx<0?0:idx+k+a.length)%a.length].id)
 }
 function overview(){state.selected='';display()}
 let ignoreUntil=0
 const pointers=new Map()
 let start,dragged=false
 bind(view,'pointerdown',e=>{
  if(e.button!==0)return
  pointers.set(e.pointerId,[e.clientX,e.clientY])
  if(pointers.size===1){dragged=false;start=[e.clientX,e.clientY,state.cx,state.cy]}
  else{dragged=true;start=pinch()}
 })
 function pinch(){
  const [[x,y],[a,b]]=[...pointers.values()],r=view.getBoundingClientRect()
  return [Math.hypot(x-a,y-b),(x+a)/2-r.left,(y+b)/2-r.top]
 }
 bind(view,'pointermove',e=>{
  if(!pointers.has(e.pointerId))return
  pointers.set(e.pointerId,[e.clientX,e.clientY])
  if(pointers.size>1){
   const data=pinch()
   if(start[0]>0)zoom(data[0]/start[0],data[1],data[2],true)
   start=data;return
  }
  const dx=e.clientX-start[0],dy=e.clientY-start[1]
  if(!dragged&&Math.hypot(dx,dy)<6)return
  dragged=true;view.setPointerCapture(e.pointerId)
  state.cx=start[2]-dx/(fw*z);state.cy=start[3]-dy/(fh*z)
  view.classList.add('moving');frame(true)
 })
 function end(e){
  if(!pointers.delete(e.pointerId))return
  if(pointers.size===1)start=[...[...pointers.values()][0],state.cx,state.cy]
  if(dragged)ignoreUntil=performance.now()+290
  view.classList.remove('moving')
 }
 bind(window,'pointercancel',end);bind(window,'pointerup',end)
 bind(view,'wheel',e=>{
  e.preventDefault()
  const r=view.getBoundingClientRect()
  zoom(Math.exp(-bounded(e.deltaY*(e.deltaMode?18:1),-200,200)*.00165),e.clientX-r.left,e.clientY-r.top,true)
 },{passive:false})
 bind(hall,'click',e=>{
  const b=e.target.closest('button')
  if(!b){if(view.contains(e.target)&&performance.now()>ignoreUntil&&state.selected)overview();return}
  const d=b.dataset
  if(d.station){if(performance.now()>ignoreUntil)select(d.station);return}
  if(d.family){state.group=d.family;overview();b.scrollIntoView({inline:'center',block:'nearest',behavior:prefers.matches?'instant':'smooth'});return}
  switch(d.tool){
   case 'previous':step(-1);break
   case 'next':step(1);break
   case 'in':zoom(1.33);break
   case 'out':zoom(1/1.33);break
   case 'clear':case 'fit':case 'reset':overview();break
   case 'labels':state.labels=!state.labels;b.setAttribute('aria-pressed',String(state.labels));hall.classList.toggle('noLabels',!state.labels);break
   case 'screen':
    if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})
    else if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>{})
    break
  }
 })
 bind(document,'keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey)return
  switch(e.key){
   case 'Escape':if(document.fullscreenElement)return;if(state.selected||z>1)overview();else go('aisle');break
   case 'ArrowLeft':step(-1);break
   case 'ArrowRight':step(1);break
   case 'ArrowUp':step(portrait?-2:-4);break
   case 'ArrowDown':step(portrait?2:4);break
   case 'Enter':if(e.target===view&&state.selected)go('poster/'+state.selected);else return;break
   case '+':case '=':zoom(1.25);break
   case '-':zoom(.8);break
   case '0':overview();break
   default:return
  }
  e.preventDefault()
 })
 display(true)
 factoryResize=new ResizeObserver(()=>{
   if(portrait!==portraitHall()){register();display(true);return}
   if(view.clientWidth===width&&view.clientHeight===height)return
   if(state.selected)focus()
   frame(true)
 })
 factoryResize.observe(view)
}

function tourClip(c){return familyExamples.some(([id])=>id===c.id)?actionPath(c)+'.mp4':clipBank.main(c.id)}
