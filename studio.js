/* Centered hand-off cover. */
function relayCover(){
 const stage=document.documentElement.dataset.opening==='live'
 const quality=innerWidth<=680?'mobile':compactScreen()?'compact':'wide'
 const src=stage?'handoff-120-'+quality:compactScreen()?'assets/english/relay-light':'assets/relay'
 return `<div class="handoff">
   <div class="relayIntro" lang="en">
    <h1><img class="titleMark" src="${markPath()}" alt=""><span class="titleWord">WorkcellBench</span></h1>
    <p>Robot productivity in dynamic workcells.</p>
   </div>
   <div class="bridge">
    ${useImageAlpha?'<img class="armLoop" alt="Two robot arms exchanging a workpiece." decoding="async" data-src="handoff-alpha-mobile.webp">':''}
    <video id="robot"  aria-label="Two PiPER arms pass a workpiece left to right, then right to left." data-src="${src}.webm" data-fallback="assets/english/relay-60-${quality}.webm" data-poster="${stage||compactScreen()?src+'.webp':src+'-still.png'}" preload="none" playsinline muted loop disablepictureinpicture></video>
   </div>
   <div class="relayFoot">
    <div class="entryLinks">${jump('aisle','Walk the aisle','go')}</div>
   </div>
  </div>`
}
