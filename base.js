'use strict'
const $=(s,p=document)=>p.querySelector(s), $$=(s,p=document)=>[...p.querySelectorAll(s)]
const params=new URLSearchParams(location.search)
const groups=()=>['All','Machining','Assembly','Production','Handling','Packaging','Equipment']
const abc='*ABCDEF'
const groupName=c=>groups()[abc.indexOf(c.group)]
const cell=id=>CELLS.find(c=>c.id===id)
const local=c=>c.en
const actionPath=c=>(c.id==='D02'?'assets/english/':'assets/actions/')+c.id
const fullPath=c=>location.protocol==='file:'?'assets/full/'+c.t+'.mp4':'assets/runs/'+c.id+'.mp4'
const stepPath=c=>(c.id==='D02'?'assets/english/':'assets/steps/')+c.t
const shot=c=>c.id==='D02'?'assets/english/T09-still.jpg':'assets/stills/'+c.t+'.jpg'
const symbol={
 right:'M4 12h16m-7-7 7 7-7 7',left:'M20 12H4m7-7-7 7 7 7',up:'M12 20V4m-7 7 7-7 7 7',down:'M12 4v16m-7-7 7 7 7-7',go:'M5 19 19 5M5 5h14v14',
 menu:'M2 8h20M2 16h20',cross:'M5 5l14 14M5 19 19 5',grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 box:'M12 2 3 7v10l9 5 9-5V7l-9-5ZM3 7l9 5 9-5m-9 5v10',wire:'M12 2 3 7v10l9 5 9-5V7l-9-5ZM3 7l9 5 9-5m-9 5v10M12 2v10L3 17m9-5 9 5',
 download:'M12 3v13m-5-5 5 5 5-5M3 16v5h18v-5',file:'M5 2h10l4 4v16H5zM14 2v5h5M9 12h6m-6 4h6',
 code:'M7 6l-6 6 6 6M17 6l6 6-6 6M14 3l-4 18',data:'M3 6a9 4 0 1 0 18 0A9 4 0 1 0 3 6ZM3 6v12c0 5 18 5 18 0V6M3 12c0 5 18 5 18 0',
 expand:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
 reset:'M3 10a9 9 0 1 1 2 8M3 4v6h6',check:'M3 12l6 6L21 6',clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 6v6l4 2'
}
const ic=(s,size=20)=>`<svg width="${size}" height="${size}" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7"><path d="${symbol[s]}"/></svg>`
