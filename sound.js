// Short, user-enabled mechanical cues. No audio files or decoding at startup.
;(() => {
  const Audio = window.AudioContext || window.webkitAudioContext
  const preference = 'workcellbench.sound'
  let wanted = false, context, master, air
  try { wanted = localStorage.getItem(preference) === 'on' } catch {}
  const active = new Set(), last = new Map()
  const cooldown = {type:48, hover:280, travel:240, click:90, poster:160}
  const running = () => wanted && !document.hidden && context?.state === 'running'

  function syncButtons(){
    const on = running()
    for(const button of document.querySelectorAll('.cellSound')){
      button.setAttribute('aria-pressed',String(on))
      button.title = on ? 'Mute sound' : 'Enable sound'
      button.setAttribute('aria-label',button.title)
    }
  }
  function connect(){
    if(!Audio || !wanted || document.hidden) return
    try {
      if(!context || context.state === 'closed'){
        context = new Audio()
        master = context.createGain()
        master.gain.value = .17
        master.connect(context.destination)
        air = context.createBuffer(1, Math.ceil(context.sampleRate * .55), context.sampleRate)
        const samples = air.getChannelData(0)
        for(let i = 0; i < samples.length; i++) samples[i] = Math.random()*2-1
        context.onstatechange = syncButtons
      }
      return context
    } catch { return null }
  }
  function restore(){
    const ctx = connect()
    if(ctx && ctx.state !== 'running') ctx.resume()?.catch(syncButtons)
  }
  function silence(){
    for(const source of active) source.stop()
    active.clear()
    last.clear()
    if(context?.state === 'running') context.suspend()?.catch(()=>{})
  }

  // Pitched impacts are short falling sines. Filtered air supplies the
  // key contact and the softer sliding sound between conveyor positions.
  function play(key){
    if(!running()) return
    const now = performance.now()
    if(now - (last.get(key) ?? -Infinity) < (cooldown[key] ?? 140)) return
    last.set(key,now)
    const start = context.currentTime + .004
    function voice(delay,length,from,to,amplitude,noise=false){
      const at = start + delay, end = at + length
      const source = noise ? context.createBufferSource() : context.createOscillator()
      const gain = context.createGain()
      let signal = source
      if(noise){
        source.buffer = air
        signal = context.createBiquadFilter()
        signal.type = 'bandpass'
        signal.Q.value = 1.2
        source.connect(signal)
      }
      signal.frequency.setValueAtTime(from,at)
      signal.frequency.exponentialRampToValueAtTime(to,end)
      gain.gain.setValueAtTime(0,at)
      gain.gain.linearRampToValueAtTime(amplitude,at+Math.min(.014,length*.08))
      gain.gain.exponentialRampToValueAtTime(.0001,end)
      signal.connect(gain)
      gain.connect(master)
      active.add(source)
      source.onended = () => active.delete(source)
      source.start(at)
      source.stop(end)
    }
    const slide = (at,len,pitch,amp) => voice(at,len,pitch,pitch*.36,amp,true)
    const tap = (at,pitch,amp) => {
      slide(at,.045,pitch*3.8,amp*1.75)
      voice(at,.074,pitch,pitch*.53,amp)
    }
    const rollers = () => {
      for(let i=1;i<=6;i++) tap(i*.438, i%2 ? 327 : 240, .055 + (i%2)*.035)
    }
    switch(key){
      case 'type': tap(0,470+Math.random()*130,.13); break
      case 'question': voice(0,.23,309,454,.23); break
      case 'belt': slide(0,.51,1260,.52); tap(.04,262,.35); rollers(); break
      case 'pulse': voice(0,.32,246,493,.24); rollers(); break
      case 'grid': case 'four': case 'one': {
        const pitch = {grid:392,four:294,one:196}[key]
        slide(0,.32,pitch*3,.41)
        tap(.065,pitch,.29)
        voice(.072,.37,pitch*.78,pitch*.5,.28)
        break
      }
      case 'mark': voice(0,.46,246,247,.29); voice(.056,.39,738,740,.1); break
      case 'title': voice(0,.48,370,370,.21); voice(.076,.46,494,494,.15); break
      case 'hover': tap(0,425,.088); break
      case 'travel': slide(0,.39,1090,.36); tap(.092,245,.18); break
      case 'poster': slide(0,.21,1560,.29); tap(.066,390,.2); break
      case 'click': tap(0,505,.17); break
      case 'on': tap(0,340,.16); voice(.044,.19,494,494,.19); break
    }
  }

  function makeButton(id){
    const b = document.createElement('button')
    b.id = id
    b.className = 'cellSound'
    b.type = 'button'
    b.innerHTML = '<svg width="21" height="21" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9h4l5-4v14l-5-4H3z"/><path class="soundMuted" d="m16 10 5 5m0-5-5 5"/><path class="soundWaves" d="M16 9a4 4 0 0 1 0 6m2.75-9a8 8 0 0 1 0 12"/></svg>'
    b.addEventListener('click', e => {
      if(!e.isTrusted) return
      wanted = b.getAttribute('aria-pressed') !== 'true'
      try { localStorage.setItem(preference, wanted ? 'on' : 'off') } catch {}
      if(!wanted) silence()
      else {
        const ctx = connect()
        if(ctx?.state === 'running') play('on')
        else if(ctx) ctx.resume()?.then(()=>play('on')).catch(syncButtons)
      }
      syncButtons()
    })
    return b
  }
  function opening(layer){
    const skip = layer.querySelector('#introSkip')
    if(!Audio || !skip || layer.querySelector('#introSound')) return
    const tools = document.createElement('div')
    tools.className = 'introTools'
    skip.before(tools)
    tools.append(makeButton('introSound'),skip)
    syncButtons()
    // A skip may interrupt a sequence of already scheduled roller impacts.
    const end = new MutationObserver(() => {
      if(layer.isConnected) return
      end.disconnect()
      for(const source of active) source.stop()
      active.clear()
    })
    end.observe(document.body,{childList:true})
  }
  window.cellSound = {play,opening}
  if(!Audio) return

  function ready(){
    const menu = document.querySelector('header .bar #open')
    if(menu && !document.querySelector('#headerSound')) menu.before(makeButton('headerSound'))
    connect()
    syncButtons()
    // The aisle mounts lazily. Its current stop changes for wheel, drag,
    // buttons and keyboard navigation alike. Ignore its initial selection.
    const aisle = document.getElementById('aisle')
    if(!aisle) return
    const current = () => aisle.querySelector('[data-stop][aria-current="true"]')
    let stop = current()
    new MutationObserver(() => {
      const next = current()
      if(stop?.isConnected && next && stop !== next) play('travel')
      stop = next
    }).observe(aisle,{subtree:true,childList:true,attributeFilter:['aria-current']})
  }
  if(document.readyState === 'complete') ready()
  else document.addEventListener('DOMContentLoaded',ready,{once:true})
  // A saved preference never bypasses a suspended browser audio context.
  for(const name of ['pointerdown','touchend','keydown','click']){
    document.addEventListener(name,e=>{
      if(e.isTrusted && wanted && !running() && !e.target.closest?.('.cellSound')) restore()
    },{capture:true,passive:true})
  }
  document.addEventListener('visibilitychange',()=>document.hidden ? silence() : restore())
  window.addEventListener('pagehide',silence)
  window.addEventListener('pageshow',e=>{if(e.persisted) restore()})

  let lastTarget, hoverTime = -Infinity
  function preview(e){
    if(!running() || e.pointerType==='touch') return
    const target = e.target.closest('.walkCell,[data-family-pick]')
    if(!target || target.contains(e.relatedTarget) || target.closest('[inert],.walking')) return
    const now = performance.now()
    if(target===lastTarget && now-hoverTime<1500) return
    lastTarget = target
    hoverTime = now
    play('hover')
  }
  document.addEventListener('pointerover',preview,{passive:true})
  document.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible')) preview(e)})
  document.addEventListener('click',e=>{
    if(!running() || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return
    const action = e.target.closest('button,a[href]')
    if(!action || action.matches('.cellSound,[data-stop],[data-walk="next"],[data-walk="prev"]')) return
    play(action.matches('a[href^="#poster/"]') ? 'poster' : 'click')
  })
})()
