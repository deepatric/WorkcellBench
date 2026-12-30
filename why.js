// The questions stay visible. Only the one-line explanation changes.
const whyComparison=(()=>{
 const rows=[
  ['Coordination','Can each arm do its part?','Can both arms work in sync?',
   'Each arm’s next move depends on the other.',
   '<path d="M2 6h6c7 0 8 16 16 16h6M2 22h6C15 22 16 6 24 6h6"/><circle cx="16" cy="14" r="3" fill="#f6f9fe"/>'],
  ['Adaptation','Can it follow a fixed plan?','Can it recover from disruptions?',
   'The clock keeps running during recovery.',
   '<path d="M26 8A11 11 0 1 0 27 18M26 2v7h-7M11 15l4 4 6-7"/>'],
  ['Productivity','Did it finish the job?','How much can it deliver in the same time?',
   'Only accepted output counts.',
   '<path d="M5 25v-6m7 6V13m7 12V8m7 17V3" stroke-width="3.6"/>']
 ]
 const left='Single tasks',right='WorkcellBench'
 const render=()=>`<article class="whyStudy" aria-labelledby="whyQuestion">
  ${chapterMark(1)}
  <h2 id="whyQuestion">What does task success miss<span>?</span></h2>
  <div class="whyMatrix" role="group" aria-labelledby="whyQuestion">
   <div class="whyHead" aria-hidden="true"><span></span><span>${left}</span><span>${right}</span></div>
   ${rows.map(([name,q1,q2,,icon],i)=>`<button type="button" aria-pressed="${i===0}" aria-controls="whyNote" aria-label="${name}. ${left}. ${q1} ${right}. ${q2}">
    <strong><svg width="32" height="28" viewBox="0 0 32 28" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${icon}</svg>${name}</strong>
    <span><small>${left}</small>${q1}</span>
    <span><small>${right}</small>${q2}</span>
   </button>`).join('')}
  </div>
  <p id="whyNote" role="status" aria-atomic="true">${rows[0][3]}</p>
 </article>`
 function bind(section){
  const buttons=$$('.whyMatrix button',section), note=$('#whyNote',section)
  let current=0
  buttons.forEach((button,i)=>{
   function select(){
    if(current===i)return
    buttons[current].setAttribute('aria-pressed','false')
    button.setAttribute('aria-pressed','true')
    current=i
    note.textContent=rows[i][3]
   }
   button.addEventListener('pointerenter',event=>{if(event.pointerType==='mouse')select()})
   button.addEventListener('focus',select)
   button.addEventListener('click',select)
  })
 }
 return {render,bind}
})()
