// Three design principles. These drawings are schematic, not run data.
const whyComparison=(()=>{
 const icons=[
  `<g transform="translate(8 0)">
   <path d="M12 101H198" class="guide"/>
   <rect x="18" y="74" width="153" height="16" rx="8" class="metal"/>
   <path d="M29 91v10m128-10v10M21 70h149"/>
   ${Array.from({length:9},(_,i)=>`<circle cx="${28+i*16.6}" cy="82" r="3.1" class="roller"/>`).join('')}
   <g class="cargo">${[29,69,109].map((x,i)=>`<g transform="translate(${x} 40)"><rect width="30" height="29" rx="2" class="${i===2?'orange':'metal'}"/><path d="M10 0v9h10V0M6 23h7"/></g>`).join('')}</g>
   <circle cx="169" cy="36" r="24" class="paper"/><path d="M163 6h12m-6 0v6m17 7 4-4" />
   <circle cx="169" cy="36" r="18.5" stroke-dasharray="1 8.68" class="guide"/>
   <path d="M169 36V22" class="hand accent"/><path d="m169 36 10 6"/><circle cx="169" cy="36" r="1.8" class="orange"/>
  </g>`,
  `<path d="M20 101H203" class="guide"/>
   <rect x="48" y="19" width="72" height="81" rx="5" class="paper"/>
   <rect x="69" y="14" width="30" height="10" rx="3" class="metal"/>
   ${[40,58,76].map((y,i)=>`<g transform="translate(60 ${y})"><path class="accent check" style="--delay:${i*.15}s" d="m0 0 4 4 7-9"/><path d="M19 0h23" class="guide"/></g>`).join('')}
   <path d="m106 50 39-17 40 17v34l-40 17-39-17Z" class="paper"/>
   <path d="m106 50 39 17 40-17v34l-40 17V67" class="metal"/>
   <path d="m121 43 40 17v13l10-4V56l-40-17Z" class="orange"/><path d="m114 75 15 6m-15-1 9 4"/>
  `,
  `<g transform="translate(0 2)">
   <path d="M14 97h192M47 81v16m63-16v16m63-16v16" class="guide"/>
   <g transform="translate(47 49)">
    <circle r="32" class="paper"/><path d="M-23 0Q0-31 23 0 0 31-23 0Z" class="metal"/>
    <circle r="9" class="orange"/><circle r="3.5" class="paper"/>
   </g>
   <g transform="translate(110 49)">
    <circle r="32" class="paper"/><path d="M-17 12H17v6H-17Z" class="metal"/>
    <g class="probe"><path d="M-7-21H7v15a7 7 0 0 1-14 0Z" class="metal"/><path d="M0 1v8m-4-4 4 4 4-4" class="accent"/></g>
   </g>
   <g transform="translate(173 49)">
    <circle r="32" class="paper"/>
    ${[4,11,7,19,12,6,10,4].map((v,i)=>`<path class="wave ${i>1&&i<5?'accent':''}" style="--delay:-${i*.14}s" d="M${-21+i*6} -${v}v${v*2}"/>`).join('')}
   </g>
  </g>`
 ]
 const claims=[
  ['Productivity','Accepted output per unit of time shows how well two arms coordinate, adapt and recover.'],
  ['Full-order delivery','Individual actions can succeed while an order falls short. We check the full delivery for quantity and quality.'],
  ['Multimodal sensing','Our workcells are designed to combine camera views, tactile feedback from force sensors and sounds from the production process.']
 ]
 function render(){
  return `<article class="whyStudy" aria-labelledby="whyQuestion">
   ${chapterMark(1)}
   <h2 id="whyQuestion">From actions to products<span>.</span></h2>
   <div class="claimGrid">${claims.map(([heading,copy],i)=>`<section class="claim">
    <svg viewBox="0 0 220 112" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[i]}</svg>
    <div><h3>${heading}</h3><p>${copy}</p></div>
   </section>`).join('')}</div>
  </article>`
 }
 return {render}
})()
