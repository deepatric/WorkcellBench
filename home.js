const prefers=matchMedia('(prefers-reduced-motion:reduce)')
// The steel study retains its task examples and the downtime comparison.
const showCases=document.documentElement.dataset.skin!=='white'
const menuNames=()=>({cover:'Home',research:'Research',overview:'Task families',workcell:'Inside a workcell',film:'Film',...(showCases?{challenge:'Cable production'}:{}),aisle:'Walkthrough',metrics:'Why WorkcellBench?',models:'Models',citation:'Citation'})
const chapters=[
 ['research','Research',[['research','Paper'],['film','Project film'],['metrics','Why WorkcellBench?'],...(showCases?[['challenge','Production downtime']]:[])]],
 ['list','Workcells',[['list','All workcells'],['overview','Task families'],['workcell','Inside a workcell'],['aisle','Walkthrough']]],
 ['models','Leaderboard',[['models','Model comparison'],['bench','Dashboard']]],
 ['citation','Citation',[['citation','Cite WorkcellBench']]]
]
const categoryFor=h=>['cell','poster'].includes(h.split('/')[0])?'list':chapters.find(([,,children])=>children.some(([id])=>id===h.split('/')[0]))?.[0]
const markPath=()=>document.documentElement.dataset.skin==='white'?'mark-ink.svg':'assets/brand/mark.svg'
const logo=()=>`<span class="brand"><img src="${markPath()}" alt="">WorkcellBench</span>`
const chapterNames=['Why WorkcellBench?','Diverse Industrial Scenarios','A Unified Workcell Definition','Walkthrough','Leaderboard','Citation']
const chapterMark=n=>`<div class="overline chapterMark"><span>${String(n).padStart(2,'0')}</span> ${chapterNames[n-1]}</div>`
const jump=(id,label,icon='go',cl='link')=>`<a class="${cl}" href="#${id}">${label}${ic(icon,17)}</a>`
function header(){
 const link=([id,t])=>`<a href="#${id}">${t}</a>`
 $('header').innerHTML=`<a href="#cover">${logo()}</a><nav aria-label="Main">${chapters.map(link).join('')}</nav>
 <div class="bar"><button id="open" aria-label="Menu" aria-haspopup="dialog">${ic('menu',22)}</button></div>`
 $('#menu').innerHTML=`<div class="row"><a href="#cover">${logo()}</a><button id="close" aria-label="Close">${ic('cross',25)}</button></div><div class="chapterGrid">${chapters.map(([chapter,heading,items])=>`<div><h2>${link([chapter,heading])}</h2>${items.map(link).join('')}</div>`).join('')}</div>`
}
const relay=!['dual','single'].includes(params.get('arms')),dual=params.get('arms')!=='single',artName=relay?'relay':dual?'dual':'arm'
const useOpening=relay&&params.get('intro')!=='0'&&location.hash!=='#film'
const hero=()=>relay?relayCover():`<div class="art ${dual?'dual':'single'}"><div class="halo"></div>
 <video id="robot" aria-label="Robot arm" data-src="assets/${artName}.webm" data-poster="assets/${artName}-still.png" preload="none" playsinline muted loop disablepictureinpicture></video></div>
 <div class="intro"><h1>WorkcellBench</h1>${jump('workcell','Inside a workcell','down')}</div>`
