// C03 / T10, first two stops of 20261213-twist-v9-rt-L3-s201-s95.
// Each interval starts on the first stopped sample, at 12 Hz. These are
// output_m increments in one simulated run, not two independent trials.
const changeoverIntervals=[
 {stop:'First stop',restart:63,usableAt:871/12,meters:4.90},
 {stop:'Second stop',restart:156,usableAt:165,meters:0.00}
]
function comparisonChart(output){
 const span=165
 const rows=changeoverIntervals.map(({stop,restart,usableAt,meters})=>{
  const track=output?`<div class="timeBar" role="img" aria-label="${stop}. ${restart} seconds stopped, ${(usableAt-restart).toFixed(1)} seconds of startup waste, ${(span-usableAt).toFixed(1)} seconds of usable production">
   <i style="width:${restart/span*100}%"></i><i style="width:${(usableAt-restart)/span*100}%"></i><i style="width:${(span-usableAt)/span*100}%"></i></div>`:
   `<div class="reelSet"><span aria-hidden="true"><i></i><i></i><i></i><i></i></span>4 of 4</div>`
  return `<div class="stopRow"><b>${output?restart+' s':stop}</b>${track}${output?`<strong>${meters.toFixed(2)} m</strong>`:`<b class="restart">${ic('check',16)}Restarted</b>`}</div>`
 }).join('')
 return `<div class="stopRow stopLabels"><span>${output?'Restart time':'Interval'}</span><span>${output?'165 s per stop':'Reels replaced'}</span><span>${output?'Usable cable':'Line status'}</span></div>
 ${rows}
 <div class="timeKey">${output?'<span>Stopped</span><span>Startup waste</span><span>Usable cable</span>':ic('clock',15)+'165 seconds from each stop'}</div>`
}
function challenge(){
 const hd=document.documentElement.dataset.opening==='live'
 const path=hd?'assets/reel/C02-line':actionPath(cell('C03'))
 return `<figure class="cableScene">
  <div class="changeoverPicture">
   <img alt="" loading="lazy" decoding="async" src="${hd?path+'.webp':firstFrameURL('C03')}">
   <video id="changeover" muted playsinline loop disablepictureinpicture preload="none" data-src="${path}.mp4" aria-label="Two robot arms changing reels at the C03 cable workcell"></video>
  </div>
  <figcaption><a href="#poster/C03">C03 · Four-wire reel changeover ${ic('go',15)}</a><span>One simulated run</span></figcaption>
 </figure>
 <div class="cableCopy">
  <div class="overline">Dynamic conditions</div>
  <h2>Downtime cuts output<span>.</span></h2>
  <p>Twice, the arms replaced four reels. The slower restart left just 9 seconds to make cable.</p>
 </div>
 <div class="cableCompare">
  <div id="stopChart" aria-live="polite">${comparisonChart(true)}</div>
  <div class="cableLinks"><button id="compareOutput" aria-pressed="false" aria-controls="stopChart" class="link">Compare actions ${ic('right',16)}</button>
  <button id="scrapNote" aria-expanded="false" aria-controls="scrapText" class="link">Why zero? ${ic('down',15)}</button></div>
  <p id="scrapText" hidden>The line made 0.48 m in 9 seconds. The first 0.51 m after a restart is scrap.</p>
 </div>`
}
function toggleOutput(button){
 const actions=button.getAttribute('aria-pressed')!=='true'
 $('#stopChart').innerHTML=comparisonChart(!actions)
 button.setAttribute('aria-pressed',String(actions))
 button.innerHTML=actions?'Compare output '+ic('left',16):'Compare actions '+ic('right',16)
}
