const prefers=matchMedia('(prefers-reduced-motion:reduce)')
const menuNames=()=>({cover:'Home',research:'Research',overview:'Task families',workcell:'Inside a workcell',film:'Film',challenge:'Cable production',aisle:'Walkthrough',metrics:'Evaluation',models:'Models',citation:'Citation'})
const chapters=[
 ['research','Research',[['research','Paper'],['metrics','Why WorkcellBench?'],['challenge','Production downtime']]],
 ['list','Workcells',[['list','All workcells'],['overview','Task families'],['workcell','Inside a workcell'],['aisle','Walkthrough'],['factory','Factory floor']]],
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
 <div class="bar"><button id="swapSkin" type="button">
 <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true">
 <g class="toWhite"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5"/></g>
 <path class="toSteel" d="M20.9 13.6A9 9 0 0 1 10.4 3.1a9 9 0 1 0 10.5 10.5Z"/></svg></button>
 <button id="open" aria-label="Menu" aria-haspopup="dialog">${ic('menu',22)}</button></div>`
 $('#menu').innerHTML=`<div class="row"><a href="#cover">${logo()}</a><button id="close" aria-label="Close">${ic('cross',25)}</button></div><div class="chapterGrid">${chapters.map(([chapter,heading,items])=>`<div><h2>${link([chapter,heading])}</h2>${items.map(link).join('')}</div>`).join('')}</div>`
 const button=$('#swapSkin'),doc=document.documentElement
 function describe(){
  const label=doc.dataset.skin==='white'?'Switch to steel blue':'Switch to white'
  button.title=label;button.setAttribute('aria-label',label)
 }
 describe()
 button.onclick=()=>{
  const white=doc.dataset.skin!=='white'
  doc.dataset.skin=white?'white':'steel'
  describe()
  for(const im of $$('.brand img,.titleMark'))im.src=markPath()
  $('link[rel="icon"]').href=markPath()
  $('meta[name="theme-color"]').content=white?'#f6f8fc':'#293f59'
  const filename=white?'index.html':'steel.html'
  if(location.protocol==='file:')return location.assign(filename+location.search+location.hash)
  history.replaceState(history.state,'',filename+location.search+location.hash)
  if(sub.startsWith('poster/'))mountPoster(cell(sub.split('/')[1]))
  else if(sub.split('/')[0]==='list')mountTiles()
 }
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
   <p class="abstractPreview">WorkcellBench evaluates how two robot arms coordinate across an industrial process and how much usable output they deliver in a fixed time.</p>
   <ul class="paperLinks" aria-label="Forthcoming research materials">
     ${[['file','Paper'],['code','Code'],['data','Dataset']].map(([k,t])=>`<li title="${t} forthcoming">${ic(k,17)}${t}</li>`).join('')}
   </ul>
  </article>`
}
const familyExamples=[
 ['A03','Load a rail, drill five holes and place it in the blue bin.'],
 ['B05','Assemble a USB-C dock and test the port before delivery.'],
 ['C02','Replace empty wire reels and restart the cable line.'],
 ['D01','Use both arms to unload the cartons in order.'],
 ['E01','Pack 12 stamped parts and tape the box shut.'],
 ['F01','Put out three simulated fires and return the nozzle to its holder.']
]
function overview(){
 return `<div class="scopeSide">
  ${chapterMark(2)}
  <div class="scopeLine" role="group" aria-label="Explore the six task families">
   ${familyExamples.map(([id])=>{
    const c=cell(id)
    return `<a href="#list/${c.group}" data-family-pick="${c.group}" data-model="${id}">${groupName(c)}${ic('go',22)}</a>`
   }).join('')}
  </div>
 </div>
 <a class="scopePreview" href="#list/B">
  <div class="scopeStage"></div>
  <div class="scopeCaption"><p></p><span class="link">View workcells${ic('right',18)}</span></div>
 </a>`
}
let releaseOverview
function overviewInteractions(){
 releaseOverview?.()
 const links=$$('#overview .scopeLine a'),preview=$('#overview .scopePreview')
 const stage=$('.scopeStage',preview),caption=$('p',preview),menu=$('#menu')
 const players=new Map()
 let chosen,active,shown,releaseTimer,near=false,visible=false
 function reveal(v){
  if(v!==active)return
  if(shown!==v)shown?.removeAttribute('data-visible')
  v.setAttribute('data-visible','')
  shown=v
  caption.textContent=familyExamples[links.indexOf(chosen)][1]
 }
 function prepare(link){
  const id=link.dataset.model
  if(players.has(id))return players.get(id)
  const src=actionPath(cell(id)),v=hoverClip(src+'.mp4')
  players.set(id,v)
  v.dataset.model=id
  v.onloadeddata=()=>reveal(v)
  v.onerror=()=>{
   if(v!==active)return
   v.poster=src+'.jpg'
   reveal(v)
  }
  stage.append(v)
  if(!v.hasAttribute('src'))v.src=src+'.mp4'
  return v
 }
 function clear(){
  clearTimeout(releaseTimer)
  active=shown=null
  for(const v of players.values())disposeHover(v)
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
  if(!visible&&!warmHover())return
  const v=prepare(chosen)
  if(active!==v){
   active?.pause()
   active=v
   // Keep the previous frame on screen during a genuinely cold network request.
   if(!shown||v.readyState>=2||v.error){
    if(v.readyState<2)v.poster=actionPath(cell(v.dataset.model))+'.jpg'
    reveal(v)
   }
  }
  if(visible&&v.paused&&!v.error)v.play().catch(()=>{})
  if(warmHover()){
   const fast=!['slow-2g','2g','3g'].includes(navigator.connection?.effectiveType)
   for(const link of links){
    const item=prepare(link)
    if(fast&&visible)item.preload='auto'
   }
  }
 }
 function select(link){
  if(chosen===link)return
  chosen?.removeAttribute('aria-current')
  chosen=link
  chosen.setAttribute('aria-current','true')
  preview.href=link.hash
  preview.setAttribute('aria-label','View '+groupName(cell(link.dataset.model)).toLowerCase()+' workcells')
  sync()
 }
 links.forEach(link=>{
  link.onpointerenter=e=>{if(e.pointerType!=='touch')select(link)}
  link.onfocus=()=>select(link)
 })
 select(links[1])
 caption.textContent=familyExamples[1][1]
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
 return `<div class="filmPanel">
 <video id="trailer" data-poster="assets/film-poster.jpg" preload="none" playsinline muted loop disablepictureinpicture aria-label="WorkcellBench project film" data-src="assets/english/WorkcellBench-v3.mp4"></video>
 </div>`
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
 const pages=[['cover',hero],['research',paper],...(location.hash==='#film'?[['film',film]]:[]),['metrics',metricPanel],['challenge',challenge],['overview',overview],['workcell',workcellConcept],['aisle',()=> ''],['models',models],['citation',citation]]
 $('#home').innerHTML=pages.map(([id,fn])=>`<section id="${id}" class="${id==='film'||id==='aisle'?'wide':'wrap'}">${fn()}</section>`).join('')
 initConcept()
 overviewInteractions()
}
const menuOptions=selected=>groups().map((label,i)=>`<option value="${abc[i]}" ${abc[i]===selected?'selected':''}>${label}</option>`).join('')
