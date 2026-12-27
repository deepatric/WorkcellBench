let listGroup='*',query='',style='bib',benchCell='B03',benchLevel='L3',clock='online'
const badge=id=>`<span class="badge">${id}</span>`
const back=(id,name)=>`<a href="#${id}" data-back class="link back">${ic('left',17)}${name||'Back'}</a>`
// Each poster already contains the tile's camera still. Crop that panel
// in the list, then move the same decoded image into the poster on selection.
const sheets=new Map()
function posterFile(c,preview=false){
 if(document.documentElement.dataset.skin==='white')return 'folio-white-'+c.id+(preview?'.webp':'.jpg')
 return preview?'assets/quick/'+c.id+'-poster.webp':'assets/posters/'+c.id+'.jpg'
}
const sharedSheets=document.documentElement.dataset.opening==='live'&&params.get('quality')!=='original'
function sheetImage(c,priority='auto'){
 const key=posterFile(c,sharedSheets)
 let img=sheets.get(key)
 if(!img){
  img=new Image()
  img.draggable=false;img.decoding='async';img.fetchPriority=priority
  img.alt=''
  const original=posterFile(c)
  if(sharedSheets){
   img.className='sheet'
   img.addEventListener('error',()=>{img.src=original},{once:true})
   img.src=posterFile(c,true)
  }else img.src=original
  sheets.set(key,img)
 }else if(priority==='high')img.fetchPriority='high'
 return img
}
function mountTiles(){
 if(!sharedSheets)return
 for(const [i,tile] of $$('#tiles .tile').entries()){
  const c=cell(tile.hash.split('/')[1])
  const img=sheetImage(c,i<2?'high':i<6?'auto':'low')
  img.alt=''
  const panel=tile.firstElementChild,old=$('img',panel)
  if(!old)panel.prepend(img)
  else if(old!==img)old.replaceWith(img)
 }
}
function anticipatePoster(e){
 const link=e.target.closest?.('a[href^="#poster/"],a[href="#list"]')
 if(!link||document.hidden||document.getElementById('opening'))return
 const id=link.hash.split('/')[1]
 if(id){
  const c=cell(id)
  if(c)sheetImage(c,'high')
 }else if(sharedSheets&&!navigator.connection?.saveData){
  // Warm the first row on intent, leaving the rest for the actual list.
  for(const c of CELLS.slice(0,4))sheetImage(c,'low')
 }
}
for(const event of ['pointerover','focusin','pointerdown'])document.addEventListener(event,anticipatePoster,{capture:true,passive:true})
function tiles(){
 const valid=CELLS.filter(c=>(listGroup==='*'||c.group===listGroup)&&[c.en.title,c.id,c.t].join(' ').toLowerCase().includes(query.trim().toLowerCase()))
 const image=c=>sharedSheets?'':`<img draggable="false" src="assets/thumbs/${c.id}.webp" loading="lazy" decoding="async" alt="">`
 return valid.map(c=>`<a class="tile" href="#poster/${c.id}"><div>${image(c)}${badge(c.id)}${ic('go',17)}</div><h3>${local(c).title}</h3><p>${groupName(c)} <small>${c.level}</small></p></a>`).join('')||`<p>No matching workcell.</p>`
}
function listHeading(){
 return (listGroup==='*'?'All':groups()[abc.indexOf(listGroup)])+' workcells<span>.</span>'
}
function list(){
 return `${back('overview')}<div class="row listTitle"><h1 id="listHeading">${listHeading()}</h1>
 <div id="listTools"><select id="listGroup" aria-label="Filter workcells">${menuOptions(listGroup)}</select><input type="search" maxlength="60" id="search" placeholder="Search by title or ID" aria-label="Search"></div></div>
 <p class="deck">Select a workcell to see its poster, operating levels, and evaluation criteria.</p><div id="tiles">${tiles()}</div>`
}
function poster(){
 return `<div id="posterView"><div class="row">${back('list')}<a download class="link">${ic('download',17)}Save poster</a></div>
 <div class="printSpace"><a class="near" aria-label="Previous">${ic('left',24)}</a>
 <a class="print"></a>
 <a class="near" aria-label="Next">${ic('right',24)}</a></div>
 ${jump('cell','Explore workcell','go','primary')}</div>`
}
function mountPoster(c){
 const root=$('#posterView'),link=$('.print',root),[prev,next]=$$('.near',root)
 const idx=CELLS.indexOf(c),near=d=>CELLS[(idx+d+CELLS.length)%CELLS.length]
 const img=sheetImage(c,'high')
 prev.href='#poster/'+near(-1).id
 next.href='#poster/'+near(1).id
 const save=$('[download]',root)
 save.href=posterFile(c)
 save.download='WorkcellBench-'+c.id+(document.documentElement.dataset.skin==='white'?'-white':'')+'.jpg'
 $('.primary',root).href=link.href='#cell/'+c.id
 link.setAttribute('aria-label','Open workcell '+c.id+', '+local(c).title+'. '+local(c).criterion)
 img.alt=local(c).title
 link.replaceChildren(img)
 if(!img.complete||!img.naturalWidth){
  // Cold deep links still show the selected task and its acceptance rule.
  const copy=document.createElement('span')
  copy.className='sheetCopy'
  copy.innerHTML=`<b>${badge(c.id)} ${local(c).title}</b><span>${local(c).criterion}</span>`
  link.prepend(copy)
  img.addEventListener('load',()=>copy.remove(),{once:true})
 }
 if(sharedSheets&&!navigator.connection?.saveData){
  // Delay adjacent requests on cold direct links until this poster is ready.
  const warm=()=>{
   if(!link.isConnected||img.parentNode!==link)return
   for(const d of [-1,1])sheetImage(near(d),'low')
  }
  if(img.complete)warm()
  else img.addEventListener('load',warm,{once:true})
 }
}
function levelTable(c){
 const l=LEVELS[c.t]
 return `<table><thead><tr><th>Level</th>${l.dims.map(h=>`<th>${h}</th>`).join('')}</tr></thead>
 <tbody>${l.rows.map((row,i)=>`<tr><th>L${i+1}</th>${row.map(t=>`<td>${t}</td>`).join('')}</tr>`).join('')}</tbody></table>
 <p>${l.description}</p>`
}
function rule(c){
 const group={
 C01:'Net score = (correct − misrouted) / released. Count misses and report zero releases separately.',
 C02:'Usable meters divided by total elapsed time, including downtime. Compare only matched budgets.',
 F01:'Report whether all end conditions hold. Track fire suppression, shutoff and tool return separately.',
 E01:'Count a full box only once it is sealed. Track loose parts separately as progress.',
 D02:'Report accepted trays and order success. A tray must keep its load after release.',
 D03:'Check the basket as one unit. Track individual plates as progress until the door locks.',
 B04:'One accepted panel requires the full set of connectors and a sustained indicator. Record seated ends as progress.'
 }
 return group[c.id]||'Count distinct accepted units at settlement. Compare output per unit time at a matched budget and report full-order success separately.'
}
function detail(c){
 const v=local(c)
 return `<div class="row subTop">${back('poster/'+c.id,'Poster')}${jump('list','All workcells','grid')}</div>
 <div class="row cellTitle"><div><div class="tags">${badge(c.id)}<small>${groupName(c)}</small></div><h1>${v.title}</h1></div>
 </div>
 <div class="cellBody"><div class="watch">
 <div class="movieFrame"></div></div>
 <aside><div class="block"><h3>Operating levels</h3>${levelTable(c)}</div>
 <div class="block"><h3>Acceptance criteria</h3><p>${v.criterion}</p></div>
 <div class="block"><h3>Evaluation</h3><p>${rule(c)}</p>${jump('bench/'+c.id,'Model evaluation')}</div></aside></div>`
}
function bench(){
 const c=cell(benchCell)
 return `${back('models')}<div class="overline">Research preview</div><h1>Model evaluation<span>.</span></h1>
 <p class="deck">Compare models under the same workcell, level and timing conditions. The proposed time budget is 20 minutes.</p>
 <div class="benchFilter"><label>Workcell<select id="chooseCell">${CELLS.map(x=>`<option value="${x.id}" ${x===c?'selected':''}>${x.id} · ${local(x).title}</option>`).join('')}</select></label><label>Level<select id="chooseLevel">${['L1','L2','L3'].map(x=>`<option ${benchLevel===x?'selected':''}>${x}</option>`).join('')}</select></label>
 <label>Clock<select id="chooseClock"><option value="online" ${clock==='online'?'selected':''}>Online</option><option value="offline" ${clock==='offline'?'selected':''}>Offline</option></select></label></div>
 <div id="benchData">${benchData()}</div>`
}
function benchData(){
 const c=cell(benchCell),l=LEVELS[c.t]
 const a=['Model','Runs','Order success','Output','Rate','Latency']
 if(c.id==='C01')a.splice(2,3,...['Correct','Missed','Net score'])
 if(c.id==='C02')a.splice(2,3,...['Downtime','Usable length','Meters/h'])
 if(c.id==='F01')a.splice(2,3,...['Success','Fires out','Return time'])
 return `<p>${l.dims.map((s,j)=>s+' '+l.rows[Number(benchLevel.slice(1))-1][j]).join(' · ')} / ${clock==='online'?'Inference time counts':'Inference time excluded'}</p>
 <div class="benchTable"><table><thead><tr>${a.map(s=>`<th>${s}</th>`).join('')}</tr></thead></table><p>No validated model results have been released for this selection.</p></div><p class="deck">${rule(c)}</p>${jump('poster/'+c.id,'Workcell poster')}`
}
function citeText(){
 if(style==='bib')return '@misc{workcellbench,\n  title = {{'+paperTitle+'}}\n}'
 return paperTitle+'. '+'[Working title. Authors, year and venue pending.]'
}
