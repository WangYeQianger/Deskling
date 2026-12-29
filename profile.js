// This path accepts data only. Neither a JavaScript model nor a photo is part of a profile.
const DesklingProfile = (() => {
  'use strict'
  const options = {
    ears: ['pointed', 'round', 'floppy', 'long', 'tufted', 'corgi', 'lop'],
    tail: ['curled', 'long', 'puff', 'none'],
    build: ['slim', 'round', 'plump'],
    muzzle: ['short', 'long']
  }
  const colors = ['fur', 'chest', 'eyes', 'nose']
  const spots = ['leftEar', 'rightEar', 'leftEye', 'rightEye', 'forehead',
    'back', 'tailTip', 'leftPaw', 'rightPaw', 'leftCrown', 'rightCrown', 'rump']

  function fields(data, keys, path) {
    if (!data || typeof data !== 'object' || Array.isArray(data)) throw Error(path + ' must be an object')
    for (const key of Object.keys(data)) {
      if (!keys.includes(key)) throw Error('Unknown field in ' + path + ': ' + key.slice(0, 48))
    }
    for (const key of keys) {
      if (!Object.hasOwn(data, key)) throw Error('Missing field in ' + path + ': ' + key)
    }
  }
  function color(hex, key) {
    if (typeof hex !== 'string' || !/^#[0-9a-f]{6}$/i.test(hex)) throw Error(key + ' must be #RRGGBB')
    return hex.toUpperCase()
  }
  function normalize(data) {
    fields(data, ['name', ...Object.keys(options), ...colors, 'marks'], 'profile')
    const {name, marks} = data
    if (typeof name !== 'string' || !/[^\s\p{Cf}]/u.test(name) || [...name.trim()].length > 24 ||
        /[\p{Cc}\p{Cs}\p{Zl}\p{Zp}\p{Bidi_Control}\u200B\uFEFF]/u.test(name)) {
      throw Error('name must be 1–24 characters without control codes')
    }
    const result = {name: name.trim()}
    for (const [key, values] of Object.entries(options)) {
      if (!values.includes(data[key])) throw Error(key + ' must be one of ' + values.join(', '))
      result[key] = data[key]
    }
    for (const key of colors) result[key] = color(data[key], key)
    if (!Array.isArray(marks) || marks.length > spots.length) throw Error('marks must be an array of 0–' + spots.length + ' objects')
    const used = new Set()
    result.marks = marks.map((item, i) => {
      const path = 'marks[' + i + ']'
      fields(item, ['spot', 'color'], path)
      if (!spots.includes(item.spot)) throw Error(path + '.spot must be one of ' + spots.join(', '))
      if (used.has(item.spot)) throw Error(path + ' repeats ' + item.spot)
      if (item.spot === 'tailTip' && result.tail === 'none') throw Error('tailTip requires a tail')
      used.add(item.spot)
      return {spot:item.spot, color:color(item.color, path + '.color')}
    })
    return result
  }
  function parse(text) {
    if (typeof text !== 'string') throw Error('Expected JSON text')
    let size = 0
    for (const c of text) {
      const code = c.codePointAt(0)
      size += code < 128 ? 1 : code < 2048 ? 2 : code < 65536 ? 3 : 4
      if (size > 16384) throw Error('Profile exceeds 16 KiB')
    }
    let data
    try { data = JSON.parse(text) }
    catch { throw Error('Invalid JSON. Paste just the object, without comments or code fences.') }
    // JSON.parse keeps only the last value for duplicated keys. Scan complete
    // string tokens in valid JSON to catch ambiguous profiles, including escapes.
    const stack = []
    for (const [token] of text.matchAll(/"(?:\\.|[^"\\])*"\s*:?|[{}]/g)) {
      if (token === '{') stack.push(new Set())
      else if (token === '}') stack.pop()
      else if (token.endsWith(':')) {
        const key = JSON.parse(token.slice(0,-1))
        if (stack.at(-1).has(key)) throw Error('Duplicate field: ' + key.slice(0,48))
        stack.at(-1).add(key)
      }
    }
    return normalize(data)
  }

  // Static curved tubes. A shared mesh keeps the tail seamless even in profile.
  // Each ring follows the tangent of a cubic spline in the local XY plane.
  function tailMesh(points) {
    return {cols:32, rows:80, point(angle, t) {
      const u = Math.min(1, Math.max(0, (t - .1) / .8)) * (points.length - 1)
      const n = Math.min(Math.floor(u), points.length - 2)
      const q = u - n
      const a = points[Math.max(n-1, 0)], b = points[n], c = points[n+1]
      const d = points[Math.min(n+2, points.length-1)]
      function sample(axis) {
        const m = (c[axis]-a[axis])*.5, end = (d[axis]-b[axis])*.5
        const r = 3*(c[axis]-b[axis])-2*m-end, s = 2*(b[axis]-c[axis])+m+end
        return [b[axis]+q*(m+q*(r+q*s)), m+q*(2*r+q*3*s)]
      }
      const [x,dx] = sample(0), [y,dy] = sample(1)
      const cap = t < .1 ? t*10-1 : t > .9 ? t*10-9 : 0
      const radius = 7 + 1.3*Math.sin(t*Math.PI)
      const ring = radius*Math.sqrt(1-cap*cap)
      const k = 1/Math.hypot(dx,dy)
      const radial = Math.cos(angle)*ring
      return [(x + (dx*radius*cap-dy*radial)*k)/48,
              (y + (dy*radius*cap+dx*radial)*k)/48, Math.sin(angle)*ring/48]
    }}
  }
  const tails = {
    curled:tailMesh([[0,0],[16,-7],[31,-6],[42,7],[37,24],[23,24],[20,15]]),
    long:tailMesh([[0,0],[16,-6],[31,-2],[39,11],[38,25],[43,39]])
  }

  // Paint markings once in local coordinates. They follow the skin without
  // hovering in front of it, including while the whole character rotates.
  function decal(draw) {
    if (typeof document === 'undefined') return null
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 384
    const ctx = canvas.getContext('2d')
    ctx.translate(192,192)
    ctx.scale(192,-192)
    draw((fill,x,y,w,h,rotation=0) => {
      if (!fill) return
      ctx.fillStyle = fill
      ctx.beginPath()
      ctx.ellipse(x,y,w,h,rotation,0,Math.PI*2)
      ctx.fill()
    })
    canvas.paintVersion = 1
    return canvas
  }

  function create(profile) {
    const {name, ears, tail, build, fur, chest, eyes, nose, muzzle, marks} = normalize(profile)
    const marksAt = Object.fromEntries(marks.map(({spot,color})=>[spot,color]))
    const dog = muzzle === 'long', rabbit = ears === 'long'
    const cat = ears === 'tufted', corgi = ears === 'corgi', lop = ears === 'lop'
    const shaped = cat || corgi || lop
    const width = {slim:24,round:29,plump:34}[build]
    const headWidth = {slim:38,round:42,plump:44}[build]
    const headY = rabbit ? 7 : lop ? 5 : corgi ? 8 : 14
    // A cylindrical map lets both halves of the cap continue past the ears.
    const cap = !!(marksAt.leftCrown || marksAt.rightCrown)
    const wrapHead = cap || corgi
    const face = decal(oval => {
      if (cap) {
        for (const side of [-1,1]) {
          const color = marksAt[side < 0 ? 'leftCrown' : 'rightCrown']
          oval(color,side*.5,.79,.56,.56,-side*.18)
          oval(color,side*.29,.45,.17,.26,-side*.29)
          oval(color,side*.66,.48,.22,.34,side*.3)
        }
        if (marksAt.forehead) {
          for (const side of [-1,1]) oval(marksAt.forehead,side,.78,.2,.54,-.12)
        }
      }
      // Wrapped UVs use angle / PI, with a scale near 1/PI at the nose.
      const scale = wrapHead ? .35 : 1
      for (const side of [-1,1]) {
        const patch = marksAt[side < 0 ? 'leftEye' : 'rightEye']
        oval(patch,side*.53*scale,.29,.365*scale,.54,-side*.43*scale)
        oval(patch,side*.42*scale,.07,.28*scale,.34,-side*.34*scale)
      }
      if (corgi) {
        oval(marksAt.forehead,0,.16,.076*scale,.65,-.005)
        oval(marksAt.forehead,0,-.42,.27*scale,.47)
        oval(chest,0,-.93,.57,.54)
        for (const side of [-1,1]) {
          oval(chest,side*.19,-.6,.21,.26,side*.65)
          oval('#73371539',side*.146,.008,.077,.245)
        }
      } else {
        oval(marksAt.forehead,0,.75,(cap ? .27 : .19)*scale,.49,.07*scale)
        oval(marksAt.forehead,0,.4,(cap ? .14 : .105)*scale,.24,-.1*scale)
      }
      for (const side of [-1,1]) {
        oval(lop ? '#F4959873' : '#F0736A61',side*.58*scale,-.235,.134*scale,.065,side*.12*scale)
        if (!cat && !lop) oval('#FFFFFFA0',side*.38*scale,.339,.081*scale,.038,-side*.23*scale)
      }
    })
    const saddle = (marksAt.back || marksAt.rump || corgi) && decal(oval => {
      if (marksAt.rump) {
        oval(marksAt.back,.01,.1,.59,.79,.21)
        oval(marksAt.rump,.26,-.39,.32,.59,-.32)
        oval(marksAt.rump,-.29,.24,.2,.4,.4)
        oval(marksAt.back,-.2,-.56,.16,.29)
      } else if (corgi) {
        oval(marksAt.back,0,.16,.44,.66)
      } else {
        oval(marksAt.back,.14,.26,.79,.66,.25)
        oval(marksAt.back,-.42,-.31,.33,.25,.5)
      }
      if (corgi) {
        for (const side of [-1,1]) {
          oval(chest,side*.91,.84,.67,.56)
          oval(chest,side*.85,.23,.32,.72,-side*.28)
        }
      }
    })
    const tip = marksAt.tailTip && decal(oval => {
      if (tail === 'curled') oval(marksAt.tailTip,.38,.34,.24,.34,0)
      else oval(marksAt.tailTip,.87,.96,.57,.39,.2)
    })
    const soft = {cel:true,ink:0}
    function model({part,group},p) {
      const {sleep,held,happy,breath,blink,lookX,lookY,step,squash} = p
      const tuck = sleep*sleep*(3-2*sleep)
      const h = headY - (headY+23)*tuck + breath + 2*happy - (shaped?6:3)*held - 6*squash
      const w = width + 2*tuck + 3*squash - 2*held
      const low = (corgi ? 8 : lop ? 4 : 0)*(1-tuck)
      const depth = width*.87 + 14*tuck + low*1.45
      const chestY = -29 - 10*tuck - low + 1.5*breath - 4*held
      const hipZ = -5 - 12*tuck - low
      const head = group([0,h,6+18*tuck+low], {rx:.095*tuck,rz:.095*happy})
      const torso = [w,34 - 12*tuck - low + 1.5*breath + 3*held,depth]
      part(fur,[0,chestY,hipZ],torso,{...soft,taper:.13,ry:Math.PI,paint:saddle,panorama:!!marksAt.rump || corgi})
      part(chest,[0,chestY-4,hipZ+depth*.57],[w*.72,24-13*tuck-low*.4,depth*.51],soft)
      head(fur,[0,0,0],[headWidth,34,33],{...soft,taper:lop ? .17 : .079,paint:face,panorama:wrapHead})
      if (tail === 'puff') {
        part(marksAt.tailTip||fur,[(lop ? .25 : .68)*w,chestY-4,hipZ-depth*.85],[13,13,13],soft)
      } else if (tail !== 'none') {
        const r = 48 - 6*held - (cat ? 7*tuck : 0) - (corgi ? 4 : 0)
        part(fur,[w*.46,chestY-12+6*tuck,hipZ-depth*.59],[r,r,r],{
          ...soft,geometry:tails[tail],paint:tip,wrap:true,ry:.43-.61*tuck,rx:.06+.05*breath+(cat ? tuck*1.22 : 0),
          rz:.15*happy+.07*step*held
        })
      }
      for (const side of [-1,1]) {
        // 'left' is the viewer's left in an unmirrored, front-facing photo.
        const prefix = side < 0 ? 'left' : 'right'
        const ear = marksAt[prefix+'Ear'] || fur
        const paw = marksAt[prefix+'Paw'] || fur
        const kick = side*step*held
        part(fur,[side*(w*.7+3*tuck+2*held),-44+2*tuck-7*held+kick,hipZ-low],[15,17,18+low*.55],soft)
        part(corgi?chest:fur,[side*(w*.83+3*tuck+5*held),-57-8*held+3*kick,hipZ+7-low],[12,7,13],soft)
        const armY = -37-15*tuck+13*happy-2*held-low
        const armX = w*.48 + 9*happy + 3*held
        const armZ = hipZ+depth*.91+13*tuck
        part(corgi?chest:fur,[side*armX,armY,armZ],[9,19-10*tuck-low*.6,9+7*tuck],{
          ...soft,rx:-.16+.06*tuck,rz:side*(.13-.49*happy+.21*held)
        })
        part(paw,[side*armX,-55+28*happy+kick,armZ+5+14*tuck],[10,9,12],soft)

        const twitch = .18*happy+.12*held*step
        if (lop) {
          // Both ends curve inward. The root overlaps the crown even as
          // the free end swings outward when picked up or settling down.
          const swing = .35+twitch*.72+.16*tuck
          head(ear,[side*(headWidth-7+23*swing),-3,5],[12.8,37.5,15],{
            ...soft,rz:side*swing,bend:-side*9,taper:.16,rx:-.17,round:.84
          })
        } else if (cat || corgi) {
          const x=side*headWidth*.68, y=corgi?32:28
          const r=corgi?16:15, length=corgi?23:19
          const opts={...soft,rz:-side*((corgi ? .49 : .31)+twitch),taper:corgi ? .24 : .62}
          head(ear,[x,y,-2],[r,length,11],opts)
          head(corgi?'#ED9C7B':'#F3AD9E',[x,y,3.7],[r*.71,length*.77,6.4],opts)
        } else if (ears==='floppy') {
          head(ear,[side*(headWidth-1),4,5],[13,26,12],{
            ...soft,rz:side*(.31+twitch),taper:-.17,rx:-.3
          })
        } else {
          const round = ears==='round'
          const x=side*headWidth*(rabbit ? .49 : .67), y=rabbit ? 32 : 26
          const r=rabbit?10:round?13:11
          const length=rabbit?23:round?13:17
          const angle=-side*(rabbit ? .22 : round ? .16 : .48)-side*twitch
          const opts={...soft,rz:angle,taper:rabbit?-.065:round?0:.55}
          head(ear,[x,y,-1],[r,length,10],opts)
          head('#F5998B',[x,y,4],[r*.67,length*.74,6.7],opts)
        }
      }

      const ink='#2D1C20', closed=blink>.78
      for (const side of [-1,1]) {
        const x=side*headWidth*(lop ? .44 : .385)+lookX*1.7, y=.1-1.6*lookY
        const z=33*Math.sqrt(1-(x/headWidth)**2-(y/34)**2)
        if (closed) {
          head(lop?'#C9BCCA':ink,[x,y,z+.41],[5.8,1.06,1.24],{...soft,ry:side*.32,rz:-side*.06})
        } else {
          const open=1-.88*blink
          const eye = {ry:side*.27,shadow:1.4}
          const r=shaped?8.2:7.2
          head(lop?'#635968':ink,[x,y,z+.1],[r,8.1*open,3.6],eye)
          head(eyes,[x,y,z+1.1],[r-.8,7.3*open,3.45],eye)
          head('#18131F',[x+.8*lookX,y+.4-.63*lookY,z+2.3],[cat?4.1:shaped?5.9:4.92,5.95*open,3.8],{...eye,gloss:1})
        }
      }
      const d = dog ? (corgi?10:7) : 3
      for (const side of [-1,1]) {
        head(chest,[side*4,-8,31],[corgi?11:dog?9:7,corgi?8:6,3+d],{...soft,shadow:1.6})
        head(ink,[side*2.3,-9.5,34+d],[2.72,.75,.79],{...soft,rz:side*.31})
        if (cat || lop) {
          for (const j of [-1,0,1]) {
            head(lop?'#898296':'#987568',[side*29,-10+4*j,25],[lop?14:17,.43,.52],
              {...soft,ry:side*.44,rz:side*(.14*j-.06)})
          }
        }
      }
      if (corgi && sleep < .5) {
        head('#9F4947',[0,-12,32+d],[3.5,4.5,1.45],soft)
        head('#FA8D91',[0,-13,32.5+d],[3,3.6,1.3],soft)
      }
      head(nose,[0,-5.8,35+d],[dog?4.4:3,dog?2.9:2.1,2.1],{taper:-.34,round:.83,shadow:.7})
    }
    return {name,head:[0,headY+12,35,20],sleepyHead:[0,-11,36,21],sleepMs:930,dream:[37,24],model}
  }
  return {parse,create}
})()