// The authors, venue and final title are still pending.
function paper(){
 return `<article class="paperStub" aria-labelledby="paperHeading">
   <div class="overline">Research paper</div>
   <h2 id="paperHeading">${paperTitle}<span>.</span></h2>
   <p class="paperByline">Authors, affiliations and links forthcoming</p>
   <p class="abstractPreview">WorkcellBench measures how much accepted output two robot arms deliver in a fixed time. Each workcell defines a complete order and the conditions for accepting it.</p>
   <ul class="paperLinks" aria-label="Forthcoming research materials">
     ${[['file','Paper'],['code','Code'],['data','Dataset']].map(([k,t])=>`<li title="${t} forthcoming">${ic(k,17)}${t}</li>`).join('')}
   </ul>
  </article>`
}
const familyExamples=['A06','B02','C02','D01']
const familyLabel=key=>key==='C'?'Flexible Parts & Insertion':groups()[abc.indexOf(key)]
function overview(){
 return `${chapterMark(2)}
 <div class="scopeLine" role="group" aria-label="Explore the four task families">
  ${familyExamples.map(id=>{
   const c=cell(id)
   return `<a href="#list/${c.group}" data-family-pick="${c.group}" data-model="${id}" aria-label="${groupName(c)}"><b>${c.group}</b><span>${familyLabel(c.group)}</span>${ic('go',20)}</a>`
  }).join('')}
 </div>
 <a class="scopeAll link" href="#list">${ic('grid',16)}All ${CELLS.length} workcells</a>
 <a class="scopePreview" href="#list/A">
  <div class="scopeStage"></div>
  <div class="scopeCaption"><p></p><span class="link">View family${ic('right',17)}</span></div>
 </a>`
}
function previewTitle(id){
 return `<b>${id}</b><span>${local(cell(id)).title}</span>`
}
let releaseOverview
function overviewInteractions(){
 releaseOverview?.()
 const links=$$('#overview .scopeLine a'),preview=$('#overview .scopePreview')
 const stage=$('.scopeStage',preview),caption=$('p',preview),menu=$('#menu')
 const players=new Map()
 let chosen,active,shown,releaseTimer,near=false,visible=false
 let below,fadeTimer,pickTimer,lastPick=-Infinity
 function finishFade(){
  clearTimeout(fadeTimer)
  below?.parentElement?.removeAttribute('data-below')
  below=null
 }
 function reveal(v){
  if(v!==active||v===shown||v.dataset.model!==chosen.dataset.model)return
  finishFade()
  if(shown){
   // Only the incoming pane fades. The old pane stays fully opaque underneath.
   below=shown
   below.removeAttribute('data-visible')
   below.parentElement.setAttribute('data-below','')
   below.parentElement.removeAttribute('data-front')
   fadeTimer=setTimeout(finishFade,145)
  }
  v.parentElement.setAttribute('data-front','')
  v.setAttribute('data-visible','')
  shown=v
  caption.innerHTML=previewTitle(v.dataset.model)
 }
 function prepare(link){
  const id=link.dataset.model
  if(players.has(id))return players.get(id)
  const src=actionPath(cell(id)),v=hoverClip(src+'.mp4')
  const pane=document.createElement('div'),still=new Image()
  pane.className='scopePane'
  still.alt=''
  still.decoding='async'
  pane.append(still,v)
  stage.append(pane)
  players.set(id,{pane,v,still,dispose:bridgePlayback(v,()=>reveal(v))})
  v.dataset.model=id
  v.onerror=()=>{if(still.naturalWidth)reveal(v)}
  still.onload=()=>{if(v.error)reveal(v)}
  if(!v.hasAttribute('src'))v.src=src+'.mp4'
  return players.get(id)
 }
 function clear(){
  clearTimeout(releaseTimer)
  clearTimeout(pickTimer)
  finishFade()
  active=shown=null
  for(const {pane,v,still,dispose} of players.values()){
   dispose()
   still.onload=null
   disposeHover(v)
   pane.remove()
  }
  players.clear()
 }
 function sync(){
  clearTimeout(releaseTimer)
  const live=canShow()
  if(!live||!visible)active?.pause()
  if(!live||(!visible&&!near)){
   if(players.size)releaseTimer=setTimeout(clear,3000)
   return
  }
  // Near the viewport, warm a single still on touch devices without starting video.
  if(!visible&&!warmHover()){
   if(!shown&&near&&chosen===links[0]&&!navigator.connection?.saveData){
    const warm=new Image()
    warm.src=firstFrameURL(chosen.dataset.model)
   }
   return
  }
  const {v,still}=prepare(chosen)
  if(active!==v){
   active?.pause()
   active=v
   if(!still.hasAttribute('src')){
    if(!shown)still.fetchPriority='high'
    still.src=firstFrameURL(v.dataset.model)
   }
   if(!shown||v.error&&still.naturalWidth)reveal(v)
  }else if(shown!==v&&v.hasAttribute('data-painted')&&!v.paused){
   // A rapid sweep may return to a video which painted during the debounce.
   reveal(v)
  }
  if(visible&&v.paused&&!v.error)v.play().catch(()=>{})
  if(warmHover()){
   const fast=!['slow-2g','2g','3g'].includes(navigator.connection?.effectiveType)
   for(const link of links){
    const item=prepare(link).v
    if(fast&&visible)item.preload='auto'
   }
  }
 }
 function select(link,hover=false){
  if(chosen===link)return
  clearTimeout(pickTimer)
  chosen?.removeAttribute('aria-current')
  chosen=link
  chosen.setAttribute('aria-current','true')
  preview.href=link.hash
  preview.setAttribute('aria-label','View '+groupName(cell(link.dataset.model)).toLowerCase()+' workcells')
  // Single deliberate hovers start immediately. Coalesce a continuous sweep
  // across the list, without delaying the selected link or keyboard focus.
  const now=performance.now()
  if(hover&&now-lastPick<140)pickTimer=setTimeout(sync,82)
  else sync()
  if(hover)lastPick=now
 }
 links.forEach(link=>{
  link.onpointerenter=e=>{if(e.pointerType!=='touch')select(link,true)}
  link.onfocus=()=>select(link)
  // Touch selects a preview. The caption beneath the video opens the family.
  link.addEventListener('click',event=>{
   if(event.pointerType!=='touch'&&!(event.detail&&matchMedia('(hover:none)').matches))return
   event.preventDefault()
   event.stopPropagation()
   select(link)
  })
 })
 select(links[0])
 caption.innerHTML=previewTitle(familyExamples[0])
 const approach=new IntersectionObserver(([entry])=>{
  near=entry.isIntersecting
  sync()
 },{rootMargin:Math.round(innerHeight*1.2)+'px 0px'})
 const observer=new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting&&entry.intersectionRatio>=.1
  sync()
 },{threshold:[0,.1]})
 approach.observe(stage)
 observer.observe(stage)
 const dialog=new MutationObserver(sync)
 dialog.observe(menu,{attributes:true,attributeFilter:['open']})
 document.addEventListener('visibilitychange',sync)
 releaseOverview=()=>{
  observer.disconnect();approach.disconnect()
  dialog.disconnect()
  document.removeEventListener('visibilitychange',sync)
  clear()
 }
}
function film(){
 return `<button type="button" class="filmPoster" aria-controls="trailer"
   aria-label="Play From actions to products with sound, 60 seconds">
   <img src="film-frame.webp?v=film-minute-22" srcset="film-frame-small.webp?v=film-minute-22 1080w, film-frame.webp?v=film-minute-22 2560w"
     sizes="(max-width:760px) 90vw, 82vw" width="2560" height="1440" loading="lazy" decoding="async" alt="">
   <span class="filmCopy">
    <span class="filmKicker">Robot productivity</span>
    <span class="filmTitle">From actions<br>to products<span>.</span></span>
    <span class="filmPlay">
     <span class="filmDisc"><svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24"><path fill="currentColor" d="M6.5 4.6a1 1 0 0 1 1.53-.85l12 7.4a1 1 0 0 1 0 1.7l-12 7.4a1 1 0 0 1-1.53-.85Z"/></svg></span>
     Play film <span class="filmTime">01:00</span>
    </span>
   </span>
  </button>
  <div id="filmPlayer" hidden>
   <video id="trailer" controls preload="none" playsinline webkit-playsinline disablepictureinpicture aria-label="From actions to products"></video>
   <div class="filmProblem" hidden role="status">Film unavailable. <button type="button">Try again</button></div>
  </div>`
}
// Keep the film in the document flow and outside the muted preview scheduler.
function mountFilm(){
 const trigger=$('.filmPoster'),player=$('#filmPlayer'),video=$('#trailer')
 const error=$('.filmProblem',player)
 const bar=$('header')
 const fullscreen=()=>!!document.fullscreenElement||video.webkitDisplayingFullscreen
 function fit(behavior){
  const r=player.getBoundingClientRect()
  if(r.top<bar.getBoundingClientRect().bottom||r.bottom>innerHeight){
   player.scrollIntoView({block:'nearest',behavior})
  }
 }
 let watch
 function observe(){
  watch?.disconnect()
  watch=new IntersectionObserver(entries=>{
   const last=entries[entries.length-1]
   if(!last.isIntersecting&&!fullscreen())video.pause()
  },{rootMargin:'-'+Math.floor(bar.getBoundingClientRect().height)+'px 0px 0px'})
  watch.observe(player)
 }
 function play(compact){
  error.hidden=true
  video.poster=$('img',trigger).currentSrc||$('img',trigger).src
  trigger.hidden=true
  player.hidden=false
  video.src=compact?'film-compact.mp4?v=film-minute-22':'film-hd.mp4?v=film-minute-22'
  video.muted=false
  // Safari requires inline media playback to start in the original click event.
  video.play().catch(e=>{
   if(e.name==='AbortError'||e.name==='NotAllowedError')return
   error.hidden=false
  })
  video.focus({preventScroll:true})
  fit(prefers.matches?'instant':'smooth')
  observe()
 }
 trigger.onclick=()=>play(matchMedia('(max-width:820px), (pointer:coarse) and (max-width:1180px)').matches
   ||navigator.connection?.saveData||['slow-2g','2g','3g'].includes(navigator.connection?.effectiveType))
 $('button',error).onclick=()=>play(true)
 video.onerror=()=>{error.hidden=false}
 // Resizing the reading column can move the film out of view on rotation.
 let width=innerWidth
 window.addEventListener('resize',()=>{
  if(width===innerWidth)return
  width=innerWidth
  if(player.hidden||fullscreen())return
  if(!video.paused)fit('instant')
  observe()
 })
 document.addEventListener('visibilitychange',()=>{if(document.hidden)video.pause()})
 window.addEventListener('pagehide',()=>video.pause())
}
let exampleKey='dock',retest=false
function metricPanel(){
 return `<div class="productivityCopy">
 ${chapterMark(1)}
 <h2>Same steps<span>.</span><br>Different output<span>.</span></h2>
 <p>We compare accepted output over the same time window.</p>
 <div class="demoBrief">${caseBrief()}</div></div>
 <div id="example">${compareOperations()}</div>`
}
function models(){
 return `<div class="rankingIntro"><div>${chapterMark(5)}<h2>Compare policies<span>.</span></h2>
 <p class="deck">Rankings will appear here once results are validated.</p></div>
 ${jump('bench','Evaluation dashboard','go','primary')}</div>`
}
const paperTitle='WorkcellBench'
function citation(){
 return `<div class="cited"><div>${chapterMark(6)}<h2>Cite WorkcellBench<span>.</span></h2>
 <p class="deck">Publication details are forthcoming.</p></div>
 <div class="citebox"><div class="row"><div class="gLayout"><button data-style="bib" aria-pressed="${style==='bib'}">BibTeX</button><button data-style="txt" aria-pressed="${style==='txt'}">Plain text</button></div>
 <button class="link" id="copy">${ic('file',16)}Copy draft</button></div>
 <pre id="bib">${citeText()}</pre><small id="copied" role="status"></small></div></div>
 <footer>${logo()}${jump('cover','Back to top','up')}</footer>`
}
function home(){
 header()
 const motivation=showCases?[['metrics',metricPanel],['challenge',challenge]]:[['metrics',whyComparison.render]]
 const pages=[['cover',hero],['research',paper],['film',film],...motivation,['overview',overview],['workcell',workcellConcept],['aisle',()=> ''],['models',models],['citation',citation]]
 $('#home').innerHTML=pages.map(([id,fn])=>`<section id="${id}" class="${id==='aisle'?'wide':'wrap'}">${fn()}</section>`).join('')
 if(typeof entryPose!=='undefined'&&entryPose&&relay) $('.bridge').prepend(entryPose)
 mountFilm()

 initConcept()
 overviewInteractions()
}
const menuOptions=selected=>Array.from(abc,(key,i)=>`<option value="${abc[i]}" ${abc[i]===selected?'selected':''}>${familyLabel(key)}</option>`).join('')
