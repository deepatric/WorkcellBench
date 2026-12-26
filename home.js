const prefers=matchMedia('(prefers-reduced-motion:reduce)')
const menuNames=()=>({cover:'Home',research:'Research',film:'Film',challenge:'Why output?',process:'The full process',families:'Task families',aisle:'Walkthrough',metrics:'Evaluation',models:'Models',citation:'Citation'})
const chapters=[
 ['research','Research',[['research','Overview'],['challenge','Why output?'],['process','The full process']]],
 ['list','Workcells',[['list','All workcells'],['families','Task families'],['aisle','Walkthrough'],['factory','Factory floor']]],
 ['metrics','Evaluation',[['metrics','Metrics'],['example','Three examples'],['models','Model evaluation'],['bench','Dashboard']]],
 ['citation','Citation',[['citation','Cite WorkcellBench']]]
]
const categoryFor=h=>['cell','poster'].includes(h.split('/')[0])?'list':chapters.find(([,,children])=>children.some(([id])=>id===h.split('/')[0]))?.[0]
const logo=()=>`<span class="brand"><img src="assets/brand/mark.svg" alt="">WorkcellBench</span>`
const jump=(id,label,icon='go',cl='link')=>`<a class="${cl}" href="#${id}">${label}${ic(icon,17)}</a>`
function header(){
 const link=([id,t])=>`<a href="#${id}">${t}</a>`
 $('header').innerHTML=`<a href="#cover">${logo()}</a><nav aria-label="Main">${chapters.map(link).join('')}</nav><div class="bar"><button id="open" aria-label="Menu" aria-haspopup="dialog">${ic('menu',23)}</button></div>`
 $('#menu').innerHTML=`<div class="row"><a href="#cover">${logo()}</a><button id="close" aria-label="Close">${ic('cross',25)}</button></div><div class="chapterGrid">${chapters.map(([chapter,heading,items])=>`<div><h2>${link([chapter,heading])}</h2>${items.map(link).join('')}</div>`).join('')}</div>`
}
const relay=!['dual','single'].includes(params.get('arms')),dual=params.get('arms')!=='single',artName=relay?'relay':dual?'dual':'arm'
const useOpening=relay&&params.get('intro')!=='0'&&location.hash!=='#film'
const hero=()=>relay?relayCover():`<div class="art ${dual?'dual':'single'}"><div class="halo"></div><div class="floor"></div>
 <video id="robot" aria-label="${dual?'Two PiPER arms working together':'PiPER robotic arm'}" data-src="assets/${artName}.webm" data-poster="assets/${artName}-still.png" preload="none" playsinline muted loop disablepictureinpicture></video></div>
<div class="intro"><div class="overline">Industrial manipulation benchmark</div>
<h1>Robot productivity<br>in dynamic workcells<span>.</span></h1>
<p>WorkcellBench evaluates dual-arm robots on long-horizon tasks in simulated factories. We compare how much passes inspection in 20 minutes, from assembled USB-C docks to meters of cable.</p>
<div class="buttons">${jump('families','Explore workcells','down','primary')}${jump('metrics','Productivity metrics','down')}</div>
</div>`
function paper(){
 return `<div class="kicker">WorkcellBench</div><h2>From Actions to Products<br>in Industrial Robot Manipulation</h2>
 <div class="abstract">
  <p>WorkcellBench evaluates long-horizon bimanual manipulation in dynamic industrial workcells. Each simulated workcell defines a production goal, operating conditions and acceptance criteria. Material flow, machine states and assembly constraints link successive actions.</p>
  <p>We measure how much work passes inspection within a fixed time budget, including time spent recovering from interruptions. We report full-order success separately.</p>
 </div>
 <div class="paperrow">${[['file','Paper'],['code','Code'],['data','Dataset']].map(([k,t])=>`<span>${ic(k,18)}${t}</span>`).join('')}</div>
 <small>Working title · Authors and resources forthcoming</small>`
}
function processClaim(){
 return `<div class="processMessage">
  <h2>Successful operations<br>do not guarantee<br><span>productive outcomes.</span></h2>
  <p>Industrial productivity depends on when the arms act, how they coordinate, how quickly they recover from interruptions and whether the finished product passes inspection.</p>
  <p>We evaluate the entire process to see how these capabilities work together.</p>
 </div>
 <div class="throughline" aria-hidden="true"><i></i><i></i><i></i><i></i><b></b></div>
 ${jump('families','Explore the task families','down')}`
}
function film(){
 return `<div class="filmPanel">
 <video id="trailer" data-poster="assets/film-poster.jpg" preload="none" playsinline muted loop disablepictureinpicture aria-label="WorkcellBench project film" data-src="assets/english/WorkcellBench-v3.mp4"></video>
 </div>`
}
const familyData=()=>[
 ['A03','Feed parts, run the process, return the finished pieces.'],
 ['B05','Align components and verify that each connection holds after release.'],
 ['C02','Keep up with moving parcels and restart the line when reels run out.'],
 ['D01','Coordinate both arms to position and support a load.'],
 ['E01','Fit each part into the correct slot before closing the box.'],
 ['F01','Respond to an event, shut down and return the tool.']
]
let selectedGroup='B',exampleKey='dock',retest=false
function familyPanel(){
 const [id,copy]=familyData()[abc.indexOf(selectedGroup)-1],c=cell(id)
 return `<div class="familyArt"><img data-family-img="${c.id}" decoding="async" alt="${local(c).title}"></div><div class="familyWords"><p>${copy}</p><button data-explore="${selectedGroup}" class="link">Explore this family${ic('right',18)}</button></div>`
}
function families(){
 return `<div class="overline">Industrial task families</div>
 <div class="familyGrid"><div class="bigtype">${groups().slice(1).map((name,i)=>`<button data-group="${abc[i+1]}" aria-pressed="${selectedGroup===abc[i+1]}">${name}${ic('go',28)}</button>`).join('')}</div>
 <div id="familyPanel">${familyPanel()}</div></div>`
}
function metricPanel(){
 return `<div class="overline">Production efficiency</div>
 <h2>What gets delivered<br>in the time available<span>?</span></h2>
 <div class="measure">${[['B03','Accepted units','Count the cables that remain securely clipped after release. Compare delivered units over the same time budget.'],['C01','Sorting quality','Compare correct placements, misroutes and misses at a matched feed rate. Report net score alongside output.'],['C02','Usable length','Measure usable cable per unit of time, including stoppages and restarts.']].map(([id,t,b])=>`<a href="#poster/${id}"><small>${id} / ${local(cell(id)).title}</small><h3>${t}${ic('go')}</h3><p>${b}</p></a>`).join('')}</div>
 <div id="example">${compareOperations()}</div>`
}
function models(){
 return `<div class="overline">Model evaluation</div><h2>Compare policies<span>.</span></h2>
 <p class="deck">Match workcell, difficulty, input schedule and time budget. Results will include both production efficiency and order success.</p>
 ${jump('bench','Evaluation dashboard','go','primary')}`
}
const paperTitle="WorkcellBench: From Actions to Products in Industrial Robot Manipulation"
function citation(){
 return `<div class="cited"><div><div class="overline">Citation</div><h2>Cite WorkcellBench<span>.</span></h2>
 <p class="deck">Working title only. The authors, venue and year will be added when the paper is published.</p></div>
 <div class="citebox"><div class="row"><div class="gLayout"><button data-style="bib" aria-pressed="${style==='bib'}">BibTeX</button><button data-style="txt" aria-pressed="${style==='txt'}">Plain text</button></div>
 <button class="link" id="copy">${ic('file',16)}Copy draft</button></div>
 <pre id="bib">${citeText()}</pre><small id="copied" role="status"></small></div></div>
 <footer>${logo()}${jump('cover','Back to top','up')}</footer>`
}
function home(){
 header()
 const pages=[['cover',hero],['research',paper],...(!useOpening?[['film',film]]:[]),['challenge',challenge],['process',processClaim],['families',families],['aisle',()=>''],['metrics',metricPanel],['models',models],['citation',citation]]
 $('#home').innerHTML=pages.map(([id,fn])=>`<section id="${id}" class="${id==='film'||id==='aisle'?'wide':'wrap'}">${fn()}</section>`).join('')
}
const menuOptions=selected=>groups().map((label,i)=>`<option value="${abc[i]}" ${abc[i]===selected?'selected':''}>${label}</option>`).join('')
