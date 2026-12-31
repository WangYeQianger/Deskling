// A single WebGL context drives every model. Camera views use fixed yaw so
// creators can compare markings without the cursor moving the face.
'use strict'
function createPlayer(pet, onSleep, onError) {
  const host = window.petHost
  const $ = selector => document.querySelector(selector)
  const stage = $('#stage'), canvas = $('canvas'), space = $('#space')
  if (host) canvas.width = canvas.height = 400
  let paint = createRenderer(canvas)
  let fixed = null, failed = false
  const now = () => performance.now()
  let sleeping = false, lastTouch = now(), happyAt = -5000, spinAt = -5000
  let grip, drag = false, drop = -5000, offsetX = 0, offsetY = 0, sway = 0
  let targetX = 0, targetY = 0, lookX = 0, lookY = 0, stroke = null
  let sleep = 0, held = 0, last = -100, nextBlink = now() + 3500, settled = false
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  let volt = null, compactVolt = false
  function finishVolt() {
    if (!volt) return
    const scene = volt
    volt = null
    try {
      scene.fx?.dispose()
    } finally {
      // Put the original WebGL canvas back, including any studio drag offset.
      space.prepend(stage)
      lastTouch = now()
      last = -100
      settled = false
      if (host) host.endVolt()
      else $('#volt').focus({ preventScroll: true })
    }
  }
  function startVolt(home) {
    if (!home) return finishVolt()
    if (volt) return
    if (!pet.volt || grip || failed || canvas.getContext('webgl2')?.isContextLost()) {
      host?.endVolt()
      return
    }
    volt = { home: { ...home, reduced: motion.matches, compact: compactVolt }, nap: sleep }
    rest(false)
    sleep = sway = held = 0
    happyAt = spinAt = drop = -5000
    stroke = null
    $('#love').hidden = true
  }
  if (host) {
    // Desktop playback can only start from the native menu.
    host.onVolt(startVolt)
  } else {
    $('#volt').onclick = () => {
      const r = stage.getBoundingClientRect()
      startVolt({ x: r.x + r.width/2, y: r.y + r.height/2, size: r.width })
    }
    const cancel = event => {
      if (!volt) return
      event.preventDefault()
      event.stopPropagation()
      finishVolt()
    }
    window.addEventListener('click', cancel, true)
    window.addEventListener('keydown', event => {
      if (event.key === 'Escape') cancel(event)
    })
    window.addEventListener('resize', finishVolt)
    document.addEventListener('visibilitychange', () => { if (document.hidden) finishVolt() })
  }
  motion.addEventListener('change', finishVolt)
  window.addEventListener('pagehide', finishVolt)
  canvas.addEventListener('webglcontextlost', finishVolt)
  function rest(value) {
    sleeping = value
    lastTouch = now()
    onSleep(value)
    $('#dream').hidden = !sleeping
    if (value) happyAt = spinAt = -5000
  }
  function pat() {
    rest(false)
    happyAt = now()
    stroke = null
  }
  function camera(angle) {
    fixed = angle === 'live' ? null : Number(angle)*Math.PI/180
    spinAt = -5000
    settled = false
    for (const b of document.querySelectorAll('[data-angle]')) {
      b.setAttribute('aria-pressed', String(b.dataset.angle === angle))
    }
    center()
  }
  function spin() {
    camera('live')
    rest(false)
    spinAt = now()
  }
  function center() {
    offsetX = offsetY = 0
    stage.style.translate = ''
  }
  function choose(next) {
    finishVolt()
    pet = next
    failed = false
    happyAt = drop = -5000
    sleep = held = sway = 0
    stroke = null
    $('#dream').style.cssText = ''
    rest(false)
    camera('live')
  }
  function pointer(x, y) {
    if (grip || volt) return
    const rect = canvas.getBoundingClientRect()
    const u = ((x - rect.left) / rect.width - .5) * 170
    const v = (.5 - (y - rect.top) / rect.height) * 170
    const norm = Math.hypot(u, v - 20, 65)
    targetX = u / norm
    targetY = (20 - v) / norm
    const [cx,cy,w,h] = pet.head.map((x,i)=>x+(pet.sleepyHead[i]-x)*sleep)
    if (Math.hypot((u-cx)/w,(v-cy)/h) > 1) stroke = null
    else if (!stroke || now() - stroke.time > 1100) stroke = {x:u,time:now()}
    else if (Math.abs(u - stroke.x) > 23 && now() - happyAt > 1100) pat()
  }
  if (host) {
    host.pointer(pointer)
    host.onSleep(() => rest(!sleeping))
    host.onSpin(spin)
  } else {
    window.addEventListener('pointermove', e => pointer(e.clientX,e.clientY))
  }
  stage.onpointerdown = e => {
    if (e.button !== 0 || grip || volt) return
    stage.setPointerCapture(e.pointerId)
    grip = {x:e.screenX,y:e.screenY,id:e.pointerId}
    rest(false)
    spinAt = happyAt = -5000
  }
  stage.onpointermove = e => {
    if (!grip || e.pointerId !== grip.id) return
    const dx = e.screenX-grip.x, dy = e.screenY-grip.y
    if (!drag && Math.hypot(dx,dy)<4) return
    if (!drag) host?.beginDrag()
    drag = true
    sway = Math.max(-.27, Math.min(.27, sway - dx*.009))
    grip.x = e.screenX; grip.y = e.screenY
    if (!host) {
      const bound = (n,a,b) => Math.max(a,Math.min(n,b))
      const side = stage.offsetWidth / 2
      const x = Math.max(0, space.clientWidth/2 - side), y = Math.max(0, space.clientHeight/2 - side)
      offsetX = bound(offsetX+dx,-x,x)
      offsetY = bound(offsetY+dy,-y,y)
      stage.style.translate = offsetX+'px '+offsetY+'px'
    }
  }
  stage.onpointercancel = stage.onpointerup = stage.onlostpointercapture = e => {
    if (grip?.id !== e.pointerId) return
    if (drag) { host?.endDrag(); drop = now() }
    else if (e.type === 'pointerup') pat()
    grip = null; drag = false; lastTouch = now()
  }
  const ease = x => { x = Math.max(0, Math.min(1,x)); return x*x*(3-2*x) }
  function tick(t) {
    if (volt) {
      try {
        // The native resize must reach the renderer before measuring the scene.
        if (!volt.fx) {
          document.body.append(stage)
          volt.fx = createVolt(stage, canvas, volt.home, volt.nap, pet)
          volt.since = t
          if (!host) $('#stop-volt').focus({ preventScroll: true })
        }
        if (t === volt.since || t-last >= 30) {
          last = t
          if (!volt.fx.draw(t-volt.since, paint)) finishVolt()
        }
      } catch (error) {
        finishVolt()
        onError(error.message)
      }
      if (volt) return requestAnimationFrame(tick)
    }
    const dt = t-last
    if (failed) return requestAnimationFrame(tick)
    if (dt < (drag || t-spinAt<1800 || t-drop<550 ? 22 : 49)) return requestAnimationFrame(tick)
    last = t
    if (!sleeping && !grip && t-lastTouch>300000) rest(true)
    if (t > nextBlink+180) nextBlink = t+3000+Math.random()*1800
    const live = 1-Math.exp(-dt/92)
    if (pet.sleepMs) {
      const progress = dt / pet.sleepMs
      sleep = Math.max(0, Math.min(1, sleep + (sleeping ? progress : -progress*1.46)))
      if (pet.dream && sleeping) {
        const [x,y]=pet.dream
        $('#dream').style.left = (70+(x/1.7-20)*sleep)+'%'
        $('#dream').style.top = (22+(28-y/1.7)*sleep)+'%'
      }
    } else sleep += ((sleeping?1:0)-sleep)*(1-Math.exp(-dt/240))
    held += ((drag?1:0)-held)*live
    lookX += (targetX-lookX)*live; lookY += (targetY-lookY)*live
    sway *= Math.exp(-dt/160)
    const happy = 1-ease((t-happyAt-660)/450)
    const turn = ease((t-spinAt)/1600)
    const breath = (.5-.5*Math.cos(t*.00178))*sleep
    const blink = Math.max(sleep,happy,Math.max(0,1-Math.abs(t-nextBlink-90)/90))
    const awake = fixed === null ? (1-sleep)*(1-held)*(1-happy) : 0
    // Keep the last WebGL frame between blinks when the pointer is still.
    const quiet = !sleeping && !drag && sleep<.002 && held<.002 && t-drop>600 &&
      !blink && turn===1 && Math.hypot(lookX-targetX,lookY-targetY)<.004
    if (quiet && settled) return requestAnimationFrame(tick)
    settled = quiet
    $('#love').hidden = happy < .15
    try {
      const started = now()
      paint(pet.model, {
        sleep, breath, happy, held, blink, lookX:lookX*awake, lookY:lookY*awake,
        yaw:fixed ?? (lookX*.30*awake + turn*Math.PI*2), pitch:lookY*.115*awake,
        tilt:sway+.045*held*Math.sin(t*.009)+happy*.11*Math.sin((t-happyAt)*.009),
        up:held*17+4*Math.sin(turn*Math.PI),
        step:Math.sin(t*.009), squash:Math.exp(-(((t-drop-160)/78)**2))
      })
      // Reuse the existing coat mesh on machines that struggle with the small model.
      if (pet.volt && now()-started > 120) compactVolt = true
    } catch(error) {
      failed = true
      onError(error.message)
    }
    requestAnimationFrame(tick)
  }
  canvas.addEventListener('webglcontextlost', event => event.preventDefault())
  canvas.addEventListener('webglcontextrestored', () => {
    paint = createRenderer(canvas)
    failed = settled = false
  })
  $('#petting').onclick = pat
  $('#spin').onclick = spin
  $('#sleep').onclick = () => rest(!sleeping)
  for (const b of document.querySelectorAll('[data-angle]')) b.onclick = () => camera(b.dataset.angle)
  $('#size').onclick = event => {
    center()
    event.currentTarget.setAttribute('aria-pressed', String(stage.classList.toggle('small')))
  }
  window.addEventListener('resize', center)
  requestAnimationFrame(tick)
  return { choose }
}
