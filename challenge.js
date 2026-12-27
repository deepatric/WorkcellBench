// C02 / T10, first two stops of 20261213-twist-v9-rt-L3-s201-s95.
// Each interval starts on the first stopped sample (12 Hz). Lengths are
// increments of output_m. These windows are not independent model trials.
const changeoverIntervals=[
 {stop:'First stop',restart:63,usableAt:871/12,meters:4.90},
 {stop:'Second stop',restart:156,usableAt:165,meters:0.00}
]
function comparisonChart(output){
 const span=165
 const rows=changeoverIntervals.map(({stop,restart,usableAt,meters})=>{
  const track=output?`<div class="timeBar" role="img" aria-label="${restart} seconds stopped, ${(usableAt-restart).toFixed(1)} seconds of startup waste, ${(span-usableAt).toFixed(1)} seconds of usable production">
   <i style="width:${restart/span*100}%"></i><i style="width:${(usableAt-restart)/span*100}%"></i><i style="width:${(span-usableAt)/span*100}%"></i></div>`:
   `<div class="reelSet"><span aria-hidden="true"><i></i><i></i><i></i><i></i></span>4 of 4</div>`
  return `<div class="stopRow"><b>${stop}</b>${track}${output?`<strong>${meters.toFixed(2)} m</strong>`:`<b class="restart"><svg width="17" height="17" viewBox="0 0 18 18" aria-hidden="true"><path d="m2 9 4 4 10-10" stroke="currentColor" stroke-width="2" fill="none"/></svg>Restarted</b>`}</div>`
 }).join('')
 return `<div class="stopRow stopLabels"><span>Interval</span><span>${output?'165 s from stop':'Reels replaced'}</span><span>${output?'Usable cable':'Line status'}</span></div>
 ${rows}
 <div class="timeKey">${output?'<span>Stopped</span><span>Startup waste</span><span>Usable cable</span>':ic('clock',15)+'165 seconds from each stop'}</div>`
}
function challenge(){
 const hd=document.documentElement.dataset.opening==='live'
 const path=hd?'assets/reel/C02-line':actionPath(cell('C02'))
 return `<div class="whyCopy">
  <a class="overline" href="#poster/C02">C02 · Cable production ${ic('go',15)}</a>
  <h2>Two successful <br>restarts.<br>Same output<span>?</span></h2>
  <div class="outcomeStory" aria-live="polite">
   <p>Both times, the arms replaced all four reels and restarted the line. How much usable cable did the line produce in the first 165 seconds after each stop?</p>
   <p hidden>The first 0.51 m after each restart is scrap. The first restart left 102 seconds for production. The second left just 9 seconds, enough for only 0.48 m.</p>
  </div>
 </div>
 <div class="changeoverPicture"><video id="changeover" muted playsinline loop disablepictureinpicture preload="none" data-poster="${hd?path+'.webp':path+'.jpg'}" data-src="${hd?path:previewPath(cell('C02'))}.mp4" aria-label="Two robot arms changing reels at the C02 cable workcell"></video></div>
 <div id="stopChart" aria-live="polite">${comparisonChart(false)}</div>
 <div class="whyActions">
  <div class="buttons"><button id="compareOutput" class="primary" aria-controls="stopChart">Compare output ${ic('right',18)}</button>
  ${jump('process','Why it matters','down')}</div>
  <p>Two intervals from one simulated reference run.</p>
 </div>`
}
function toggleOutput(button){
 const output=$('#challenge').classList.toggle('showOutput')
 $$('.outcomeStory p').forEach((p,i)=>p.hidden=(i!==Number(output)))
 $('#stopChart').innerHTML=comparisonChart(output)
 button.innerHTML=output?'Compare actions '+ic('left',18):'Compare output '+ic('right',18)
}
