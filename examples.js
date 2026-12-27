// Matched, illustrative cases. This section uses the workcell acceptance rules,
// not scores from a pair of models.
const examples={
 dock:{id:'B05',title:'Sequence',minutes:3,n:6,unit:'accepted',
  rule:'Test the port after tightening both screws.',
  labels:['Test after tightening','Test before tightening'],result:'B tests the port before the dock is complete.',
  fix:'Move the test after both screws',fixed:'Both docks now pass inspection.'},
 clip:{id:'B03',title:'Stability',minutes:5,n:10,unit:'secured',
  rule:'Each cable must stay in its own clip after release.',
  labels:['All ten stay clipped','Three spring free'],result:'Only seven cable ends stay secure in B.',
  fix:'Secure all ten in B',fixed:'Both orders now pass.'},
 sort:{id:'C01',title:'Sorting',minutes:1,n:10,unit:'net score',
  rule:'Each correct delivery earns a point. Each misroute costs one.',
  labels:['Ten correct','One misrouted'],result:'B scores (9 − 1) / 10 = 0.80.',
  fix:'Correct the misroute',fixed:'All ten parcels reach the right basket.'}
}
function compareOperations(){
 return `<div class="selectCase" role="group" aria-label="Compare production outcomes">${Object.entries(examples).map(([key,x])=>`<button data-case="${key}" aria-pressed="${exampleKey===key}"><span>${x.title}</span><small>${x.id}</small></button>`).join('')}</div>
 <div id="rates" aria-live="polite">${rates()}</div>`
}
function caseBrief(){
 const x=examples[exampleKey],c=cell(x.id)
 return `<a class="kicker" href="#poster/${c.id}">Illustration · ${c.id} ${local(c).title} ${ic('go',15)}</a>
 <div class="definition">${x.rule}</div>`
}
function updateExample(){
 $$('[data-case]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.case===exampleKey)))
 $('#metrics .demoBrief').innerHTML=caseBrief()
 $('#rates').innerHTML=rates()
}
function casePicture(pass,x){
 if(x.id==='B05'){
  const items=['Board','Cover','Screw 1','Screw 2','Test','Transfer']
  const order=pass?[0,1,2,3,4,5]:[0,1,4,2,3,5]
  return `<ol class="process" aria-label="Assembly order">${order.map(j=>`<li class="${j===4?'tested':''}">${items[j]}</li>`).join('')}</ol>`
 }
 if(x.id==='B03')return `<div class="clipStrip" role="img" aria-label="${pass?10:7} secured cables">${Array.from({length:10},(_,k)=>`<i class="${pass||![2,5,7].includes(k)?'locked':'loose'}"><u></u></i>`).join('')}</div>`
 return `<div class="sortStrip" role="img" aria-label="${pass?'All ten deliveries correct':'The sixth parcel went to the wrong basket'}">${Array.from({length:10},(_,k)=>`<i class="${!pass&&k===5?'misroute':''}">${ic(!pass&&k===5?'cross':'check',17)}</i>`).join('')}</div>`
}
function rates(){
 const x=examples[exampleKey]
 const chart=[0,1].map(i=>{
  const pass=!i||retest
  const count=x.id==='B05'?(pass?1:0):x.id==='B03'?(pass?10:7):(pass?'1.00':'0.80')
  return `<div class="runLane ${pass?'accepted':'unverified'}">
   <div class="runCaption"><b>${i?'B':'A'}</b><span>${x.labels[pass?0:1]}</span>
    <span class="runSuccess">${x.id==='B05'?'Steps':'Placements'} <b>${x.n}/${x.n}</b></span></div>
   <div class="outcome">${casePicture(pass,x)}<strong>${count}<small>${x.unit}</small></strong></div></div>`
 }).join('')
 return `<div class="runHead">${ic('clock',18)}${x.minutes} minute${x.minutes===1?'':'s'} each · Same workcell</div>${chart}
 <div class="factor">${retest?x.fixed:x.result}</div>
 <button class="changeOrder link" id="changeOrder" aria-pressed="${retest}">${ic(retest?'reset':'right',17)}${retest?'Restore comparison':x.fix}</button>`
}
