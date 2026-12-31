// Lazy Goat. Closed volumes and a procedural expression on the front of the head.
'use strict'
const createLamb = () => {
  const cloth='#fffcf6', skin='#ffcf9f', ink='#442925', k=.277
  function profile(path,cx,cy,w,h,n){
    const curve=document.createElementNS('http://www.w3.org/2000/svg','path')
    curve.setAttribute('d',path)
    const length=curve.getTotalLength()
    return Array.from({length:n},(_,i)=>{
      const q=curve.getPointAtLength(i*length/n)
      return [(q.x-cx)/w,(cy-q.y)/h]
    })
  }
  const {sin,cos,PI}=Math
  const pow=(x,e)=>Math.sign(x)*Math.abs(x)**e
  const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
  function smooth(x){
    x=Math.max(0,Math.min(1,x))
    return x*x*(3-2*x)
  }
  // Interpolate through guide rings. All meshes are built once per context.
  function spline(rings,v){
    const n=rings.length-1,u=v*n,i=Math.min(n-1,Math.floor(u)),t=u-i
    const a=rings[Math.max(0,i-1)],b=rings[i],c=rings[i+1],d=rings[Math.min(i+2,n)]
    return b.map((x,j)=>x+.5*t*(c[j]-a[j]+t*(2*a[j]-5*x+4*c[j]-d[j]+t*(3*(x-c[j])+d[j]-a[j]))))
  }

  const faceY=-13.4, faceZ=11.8, faceSize=[30.1,27.85,25.5], faceRound=.89
  // Rounded locks distributed over the back and the sides without a pole seam.
  const locks=Array.from({length:104},(_,i)=>{
    const y=(i+.5)/52-1,r=Math.sqrt(1-y*y),a=i*2.399963
    return [r*sin(a),y,r*cos(a)]
  })
  function loft(x,y,z){
    const r=Math.hypot(x,y,z)
    let sum=0
    for(const p of locks){
      const d=(x*p[0]+y*p[1]+z*p[2])/r
      if(d>.84)sum+=Math.exp(68*(d-1))
    }
    return 1.49*Math.log(sum+.025)+1.36
  }
  function border(a){
    const x=sin(a),y=cos(a)
    const jaw=smooth((-y-.647)/.326)
    const curl=Math.pow(.5-.5*cos(17*a+.34*sin(3*a)+.18*sin(7*a)),.48)*(1-jaw)+.4*jaw
    const angle=1.108-.259*y-.122*curl
    const fx=faceSize[0]*pow(x*sin(angle),faceRound)
    const fy=faceY+faceSize[1]*pow(y*sin(angle),faceRound)+5.4*jaw
    const fz=faceZ+faceSize[2]*pow(cos(angle),faceRound)-13*jaw
    return {fx,fy,fz,curl,jaw}
  }
  // The hood begins inside the peach cheek, rolls over the hairline and
  // sweeps all the way around the skull. The centre stays open below the chin.
  const fleece={cols:240,rows:84,point(a,v){
    const x=sin(a),y=cos(a)
    const {fx,fy,fz,curl,jaw}=border(a)
    const side=pow(x,.91-.20*smooth(-y*1.6)),up=pow(y,.86)
    const wave=.5+.5*cos(18*a+.48*sin(7*a))
    const width=(40.17-1.51*y+1.14*wave)*side
    const height=-5.3+(32.35+.97*wave)*up-1.94*Math.exp(-(((y+.779)/.19)**2))+.24*jaw
    const rim=faceZ+faceSize[2]*cos(1.022-.265*y)+5.35-10*jaw+.7*curl
    const lock=Math.exp(-(((y+.778)/.16)**2))
    const crown=spline([
      [0,faceY,6],[fx+2*x,fy+2*y,fz-5.4],[fx,fy,fz-.35],
      [fx-.55*x,fy-.55*y,fz+2.12],
      [fx+2*x,fy+1.44*y-1.41*lock,rim+1.37*lock],
      [fx*.41+width*.59,fy*.41+height*.59-2.71*lock,rim*.854+.16*wave+.6*lock],
      [width*.938,-5.3+(height+5.3)*.95,rim*.51+1.2],
      [width,height,1],
      [width*.938,-5.3+(height+5.3)*.937,-11.6],
      [side*32.7,up*27.4-5,-21.7],
      [x*22.2,y*18.3-5,-29],[x*11.6,y*9.3-5,-32.75],[0,-5,-34]
    ],v)
    const [dx,dy,dz]=crown
    const lift=v<.30?0:loft(dx/41,(dy+5)/34,dz/35)*smooth((v-.30)/.13)*(1-.81*jaw*smooth((.89-v)/.28))
    return [dx*(1+lift/41)/41,(dy+(dy+5)*lift/34)/40,dz*(1+lift/35)/35]
  }}
  // A small twist at the tip and three rolled tiers, also visible from behind.
  const tuft={cols:72,rows:64,point(a,v){
    const [r,y,dx]=spline([[0,1,.21],[.18,.75,.16],[.35,.63,.026],
      [.39,.43,-.01],[.58,.32,-.01],[.64,.12,-.02],[.63,.005,-.02],
      [.92,-.18,0],[1,-.45,0],[.85,-.78,0],[0,-1,0]],v)
    return [dx-r*sin(a),y+r*(-.078*sin(a)+.05*cos(a)),r*cos(a)]
  }}
  const fluff={cols:112,rows:60,point(a,v){
    const t=PI*v
    const puff=(.5+.5*cos(10*a+1.25*sin(7*t)))*sin(t)**2
    const lobes=(.5-.5*cos(11*t+.92*sin(5*a)*sin(t)**2))*.029
    const r=pow(sin(t),.91)*(1+lobes+.044*puff-.072*cos(t))
    return [-sin(a)*r,cos(t)*(1+lobes+.042*puff),cos(a)*r]
  }}
  const bib={cols:88,rows:44,point(a,v){
    const t=PI*v
    const x=pow(sin(a)*sin(t),.48),y=pow(cos(a)*sin(t),.48)
    const z=pow(cos(t),.64)
    return [x*(1-.055*y),y+.15*x*x,1.43+.59*z-.85*x*x-.50*y*y-.095*y]
  }}
  const hand=profile(`M-.83 -.57 Q-.35 -1.11 .5 -.76
    C1.11 -1.12 1.43 -.38 1.04 -.055 Q.97 .14 .935 .46
    C.88 .87 .59 1.07 .33 .93 C.16 1.21 -.17 1.21 -.35 .95
    C-.67 1.01 -.91 .83 -.95 .5 Q-1.06 -.17 -.83 -.57Z`,0,0,1,1,96)
  const horn=profile('M309 153 C332 129 386 121 406 135 Q414 142 401 145 Q356 153 344 189 L314 177Z',359,156,56,36,112)
  const ear=profile('M354 207 Q376 203 393 226 Q379 242 357 242Z',374,224,23,22,84)
  const mirror=rim=>rim.map(([x,y])=>[-x,y]).reverse()
  const horns=[mirror(horn),horn], ears=[mirror(ear),ear], hands=[mirror(hand),hand]
  function texture(size,cx,cy,w,h){
    const c=document.createElement('canvas')
    c.width=c.height=size
    c.paintVersion=0
    const ctx=c.getContext('2d')
    ctx.setTransform(size/(2*w),0,0,size/(2*h),size*.5-cx*size/(2*w),size*.5-cy*size/(2*h))
    ctx.lineJoin=ctx.lineCap='round'
    return ctx
  }
  const stripes=[-1,1].map(side=>{
    const ctx=texture(160,359,156,56,36)
    if(side<0){ctx.translate(718,0);ctx.scale(-1,1)}
    ctx.strokeStyle='#562f20';ctx.lineWidth=2
    ctx.stroke(new Path2D('M344 126 Q363 138 365 171 M376 123 Q386 137 385 161'))
    return ctx.canvas
  })
  const hem=texture(256,0,0,1,1)
  hem.fillStyle='#ffb52e'
  hem.fill(new Path2D('M-1 -.95 Q.04 -.52 1 -.95 L1 -.83 Q0 -.38 -1 -.83Z'))
  hem.fillStyle='#ffda6b'
  hem.fill(new Path2D('M-.79 -.2 Q-.34 .09 .35 .04 Q-.39 .26 -.79 -.2Z'))
  hem.fillStyle='#fff9de'
  hem.fill(new Path2D('M-1.1 .48 Q0 .74 1.1 .48 L1.1 .68 Q0 .93 -1.1 .68Z'))
  const g=texture(640,224,228-faceY/k,faceSize[0]/k,faceSize[1]/k)
  const fringe=new Path2D()
  for(let i=-94;i<=94;i++){
    const a=i*PI/128,{fx,fy}=border(a)
    fringe.lineTo(224+fx/k,228-fy/k)
  }
  function line(d,width=1.8,color=ink){
    g.lineWidth=width;g.strokeStyle=color;g.stroke(new Path2D(d))
  }
  function oval(x,y,w,h,fill,edge,weight=1.5) {
    g.beginPath();g.ellipse(x,y,w,h,0,0,Math.PI*2)
    g.fillStyle=fill;g.fill()
    if(edge){g.lineWidth=weight;g.strokeStyle=edge;g.stroke()}
  }
  let key
  function features({blink,lookX,lookY,held,sleep},love,shy) {
    const state=[blink,lookX,lookY,held,sleep,love,shy].map(v=>v.toFixed(2)).join(',')
    if(key===state)return g.canvas
    key=state
    g.canvas.paintVersion++
    g.clearRect(68,72,312,345)
    // A soft contact shadow follows the wool opening on the face.
    g.save()
    g.shadowBlur=24
    g.shadowColor='#9c3c0e9f'
    g.shadowOffsetY=6
    g.lineWidth=6
    g.strokeStyle='#ce4c1914'
    g.stroke(fringe)
    g.restore()
    const shade=g.createRadialGradient(224,299,1,224,299,20)
    shade.addColorStop(0,'#96312079');shade.addColorStop(1,'#b74b1800')
    oval(224,299,20,18,shade)
    const close=Math.min(1,Math.max(0,blink-love))
    for(const side of [-1,1]){
      const x=222+side*35.2, y=267-10*love-2*shy
      const cheek=g.createRadialGradient(x+side*21,291,1,x+side*21,291,16)
      cheek.addColorStop(0,'#ff86a0');cheek.addColorStop(.58,'#ff91a7ec');cheek.addColorStop(1,'#ff9ba610')
      g.save()
      g.translate(0,291);g.scale(1,.46);g.translate(0,-291)
      oval(x+side*21,291,16,16,cheek);g.restore()
      const b=229+2*shy
      line('M'+(x-side*19)+' '+(b-11*shy)+' Q'+x+' '+(b-15+27*shy)+' '+(x+side*18)+' '+(b+3*shy),2.22)
      if(close>.87) {
        line('M'+(x-15)+' '+y+' q15 9 30 0',2.85)
        continue
      }
      const wide=Math.max(shy,love)
      g.save();g.translate(x,y);g.scale(1,1-close*.95)
      if(wide>.15){
        const r=5+11*shy+24*love
        oval(0,0,r*.96,r,'#fffef8','#623727',1.51)
      }
      const u=(2.7+4*wide)*lookX, v=(2.8+6*wide)*lookY
      const pr=5.04+2*shy+18.35*love
      const iris=g.createLinearGradient(0,v-pr,0,v+pr)
      iris.addColorStop(0,'#140e11');iris.addColorStop(.7,'#261716');iris.addColorStop(1,'#543830')
      oval(u,v,pr*.98,pr,iris)
      if(love>.04){
        g.save();g.translate(u-7.35,v-4.15);g.scale(love*3.1,love*3.1)
        const heart=new Path2D('M0 3.5 C-.6 2.5 -4.4 -.6 -3.15 -2.5 C-1.8 -4.25 -.15 -2 0 -1.28 C2.3 -5.7 5 -2.9 2.5 .4Z')
        g.fillStyle='#ff72ad';g.fill(heart)
        oval(-2,-1.85,.6,.46,'#ffe7ef');g.restore()
      }
      oval(u-1.38+10.6*love,v-2-7.05*love,1.59+6.61*love,1.68+6.73*love,'#fff')
      if(wide>.1)oval(u+2.5+4*love,v+2.8+5.2*love,1.48+4.7*love,1.6+5.7*love,'#fff')
      if(love>.02)oval(u-10,v+11,love*4,love*4.2,'#ffffff98')
      g.restore()
    }
    if (sleep>.55||held>.55)oval(225,324,6.3,5.2+5*held,ink)
    else if(love>.52)line('M212 325 Q244 353 233 313',2)
    else if(shy>.5)line('M212 328 Q223 322 237 328',1.89)
    else {
      const mouth=new Path2D('M197 313 Q223 322 253 312 C260 342 246 352 226 352 C201 352 194 338 197 313Z')
      g.fillStyle='#791c2a';g.fill(mouth)
      g.save();g.clip(mouth)
      const tongue=g.createLinearGradient(225,319,225,352)
      tongue.addColorStop(0,'#ff8c9b')
      tongue.addColorStop(.5,'#ffabb9')
      tongue.addColorStop(1,'#ff94a3')
      oval(225,341,39,20.8,tongue,'#53202a',1.84)
      g.restore()
      g.strokeStyle='#41181a';g.lineWidth=2.1;g.stroke(mouth)
      line('M194 311 Q212 321 253 312 M251 307 Q253 313 257 314',2.28)
    }
    return g.canvas
  }
  function model({part},p){
    const {sleep:s,breath,held,happy,lookY,step,squash}=p
    const love=happy*(1-s)*(1-held)
    const shy=smooth((lookY-.46)/.24)*(1-love)
    const hy=18.5-39*s+1.68*breath-5*squash+.7*love-.85*shy
    const hz=5+13*s
    const by=-35.2-10*s-3*held+2*breath
    const fy=hy-14
    const piece=(c,pos,r,o)=>part(c,pos,r,{cel:true,...o})
    const head=(c,x,y,z,r,o)=>piece(c,[x,hy+y,hz+z],r,o)

    const [,fh,fd]=faceSize
    head(skin,0,faceY,faceZ,faceSize,{round:faceRound,paint:features(p,love,shy),ink:.18,shadow:21})
    head(cloth,0,0,0,[41,40,35],{geometry:fleece,shadow:32,ink:0})
    head(cloth,0,30.45,0,[16.4,10.8,15.9],{geometry:tuft,shadow:8})
    const noseY=-66*k
    const noseZ=faceZ+fd*(1-Math.abs((noseY-faceY)/fh)**(2/faceRound))**(faceRound/2)
    head('#251714',-.12,noseY,noseZ+.2,[3.98,2.53,2.48],{shadow:2.1})
    head('#fffdfd',-1.6,noseY+.72,noseZ+2.4,[.86,.55,.43],{shadow:0})
    for (const side of [-1,1]){
      const i=side>0?1:0
      head('#8f4e32',side*135*k,70*k,-1,[56*k,36*k,6.9],{outline:horns[i],paint:stripes[i],wrap:true})
      head('#ffc594',side*150*k,4*k,3.5,[23*k,22*k,3.5],{outline:ears[i],rz:side*(.17*held*step-.27*s)})
    }

    // 肩膀藏在羊毛里，围兜沿着圆肚子向两侧包过去。
    piece(cloth,[0,by,-2.5-23*s],[21.6+5*s,18.6+held+breath,18.7+10*s],{geometry:fluff,shadow:16})
    piece(cloth,[0,by-5,-21.7-32*s],[7.7,7.4,7.7],{geometry:fluff})
    piece('#ffcd4a',[0,by+1,10.41-21*s],[14.4,10.8,4.9],{geometry:bib,paint:hem.canvas,shadow:3})
    for (const side of [-1,1]){
      const kick=held*side*step
      piece(skin,[side*(9.3+7*s),-53+9*s+2*kick,-20*s],[3.22,7.2,3.36],{taper:.09})
      piece(skin,[side*(11.05+8*s),-59.25+4.8*kick+7*s,3.6-36*s],[7.95,4.95,8.87],{rz:-side*.19,ry:side*.33,rx:.62*held,round:.91})
    }

    // 张开双臂，手腕向前，摸头时转为捧脸。睡着后手掌放在下巴两边。
    for(const a of [-1,1]){
      const shoulder=[a*15.1,by+8.97,5.92+23*s]
      let elbow=[a*23.52,by+.23,9.1]
      let palm=[a*32,by-4.9,15.7]
      elbow=mix(elbow,[a*13.7,by-3.2,17.6],shy)
      palm=mix(palm,[a*4.48,by-1,23.6],shy)
      elbow=mix(elbow,[a*17,by+.55,22],love)
      palm=mix(palm,[a*13.7,fy-17.55,35.7],love)
      elbow=mix(elbow,[a*(21.3+1.3*step),by+.6,7],held)
      palm=mix(palm,[a*(25.4+2.5*step),by-9.8,10],held)
      elbow=mix(elbow,[a*17,-55,36],s)
      palm=mix(palm,[a*12.6,-58,41],s)
      const open=(1-s)*(1-love)*(1-shy)
      // One continuous curved tube keeps the elbow smooth across all poses.
      const middle=mix(shoulder,palm,.5)
      const axis=palm.map((v,i)=>v-shoulder[i])
      const reach=Math.hypot(...axis)
      const [dx,dy,dz]=axis
      const bend=elbow.map((v,i)=>v-middle[i])
      const dot=bend.reduce((d,v,i)=>d+v*axis[i],0)/(reach*reach)
      const arc=bend.map((v,i)=>(v-dot*axis[i])*.83)
      piece(skin,middle,[3.51,reach*.5,3.51],{
        rx:Math.atan2(dz,Math.hypot(dx,dy)),rz:Math.atan2(-dx,dy),arc,ink:.07
      })
      const phi=a*(1.08-.63*held-3.05*shy+1.86*love+.16*s)
      piece(skin,palm,[4.89,4.12+.97*open,3.59],{rz:phi,outline:hands[a>0?1:0],ink:.058})
    }
  }
  return {name:'懒羊羊',head:[0,33,33,18],sleepyHead:[0,-6,35,17],model}
}
