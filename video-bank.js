// Delivery mode and background poster loading. The detail reader uses actual.js.
function webDelivery(){
 return document.documentElement.dataset.opening==='live'&&/^https?:$/.test(location.protocol)&&params.get('quality')!=='original'
}
const clipBank=(()=>{
 const enabled=webDelivery()
 let started=false,posterTimer
 function setup(){
  if(started||!enabled||!sharedSheets||navigator.connection?.saveData||
     ['slow-2g','2g'].includes(navigator.connection?.effectiveType))return
  started=true
  posterTimer=setTimeout(()=>{
   if(document.hidden||!navigator.onLine||sub||['overview','aisle','workcell'].includes(at))return
   for(const c of CELLS)sheetImage(c,'low')
  },650)
 }
 function route(h){
  if(h==='challenge')clearTimeout(posterTimer)
  if(h.split('/')[0]==='list')setup()
 }
 if(enabled)window.addEventListener('load',()=>{
  if(!document.getElementById('opening'))setTimeout(setup,400)
 },{once:true})
 return {setup,route}
})()
