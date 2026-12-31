'use strict'
// The two transient canvases surround the live 3D model. Their coordinates
// are backing pixels. Only the native window and CSS placement use points.
function createVolt(stage,canvas,home,nap,character) {
  const {min,max,sin,cos,hypot,PI,round}=Math
  const still=home.reduced===true
  const sw=max(1,innerWidth),sh=max(1,innerHeight)
  const ratio=min(devicePixelRatio||1,(home.compact?1080:2080)/max(sw,sh))
  const w=max(1,round(sw*ratio)),h=max(1,round(sh*ratio)),u=min(w,h)/900
  const ease=n=>(n=max(0,min(1,n)),n*n*(3-2*n))
  const layer=className=>{
    const el=document.createElement('canvas')
    el.className=className
    el.width=w;el.height=h;el.setAttribute('aria-hidden','true')
    const ctx=el.getContext('2d')
    if(!ctx)throw Error('Canvas 2D unavailable / 无法创建特效画布')
    return ctx
  }
  const back=layer('volt-back'),front=layer('volt-front')
  const tall=h>w*1.03
  const tx=still ? (home.x>sw*.6 ? .31 : .72)*w : tall ? .68*w : .707*w
  const ty=still ? .59*h : tall ? .737*h : .562*h
  const glass=makeGlass(front.canvas,tx,ty,0x265bcc)
  const original=stage.style.cssText,buffer=canvas.width,height=canvas.height
  const size=still ? home.size : min(sh*1.122,sw*1.18)
  const seed=i=>{const n=sin(i*78.233+61.91)*43758.5453;return n-Math.floor(n)}
  const tau=PI*2
  const duration=still ? 1450 : 4600
  const hit=2010
  const end=[tx,ty]
  const motes=Array.from({length:116},(_,i)=>({
    dir:seed(i)*tau, speed:seed(i+98)*.85+.35, phase:seed(i+501), size:.7+seed(i+300)*2.9
  }))
  const bolts=Array.from({length:10},(_,i)=>(i+seed(i+61)*.69)*tau/10)
  let disposed=false
  // Remove the studio drag offset while positioning in viewport coordinates.
  stage.style.translate='none'
  document.body.classList.add('volting')
  document.body.append(back.canvas,front.canvas)
  if(!still&&!home.compact)canvas.width=canvas.height=round(min(1480,max(buffer,size*ratio)))
  function dispose(){
    if(disposed)return
    disposed=true
    document.body.classList.remove('volting')
    stage.style.cssText=original
    for(const c of [back,front]){ c.canvas.remove(); c.canvas.width=c.canvas.height=1 }
    glass.dispose()
    if(canvas.width!==buffer)canvas.width=buffer
    if(canvas.height!==height)canvas.height=height
  }

  function glow(g,x,y,r,color,opacity){
    if(opacity<=0||r<=0)return
    const fill=g.createRadialGradient(x,y,0,x,y,r)
    fill.addColorStop(0,'#fffde9');fill.addColorStop(.15,color)
    fill.addColorStop(.38,color+'80');fill.addColorStop(1,color+'00')
    g.globalAlpha=min(1,opacity)
    g.fillStyle=fill
    g.fillRect(x-r,y-r,2*r,2*r)
    g.globalAlpha=1
  }
  // A persistent fork pattern moves sideways instead of randomly blinking.
  function bolt(g,from,to,id,t,strength,width,bow=0){
    if(strength<=.001)return
    const [x,y]=from,dx=to[0]-x,dy=to[1]-y,d=hypot(dx,dy)
    if(d<1)return
    const nx=-dy/d,ny=dx/d
    const n=min(92,max(9,round(d/(8*u)))),time=t*.01
    const path=new Path2D(),forks=new Path2D()
    path.moveTo(x,y)
    for(let i=1;i<n;i++){
      const a=i/n,f=sin(PI*a),k=id*121+i
      const z=seed(k)-.5
      const noise=sin(a*16+id+time*.46)*.035+sin(a*42+id*6+time)*.012
      const off=bow*f+(d*noise+min(17*u,d*.12)*(z+.4*sin(k*12+time)))*Math.pow(f,.53)
      const s=a+(seed(k*3.4)-.5)*1.23/n
      const px=x+dx*s+nx*off,py=y+dy*s+ny*off
      path.lineTo(px,py)
      if(i%9===4){
        const sign=z>0?1:-1
        const reach=min(d,580*u)*(.05+.2*seed(k*3))
        forks.moveTo(px,py)
        for(let j=1;j<=9;j++){
          const v=j/9,drift=v*sign*.74+sin(3*j+time+k)*.065
          forks.lineTo(px+reach*(nx*drift+ny*v*.83),py+reach*(ny*drift-nx*v*.83))
        }
      }
    }
    path.lineTo(...to)
    g.save()
    g.lineCap='round'; g.lineJoin='round'
    const line=(p,scale,color,a)=>{
      g.globalAlpha=min(1,strength*a);g.lineWidth=max(.4,scale*width*u)
      g.strokeStyle=color;g.stroke(p)
    }
    line(path,18,'#ff7100',.04)
    line(path,10,'#ff9000',.08)
    line(path,5.6,'#ffb000',.19)
    line(forks,1.8,'#ffae0d',.31)
    line(forks,.52,'#ffe796',.91)
    line(path,2.6,'#ffb10a',.8)
    line(path,1.61,'#ffed42',.98)
    line(path,.85,'#fffde7',1)
    g.restore()
  }

  let previous=-1
  function draw(t,paint){
    if(disposed||t>=duration)return false
    // A slow renderer may cross the entire impact between two animation frames.
    // Show missed beats once, then catch up to the original playback clock.
    if(!still)for(const beat of [1480,hit+130,2850]){
      if(previous<beat && t>beat+220){t=beat;break}
    }
    previous=t
    const ramp=(a,b)=>ease((t-a)/(b-a))
    const grow=still ? 0 : ramp(155,1150)-ramp(3470,4560)
    const wind=still ? 0 : ramp(830,1560)-ramp(1690,1920)
    const blast=still ? 0 : ramp(1690,1920)-ramp(2580,3010)
    const strike=still ? 0 : ramp(1770,hit)-ramp(2330,2820)
    const charge=still ? .19*(ramp(0,380)-ramp(1010,1450)) : ramp(620,1650)-ramp(2460,3190)
    const age=t-hit
    const shake=age>0&&!still ? Math.exp(-age/135)*sin(age*.058) : 0
    const cx=home.x+((tall ? .469:.365)*sw-home.x)*grow+size*.018*shake
    const cy=home.y+((tall ? .41:.503)*sh-home.y)*grow+size*.007*shake
    const diameter=home.size+(size-home.size)*grow+size*(.021*shake+.035*blast)
    stage.style.width=stage.style.height=diameter+'px'
    stage.style.transform='translate3d('+(cx-diameter/2)+'px,'+(cy-diameter/2)+'px,0)'
    const cheeks=[],sleep=nap*(1-ramp(0,500))
    const grin=still ? 0 : ramp(3050,3250)-ramp(3510,3780)
    const pose={
      sleep,breath:0,held:0,happy:grin,step:0,wind,blast,cheeks,charge:charge*.75,
      blink:max(sleep,.19*wind,grin),lookX:.28*grow,lookY:.16*grow,
      yaw:-.23*wind+.14*blast+.1*grow,tilt:.09*wind-.028*blast+.016*shake,
      pitch:.03*wind-.028*blast,up:1.4*blast+2*shake,
      squash:.81*wind+.28*sin(PI*ramp(20,420))*(still?0:1),
      hatLift:still?0:4.7*sin(PI*ramp(1800,2300))
    }
    paint(character.model,pose)
    const scale=diameter*ratio/170
    const [L,R]=cheeks.map(([x,y])=>[cx*ratio+x*scale,cy*ratio-y*scale])
    back.clearRect(0,0,w,h);front.clearRect(0,0,w,h)
    if(still){
      // A quiet illustration of the discharge. No flash, shake or flying glass.
      const fade=ramp(190,510)-ramp(940,1450)
      for(const [i,pt] of [L,R].entries()){
        glow(front,...pt,scale*11,'#ffc312',fade*.57)
        bolt(front,pt,end,21+i,0,fade*.73,2.1,i?-3*scale:17*scale)
      }
      front.globalAlpha=.72*fade
      glass(1200,true);front.globalAlpha=1
      return true
    }

    const center=[cx*ratio,cy*ratio],energy=charge*(.69+.31*strike)
    const sky=ramp(180,1160)-ramp(3070,4320)
    back.fillStyle='rgba(6,11,34,'+(window.petHost ? .39*sky : .54*sky)+')'
    back.fillRect(0,0,w,h)
    glow(back,...center,1.02*min(w,h),'#9351f9',.22*sky)
    glow(back,...center,scale*88,'#ffa10a',.68*energy)
    back.globalCompositeOperation='lighter'
    for(const [i,a] of bolts.entries()){
      const len=(.44+seed(i+5)*.62)*hypot(w,h)*(.46+.54*energy)
      const angle=a+sin(.002*t+i)*.044
      const q=[center[0]+cos(angle)*len,center[1]+sin(angle)*len]
      const power=charge*(.69-.54*ramp(1680,2110))*(.44+seed(i)*.58)
      bolt(back,center,q,i+1,t,power,1.4+seed(i)*1.74)
    }
    back.globalCompositeOperation='source-over'
    if(charge>0){
      front.globalCompositeOperation='lighter'
      for(const [i,point] of [L,R].entries()){
        const [x,y]=point
        const r=scale*(7+charge*6)
        glow(front,x,y,r*1.5,'#ff5104',energy*.56)
        glow(front,x,y,r*.76,'#ffc900',charge)
        for(let j=0;j<4;j++){
          const a=(i?0:PI)+(j-1.5)*.76+.13*cos(t*.007)
          const len=scale*(7+14*charge)*(.9+.2*sin(t*.01+j))
          bolt(front,point,[x+len*cos(a),y+len*sin(a)],41+5*i+j,t,charge,.7+1.2*charge)
        }
      }
      const reach=ramp(1770,hit)
      if(reach>0){
        for(const [i,pt] of [L,R].entries()){
          const q=pt.map((x,j)=>x+(end[j]-x)*reach)
          const bow=(i?-9:22)*scale*reach
          bolt(front,pt,q,17+i,t,energy,5.4,bow)
          bolt(front,pt,q,28+i,t,energy*.77,1.7,bow*1.48)
        }
      }
      front.globalCompositeOperation='source-over'
    }
    if(age>=0 && t<4040){
      front.save()
      front.globalAlpha=1-ramp(3210,4040)
      glass(age)
      front.restore()
      front.globalCompositeOperation='lighter'
      glow(front,tx,ty,u*(105+110*strike),'#ffb604',strike)
      if(strike>0)for(let i=0;i<8;i++){
        const a=tau*i/8+seed(30+i)*.4
        const len=u*(115+seed(78+i)*455)*ramp(hit,hit+180)
        bolt(front,end,[tx+cos(a)*len,ty+sin(a)*len],71+i,t,strike*.74,1.05+seed(i)*1.6)
      }
      front.globalCompositeOperation='source-over'
    }

    // Sparks travel inwards during charge, and fly out of the impact point.
    if(charge>0 || age>=0 && age<1390){
      front.save()
      front.lineCap='round'
      for(const [i,p] of motes.entries()){
        const out=age>=0
        const v=out ? age/1350 : (p.phase+t*.00047)%1
        const k=out ? 1-ease(v) : sin(PI*v)*charge
        const r=u*p.speed*(out?85+v*1120:110+(1-v)*460)
        const [x,y]=out ? end : i%2?L:R
        const dx=cos(p.dir),dy=sin(p.dir),sx=x+r*dx,sy=y+r*dy+(out?v*v*390*u:0)
        const l=u*p.size*(out?9-7*v:2.1)
        front.beginPath();front.moveTo(sx,sy);front.lineTo(sx+l*dx,sy+l*dy)
        front.lineWidth=u*p.size*.82
        front.globalAlpha=k
        front.strokeStyle=i%3?'#fff2a6':'#ffb32b';front.stroke()
      }
      front.restore()
    }
    return true
  }
  return {draw,dispose}
}
