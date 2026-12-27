// The cable example uses the original comparison data and the same video node.
// Its visibility, decoder lifetime and deep links stay with the main site.
;(() => {
  if (document.documentElement.dataset.edition !== 'scroll') return
  const section = document.querySelector('#challenge')
  const picture = section.querySelector('.changeoverPicture')
  const movie = picture.querySelector('video')
  const enabled = matchMedia('(prefers-reduced-motion: no-preference) and (min-height: 555px) and (min-width: 330px)')
  const portrait = matchMedia('(max-aspect-ratio: 11/10), (max-width: 760px)')
  const [first, second] = changeoverIntervals
  const stage = document.createElement('div')
  stage.className = 'reelStory'
  stage.innerHTML = `
    <div class="reelVeil"></div>
    <div class="reelInside wrap">
      <div class="reelCaption">
        <a class="overline" href="#poster/C02">C02 · Cable production ${ic('go',16)}</a>
        <div class="reelSlides" aria-live="polite" aria-atomic="true">
          <div>
            <h2>Two restarts.<br>Same output<span>?</span></h2>
            <p>The line stopped twice. Both times, the arms replaced all four reels and restarted the machine.</p>
          </div>
          <div hidden>
            <h2>The clock<br>keeps running<span>.</span></h2>
            <p>We count 165 seconds from each stop. The first restart left 102 seconds for production. The second left just 9.</p>
            <div class="reelTimes">
              <div><small>First restart</small><strong>${first.restart} <span>s</span></strong></div>
              <div><small>Second restart</small><strong>${second.restart} <span>s</span></strong></div>
            </div>
          </div>
          <div hidden>
            <h2>The difference<br>was 4.90 m<span>.</span></h2>
            <p>The first 0.51 m after each restart goes to scrap. The second restart produced just 0.48 m before time ran out.</p>
            ${jump('process','Why it matters','down')}
          </div>
        </div>
      </div>
      <div class="reelChart" hidden>
        ${comparisonChart(true)}
        <p>Two intervals from one simulated reference run.</p>
      </div>
      <div role="group" aria-label="Cable production story" class="reelSteps">
        <i aria-hidden="true"></i>
        <button>Changeover</button><button>Downtime</button><button>Usable output</button>
      </div>
    </div>`
  const slides = [...stage.querySelector('.reelSlides').children]
  const chart = stage.querySelector('.reelChart')
  const steps = [...stage.querySelectorAll('button')]
  const indicator = stage.querySelector('.reelSteps i')
  const shade = stage.querySelector('.reelVeil')
  let frame = 0, current = -1, visible = false, posterTimer
  let sticky = null, aperture = null
  const clamp = n => Math.max(0, Math.min(1, n))
  function ramp(value, start, end) {
    const t = clamp((value - start) / (end - start))
    return t * t * (3 - 2 * t)
  }
  function scrollRange() {
    // Only the section offset moves while scrolling. Re-read the sticky
    // geometry when the viewport, header or section changes size.
    const rect = section.getBoundingClientRect()
    if (!sticky || sticky.sectionHeight !== rect.height) {
      sticky = { top:parseFloat(getComputedStyle(stage).top), height:stage.clientHeight, sectionHeight:rect.height }
    }
    return { offset: rect.top - sticky.top, distance: rect.height - sticky.height }
  }
  function render() {
    frame = 0
    if (!stage.isConnected || section.parentElement.hidden) return
    const { offset, distance } = scrollRange()
    if (!(distance > 0)) return
    const progress = -offset / distance
    const scene = progress < .31 ? 0 : progress < .68 ? 1 : 2
    if (scene !== current) {
      current = scene
      slides.forEach((node, i) => {
        node.hidden = i !== scene
        steps[i].setAttribute('aria-pressed', String(i === scene))
      })
      chart.hidden = scene !== 2
      stage.dataset.scene = scene
    }
    const narrow = portrait.matches
    const open = ramp(progress, -.055, .42)
    const entry = .72 + .28 * ramp(progress, -.35, -.022)
    const dim = ramp(progress, .54, .72)
    const centerX = narrow ? 50 : 72.5
    const centerY = narrow ? 60.5 : 46
    const x = centerX + (50 - centerX) * open
    const y = centerY + (50 - centerY) * open
    const w = (narrow ? 44 : 22) * entry * (1 - open) + 50 * open
    const h = (narrow ? 21.5 : 39) * entry * (1 - open) + 50 * open
    const cut = Math.min(w,h) * .81 * (1 - open)
    // A single aperture opens around the four reels. No seeking or frame copies.
    if (open === 1) {
      if (aperture !== 'none') picture.style.clipPath = aperture = 'none'
    } else {
      const points = [[x-w+cut,y-h],[x+w-cut,y-h],[x+w,y-h+cut],[x+w,y+h-cut],
                      [x+w-cut,y+h],[x-w+cut,y+h],[x-w,y+h-cut],[x-w,y-h+cut]]
      const path = 'polygon(' + points.map(([a,b])=>a.toFixed(2)+'% '+b.toFixed(2)+'%').join(',') + ')'
      if (aperture !== path) picture.style.clipPath = aperture = path
    }
    const dx = narrow ? 0 : 22.5 - 4.5 * open - 18 * dim
    const dy = narrow ? 4 + open * 8 - 16 * dim : (-8 + 3 * open) * (1 - dim)
    const scale = narrow ? 1.03 - open * .03 : .94 + open * .06
    movie.style.transform = 'translate3d('+dx+'%,'+dy+'%,0) scale('+scale+')'
    shade.style.opacity = ramp(progress, 0, .11)
    picture.style.opacity = 1 - dim * .86
    indicator.style.transform = 'scaleX(' + clamp((progress + .09) / 1.05) + ')'
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(render)
  }
  steps.forEach((button, index) => button.addEventListener('click', () => {
    const { offset, distance } = scrollRange()
    window.scrollTo({top: scrollY + offset + distance * [0,.48,.87][index], behavior:'smooth'})
  }))
  const watcher = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting && entry.intersectionRatio >= .055
    clearTimeout(posterTimer)
    if (visible) {
      window.addEventListener('scroll', schedule, {passive:true})
      schedule()
      // A continuous, slow scroll can keep the main media scheduler waiting.
      // Reveal the still in that case without starting a second decoder.
      posterTimer = setTimeout(() => {
        if (canShow() && !movie.hasAttribute('poster')) movie.poster = movie.dataset.poster
      }, 125)
    } else {
      window.removeEventListener('scroll', schedule)
      cancelAnimationFrame(frame)
      frame = 0
    }
  }, {threshold:.055})
  function configure() {
    sticky = aperture = null
    if (enabled.matches) {
      const live = document.documentElement.dataset.opening === 'live'
      if (!movie.hasAttribute('src')) {
        if (live) movie.dataset.src = 'assets/reel/C02-line.mp4'
        else if (innerWidth >= 1280) movie.dataset.src = actionPath(cell('C02')) + '.mp4'
      }
      section.append(stage)
      stage.prepend(picture)
      watcher.observe(section)
      // An ordinary visit starts on the cover. The intersection observer
      // computes the aperture only when this chapter comes into view.
      if (location.hash === '#challenge') render()
    } else if (stage.isConnected) {
      watcher.disconnect()
      clearTimeout(posterTimer)
      visible = false
      if (document.documentElement.dataset.opening !== 'live') movie.dataset.src = previewPath(cell('C02')) + '.mp4'
      window.removeEventListener('scroll', schedule)
      section.querySelector('.whyCopy').after(picture)
      picture.style.removeProperty('clip-path')
      picture.style.removeProperty('opacity')
      movie.style.removeProperty('transform')
      stage.remove()
    }
  }
  enabled.addEventListener('change', configure)
  window.addEventListener('resize', () => { sticky = null; if (visible) schedule() })
  configure()
  // Buffer on approach, before the polygon begins to open. A direct
  // challenge link starts natively via the main media scheduler.
  if (document.documentElement.dataset.opening === 'live' && /^https?:$/.test(location.protocol)) {
    const approach = new IntersectionObserver(([entry])=>{
      if(!entry.isIntersecting || document.hidden || sub || document.getElementById('opening'))return
      if(!movie.hasAttribute('src')&&!navigator.connection?.saveData){
        movie.poster=movie.dataset.poster
        movie.preload='auto'
        movie.src=movie.dataset.src
      }
      approach.disconnect()
    },{rootMargin:'0px 0px 65% 0px'})
    approach.observe(section)
  }
})()
