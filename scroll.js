// One screen for C02. Buffer its video on approach and let the page's
// observer own playback, release and the reduced-motion preference.
;(()=>{
 const movie=document.getElementById('changeover')
 const note=document.getElementById('scrapNote'),text=document.getElementById('scrapText')
 note.onclick=()=>{
  text.hidden=!text.hidden
  note.setAttribute('aria-expanded',String(!text.hidden))
 }
 if(!movie||navigator.connection?.saveData||!/^https?:$/.test(location.protocol))return
 const approach=new IntersectionObserver(([entry])=>{
  if(!entry.isIntersecting||!canShow()||document.getElementById('opening'))return
  if(!movie.hasAttribute('src')){
   movie.poster=movie.dataset.poster
   movie.preload='auto'
   movie.src=movie.dataset.src
  }
  approach.disconnect()
 },{rootMargin:'0px 0px 45% 0px'})
 approach.observe(movie)
})()
