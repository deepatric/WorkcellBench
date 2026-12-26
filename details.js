let listGroup='*',query='',style='bib',benchCell='B03',benchLevel='L3',clock='online'
const badge=id=>`<span class="badge">${id}</span>`
const back=(id,name)=>`<a href="#${id}" data-back class="link back">${ic('left',17)}${name||'Back'}</a>`
function tiles(){
 const valid=CELLS.filter(c=>(listGroup==='*'||c.group===listGroup)&&[c.en.title,c.id,c.t].join(' ').toLowerCase().includes(query.trim().toLowerCase()))
 return valid.map(c=>`<a class="tile" href="#poster/${c.id}"><div><img draggable="false" src="assets/thumbs/${c.id}.webp" loading="lazy" decoding="async" alt="">${badge(c.id)}${ic('go',17)}</div><h3>${local(c).title}</h3><p>${groupName(c)} <small>${c.level}</small></p></a>`).join('')||`<p>No matching workcell.</p>`
}
function list(){
 return `${back('families')}<div class="row listTitle"><h1>All workcells<span>.</span></h1>
 <div id="listTools"><select id="listGroup" aria-label="Filter workcells">${menuOptions(listGroup)}</select><input type="search" maxlength="60" id="search" placeholder="Search by title or ID" aria-label="Search"></div></div>
 <p class="deck">Select a workcell to see its poster, operating levels, and evaluation criteria.</p><div id="tiles">${tiles()}</div>`
}
function poster(c){
 const idx=CELLS.indexOf(c),near=d=>CELLS[(idx+d+CELLS.length)%CELLS.length]
 return `<div id="posterView"><div class="row">${back('list')}<a download href="assets/posters/${c.id}.jpg" class="link">${ic('download',17)}Save poster</a></div>
 <div class="printSpace"><a class="near" href="#poster/${near(-1).id}" aria-label="Previous">${ic('left',24)}</a>
 <a class="print" href="#cell/${c.id}" aria-label="Open workcell ${c.id}"><img src="${useStream()?stillFor(c,'poster'):'assets/posters/'+c.id+'.jpg'}" alt="${local(c).title}"></a>
 <a class="near" href="#poster/${near(1).id}" aria-label="Next">${ic('right',24)}</a></div>
 ${jump('cell/'+c.id,'Explore workcell','go','primary')}</div>`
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
 <div class="movieFrame">${typeof clipBank==='undefined'?`<video id="movie" autoplay loop muted playsinline disablepictureinpicture aria-label="${v.title}, main and wrist cameras" src="${stepPath(c)}.mp4" poster="${stepPath(c)}.jpg"></video>`:''}</div></div>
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
