let at='cover',sub='',observer,tracker
history.scrollRestoration='manual'
const hash=()=>location.hash.slice(1)||'cover'
const pathTo=h=>location.href.split('#')[0]+'#'+h
let highlighted,sections=[],navItems=[]
function checkTop(){
 tracker=0
 const y=scrollY,h=innerHeight
 // Read positions first. A route highlight only changes at a chapter boundary.
 if(!sub){
  if(y+h>=document.documentElement.scrollHeight-2)at=hash()==='models'?'models':'citation'
  else{
   at='cover'
   for(const n of sections){if(n.getBoundingClientRect().top>=h*.38)break;at=n.id}
  }
 }
 const target=categoryFor(sub||at)
 $('header').classList.toggle('frost',y>20||!!sub)
 if(highlighted!==target){
  highlighted=target
  for(const a of navItems)a.toggleAttribute('data-on',a.hash==='#'+target)
 }
}
function setup(){
 endOpening();unmountAisle()
 observer?.disconnect()
 home()
 sections=$$('#home>section');navItems=$$('header nav a')
 observer=watchMedia()
}
function show(h,st,soft=false){
 // New public IDs win collisions. Task IDs stay stable across editions.
 const [kind,code]=h.split('/')
 let alias
 if(code&&['poster','cell','bench'].includes(kind)&&!cell(code)){
  alias=CELLS.find(c=>c.t===code||c.mediaId===code)?.id
 }else if(kind==='list')alias=({E:'D',F:'B'})[code]
 if(alias){
  h=kind+'/'+alias
  history.replaceState({...history.state,h},'',pathTo(h))
 }
 if(!showCases&&(h==='challenge'||h==='example')){
  h='metrics'
  history.replaceState({...history.state,h},'',pathTo(h))
 }
 if(h==='families'||h==='paper'){
  h=h==='families'?'overview':'research'
  history.replaceState({...history.state,h},'',pathTo(h))
 }
 const layer=['workcell','process','acceptance'].indexOf(h)
 if(layer!==-1)h='workcell'
 if(h!=='cover')endOpening()
 renderRoute(h,st,soft,layer)
}
function renderRoute(h,st,soft,conceptStep=-1){
 if(h==='gallery'||h.split('/')[0]==='factory'){h='list';listGroup='*';query='';history.replaceState({...history.state,h,group:listGroup,query},'',pathTo(h))}
 if(h==='cite'){h='citation';history.replaceState({...history.state,h},'',pathTo(h))}
 const pre=sub, [root,key]=h.split('/'),c=cell(key)
 if(root==='list'){
  listGroup=key&&/^[A-D]$/.test(key)?key:/^[A-D]$/.test(st?.group)?st.group:'*'
  query=st?.query||''
 }
 if(root!=='film')$('#trailer').pause()
 if($('#menu').open)$('#menu').close()
 $('#movie')?.pause()
 sub=['poster','cell'].includes(root)&&c?h:['list','bench'].includes(root)?root:''
 $('#home').hidden=!!sub
 const o=$('#other')
 o.hidden=!sub;o.className='wrap'
 if(sub){
  if(root==='bench'&&c){benchCell=c.id;benchLevel=c.level}
  const turning=root==='poster'&&pre.startsWith('poster/')
  if(!turning)o.innerHTML=root==='poster'?poster():root==='cell'?detail(c):root==='list'?list():bench()
  if(root==='poster')mountPoster(c)
  if(root==='list'){mountTiles();$('#search').value=query}
  o.focus({preventScroll:true})
  document.title=(c&&root!=='bench'?local(c).title:$('h1',o)?.innerText||'WorkcellBench')+' · WorkcellBench'
 }else{
  o.innerHTML=''
  at=h==='example'?'metrics':Object.hasOwn(menuNames(),h)?h:'cover'
  document.title='WorkcellBench'
 }
 const anchor=$('#'+at)
 const offset=conceptStep>0?conceptScrollOffset(conceptStep):0
 const y=st?.y??(sub?0:Math.max(0,anchor.getBoundingClientRect().top+scrollY+offset-((at==='cover'||at==='aisle')&&h!=='example'?0:parseFloat(getComputedStyle(anchor).scrollMarginTop)||0)))
 const smooth=soft&&!prefers.matches&&!pre&&!sub&&Math.abs(scrollY-y)>1
 window.scrollTo({top:y,behavior:smooth?'smooth':'instant'})
 checkTop();demandRoute(at,!smooth)
 actualMedia.route(h)
 if(typeof clipBank!=='undefined')clipBank.route(h)
 if(st?.focus){const a=$$('a').find(a=>a.hash===st.focus&&a.getClientRects().length&&!a.classList.contains('off'));a?.focus({preventScroll:true})}
}
function go(h,focus,source){
 const from=source||at
 const prev=sub||(from==='workcell'?conceptRoute():from)
 if(h===prev&&!sub){show(h,null,true);return}
 history.replaceState({...history.state,h:prev,y:scrollY,focus,group:listGroup,query},'',pathTo(prev))
 history.pushState({h,back:true},'',pathTo(h))
 show(h,null,true)
}
function click(e){
 const a=e.target.closest('a[href^="#"]')
 if(a&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey){
  e.preventDefault()
  if(a.hasAttribute('data-back')&&history.state?.back){history.back();return}
  go(a.hash.slice(1),a.hash,a.closest('section')?.id);return
 }
 const b=e.target.closest('button');if(!b)return
 const d=b.dataset
 if(d.case){
  exampleKey=d.case;retest=false
  updateExample();return
 }
 if(b.id==='changeOrder'){
  retest=!retest;$('#rates').innerHTML=rates()
  $('#changeOrder').focus({preventScroll:true});return
 }
 if(d.style){
  style=d.style
  $$('[data-style]').forEach(n=>n.setAttribute('aria-pressed',String(n===b)))
  $('#bib').textContent=citeText();$('#copied').textContent='';return
 }
 switch(b.id){
  case 'compareOutput':toggleOutput(b);break
  case 'open':$('#trailer').pause();$('#menu').showModal();syncMedia();break
  case 'close':$('#menu').close();break
  case 'copy':copyDraft();break
 }
}
async function copyDraft(){
 const el=$('#copied')
 try{await navigator.clipboard.writeText(citeText());el.textContent='Draft copied'}
 catch{
  const sel=getSelection(),r=new Range();r.selectNodeContents($('#bib'));sel.removeAllRanges();sel.addRange(r)
  el.textContent=document.execCommand('copy')?'Draft copied':'Selected. Copy with Ctrl+C.'
 }
}
document.addEventListener('click',click)
document.addEventListener('change',e=>{
 const {id,value}=e.target
 if(id==='listGroup'){
  listGroup=value
  sub=value==='*'?'list':'list/'+value
  history.replaceState({...history.state,h:sub,group:value,query},'',pathTo(sub))
  $('#listHeading').innerHTML=listHeading()
  $('#tiles').innerHTML=tiles();mountTiles()
 }
 if(id==='chooseCell'){benchCell=value;history.replaceState({...history.state,h:'bench'},'',pathTo('bench'));sub='bench'}
 if(id==='chooseLevel')benchLevel=value
 if(id==='chooseClock')clock=value
 if(['chooseCell','chooseLevel','chooseClock'].includes(id))$('#benchData').innerHTML=benchData()
})
document.addEventListener('input',e=>{if(e.target.id==='search'){query=e.target.value;$('#tiles').innerHTML=tiles();mountTiles()}})
document.addEventListener('keydown',e=>{
 if($('#menu').open||document.fullscreenElement||e.target.matches('input,select,video'))return
 if(e.key==='Escape'&&sub)$('[data-back]').click()
 if(sub.startsWith('poster/')&&['ArrowLeft','ArrowRight'].includes(e.key))$$('.near')[e.key==='ArrowLeft'?0:1].click()
})
window.addEventListener('scroll',()=>{markScroll();if(!tracker)tracker=requestAnimationFrame(()=>{tracker=0;checkTop()})},{passive:true})
window.addEventListener('popstate',e=>{
 show(hash(),e.state)
})
document.addEventListener('visibilitychange',syncMedia)
$('#menu').addEventListener('close',syncMedia)
setup();show(hash())
if(useOpening&&hash()==='cover'&&!prefers.matches)startOpening()
