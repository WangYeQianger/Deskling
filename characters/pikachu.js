// Detective Pikachu. Build the meshes and paint layers on first selection.
'use strict'
const createPikachu = () => {
  const {PI,sin,cos,abs,exp,sqrt}=Math
  const gold='#e6ae41', honey='#d39a38'
  const pow=(x,e)=>Math.sign(x)*abs(x)**e
  const lerp=(a,b,t)=>a+(b-a)*t
  const smooth=x=>(x=Math.max(0,Math.min(1,x)),x*x*(3-2*x))
  const bump=(x,y)=>exp(-x*x-y*y)
  function spline(knots,v){
    const end=knots.length-1,h=v*end,i=Math.min(end-1,Math.floor(h)),t=h-i
    const a=knots[Math.max(0,i-1)],b=knots[i],c=knots[i+1],d=knots[Math.min(end,i+2)]
    return b.map((x,j)=>x+.5*t*(c[j]-a[j]+t*(2*a[j]-5*x+4*c[j]-d[j]+t*(3*(x-c[j])+d[j]-a[j]))))
  }
  // Build a continuous surface from horizontal sections (height, width, depth, offset).
  function loft(rows,scale,sculpt,cols=96,steps=64){
    return {cols,rows:steps,point(a,v){
      const [y,w,d,z=0]=spline(rows,v)
      const x=-sin(a)*w
      const f=cos(a)
      const front=f*d+z+(sculpt?sculpt(x,y,f,a):0)
      return [x/scale[0],y/scale[1],front/scale[2]]
    }}
  }
  function canvas(w,h,size=512){
    const c=document.createElement('canvas')
    c.width=c.height=size
    c.paintVersion=1
    const g=c.getContext('2d')
    g.setTransform(size/(2*w),0,0,-size/(2*h),size/2,size/2)
    g.lineCap=g.lineJoin='round'
    return g
  }
  function spot(g,x,y,w,h,color){
    g.save();g.translate(x,y);g.scale(w,h)
    const p=g.createRadialGradient(0,0,.01,0,0,1)
    p.addColorStop(0,color);p.addColorStop(.54,color+'df');p.addColorStop(1,color+'00')
    g.fillStyle=p;g.fillRect(-1,-1,2,2);g.restore()
  }
  function line(g,path,color,width){
    g.lineWidth=width;g.strokeStyle=color;g.stroke(new Path2D(path))
  }

  // Cheeks, muzzle, lower lip, eye sockets and brow sit on the same rounded skull.
  const faceSize=[30,25,27]
  const skull=loft([
    [24.6,0,0],[23.2,10.6,10.4],[20.2,17.3,14.91],[16,21.81,18.2],[10,24.62,20.69],
    [4,26.14,22.05],[-1,27.85,22.59],[-6.6,29.46,22.47],[-10,29.27,21.59],
    [-14.2,27.23,19.91],[-18.8,22.62,16.7],[-22,16.1,13.71],[-24.2,8,7.18],[-25.82,0,0]
  ],faceSize,(x,y,f)=>{
    const u=abs(x)
    const socket=-2.19*bump((u-12.7)/5.42,(y-1.35)/4.45)
    const brow=1.19*bump((u-11)/6.71,(y-6.8)/2.75)
    const cheek=2.77*bump((u-19.53)/7.74,(y+7.05)/6.85)
    const muzzle=4.47*bump((u-3.3)/7.56,(y+5.67)/3.74)
    const lip=1.32*bump(x/6,(y+10)/2.55)-.67*bump(x/6.69,(y+7.97)/.74)
    return smooth(f*2)*(socket+brow+cheek+muzzle+lip)
  },160,112)

  // Each guide describes a direction and a length multiplier at the root.
  skull.groom=(x,y,z)=>{
    const radius=Math.hypot(x,y+.185)
    const side=smooth((.57-radius)*2.7)*smooth(3*z)
    const chin=smooth((-y-.26)*2.6)
    const lid=bump((abs(x)-.45)/.212,(y-.068)/.192)
    const short=Math.max(bump((x/.268)**3,((y+.252)/.174)**3),
      bump((x/.167)**3,((y+.424)/.146)**3))
    const wisps=.19*sin(24*x+5*sin(5*y))+.13*cos(56*x-11*y)+.095*sin(48*y+51*x)
    return [1.47*x+side*2.8*x+wisps+.20*sin(14*y+sin(13*x)),(y+.22)*(1+side*1.65)-.105-.88*chin+.21*sin(24*x+3*y),-.1,
      (1+.555*chin+.147*side)*(1-.844*short)*(1-.91*lid)]
  }
  const face=canvas(30,25,1024)
  let expression
  function paintFace(smile,blink,focus){
    const key=[Math.round(smile*20),Math.round(blink*11),Math.round(focus*10)].join()
    if(expression===key)return face.canvas
    expression=key;face.canvas.paintVersion++
    face.clearRect(-30,-25,60,50)
    spot(face,-1,19,18.7,12.25,'#633918')
    spot(face,-1,17.54,15.53,6.45,'#492d14')
    spot(face,0,-21.62,22.2,7.15,'#b17a3a')
    spot(face,0,-11.5,18.6,10.8,'#e3a746')
    spot(face,0,-5.42,14.78,4.94,'#f6c86c')
    for(const a of [-1,1]){
      spot(face,21.55*a,-6.75,5.6,5.32,smile>.4?'#ef513b':'#e55749')
      spot(face,12.69*a,1.53,6.94,6.02-3.8*blink,'#824f24')
      if(blink<.74)spot(face,12.74*a,2.37,6.15,5.05-3.4*blink,'#532d20')
      if(focus>.05){
        face.save();face.scale(a,1);face.globalAlpha=focus
        line(face,'M6.5 5.7 Q11.6 8.7 17 8.55','#9e5219',1.08)
        face.restore()
      }
      if(blink>.74){
        face.save();face.scale(a,1)
        line(face,'M7.94 1.95 Q12.64 -1.25 17.43 2.03','#493027',.71)
        face.restore()
      }
    }
    spot(face,0,-4.08,2.48,1.35,'#ad631e')
    line(face,'M0 -3.77 Q-.06 -5.9 0 -7.21','#ae742f',.19)
    for(const a of [-1,1]){
      face.save();face.scale(a,1)
      const curve='M0 -7.08 C1.91 -7.19 4.17 '+(-8.68+.9*smile)+' 7.21 '+(-6.26+1.92*smile)
      line(face,curve,'#b26a29a6',1.01)
      line(face,curve,'#623416',.39)
      face.restore()
    }
    if(smile>.08){
      face.save();face.translate(0,-7.16);face.scale(smile,smile)
      const mouth=new Path2D('M-4.91 0 Q0 -1.42 4.91 0 Q4.2 -5.8 0 -5.77 Q-4 -5.78 -4.91 0Z')
      face.fillStyle='#552427';face.fill(mouth);face.clip(mouth)
      face.fillStyle='#f28685';face.beginPath();face.ellipse(0,-5.21,3.68,2.41,0,0,2*PI);face.fill()
      face.restore()
    }
    return face.canvas
  }
  const lens=loft([[1,0,0],[.94,.355,.32],[.75,.678,.63],[.41,.905,.9],
    [0,1,1],[-.4,.943,.92],[-.625,.83,.72],[-.72,.57,.48],[-.782,0,0]],[1,1,1],null,64,44)
  const nose=loft([[1,0,0],[.73,.89,.81],[.36,1,1],[-.35,.55,.76],[-.8,.25,.46],[-1,0,0]],[1,1,1],null,40,24)
  const ear=loft([[1,0,0],[.93,.37,.39],[.76,.676,.72],[.53,.9,.91],[.25,1,1],[-.2,.962,.935],[-.59,.767,.77],[-.93,.53,.52],[-1,0,0]],[1,1,1],
    (x,y,f)=>.12*y*y-.11*f*bump(x/.62,(y+.09)/.75),56,48)
  const tips=canvas(1,1,192)
  const dye=tips.createLinearGradient(0,.508,0,.97)
  dye.addColorStop(0,'#63312300');dye.addColorStop(.45,'#422828cf');dye.addColorStop(.78,'#33272b');dye.addColorStop(1,'#383036')
  tips.fillStyle=dye;tips.fillRect(-1,-1,2,2)

  // Fitted six-panel cap with a curved, fabric-covered front peak.
  const cap=loft([[1,0,0],[.955,.255,.254],[.82,.54,.55],[.62,.77,.764],[.33,.935,.94],[.08,1,1],[0,1.005,1],[-.067,.944,.948],[-.088,.59,.57],[-.09,0,0]],[1,1,1],
    (x,y,f,a)=>.018*f*Math.cos(8*a)*smooth((1-y)*2),96,52)
  const brim={cols:96,rows:32,point(a,v){
    const t=PI*v
    const x=pow(-sin(a)*sin(t),.87),z=pow(cos(a)*sin(t),.9)
    return [x,pow(cos(t),.43)*.273-.656*x*x+.122*z,z]
  }}
  const chest=loft([[1,0,0],[.91,.47,.46],[.69,.739,.738],[.43,.859,.868],
    [.1,.968,.968],[-.21,1,1],[-.53,.956,.959],[-.82,.76,.769],[-.975,.432,.44],[-1,0,0]],[1,1,1])
  chest.groom=(x,y,z)=>[.26*x+.33*sin(19*x+sin(y*8))+.14*sin(56*x-7*y),
    -1,-.14,1+.234*cos(21*x+2*y)+.39*y]
  const bib=canvas(1,1)
  spot(bib,0,-.26,.221,.846,'#ecc885')
  spot(bib,0,-.45,.209,.61,'#d7b98c')
  spot(bib,0,.74,.495,.51,'#a06729')
  spot(bib,0,-.653,.228,.392,'#d6b680')
  spot(bib,0,-.31,.17,.227,'#bf945e')
  for(const a of [-1,1]){
    bib.save();bib.scale(a,1)
    line(bib,'M.737 .258 Q.87 .186 1.04 .254','#8e4c28',.145)
    line(bib,'M.76 .012 Q.89 -.057 1.04 -.008','#985126',.139)
    bib.restore()
  }
  const armShape=loft([[1,0,0,-.84],[.917,.539,.53,-1.05],[.65,.91,.85,-.75],
    [.28,1.05,.95,-.33],[-.09,1,1,.04],[-.46,.876,.84,.15],[-.71,.759,.752,.105],
    [-.89,.621,.55,.062],[-.967,.4,.377,.01],[-1,0,0,0]],[1,1,1],null,62,42)
  armShape.groom=(x,y,z)=>[.13*sin(13*x-3*y),-1,.04,1+.45*y+.155*sin(18*x+6*y)]
  // The tail is a bent, flattened solid with a wide lightning-bolt tip.
  const tail={cols:48,rows:96,point(a,v){
    const [x,y,z,w,h,d]=spline([
      [61.5,29.8,-6,0,0,0],[61.28,24.61,-6,1.5,-4.73,4.4],
      [60.5,18.17,-5,2.63,-10.09,6.6],[56.68,16.5,-4,3.64,-10.82,7.25],
      [43.4,12.07,-2,3.84,-9.62,7.1],[31.62,6.89,0,4.62,-8.51,6.6],
      [26.7,2.27,1.1,5.62,-4.82,4.82],[27,-2.2,1.9,4.13,.85,3.9],
      [30.39,-10.21,3.12,3.8,1.52,3.61],[33.5,-15,4,4.44,-.7,3.5],
      [29.5,-18.74,4,2.07,-2.85,3.4],[15.5,-26.75,5,1.86,-2.5,2.65],
      [17,-33,6,2.82,.72,2.8],[19,-38,7.5,1.9,-2.8,2.97],
      [11,-41,9,1.5,-3.6,3.4],[4,-43,12,0,0,0]
    ],v)
    const across=-pow(sin(a),.79)
    return [(x+across*w)/67,(y+across*h)/48,(z+pow(cos(a),.87)*d)/16]
  }}
  tail.groom=(x,y,z)=>{
    const end=smooth((y+.15)*4.2)
    const divide=y-.38*x+.072*sin(x*6.5)
    const flow=.35+6.22*divide+.245*sin(17*x+19*y)+.12*cos(51*x+21*y)
    return [.26+end*(.785+.23*sin(37*x+22*y)),lerp(1,flow,end),.19,
      (.46+.57*end)*(1+.159*sin(16*x+3*y)+.136*sin(32*x+11*y)+.164*sin(54*x-19*y))]
  }
  const tailDye=canvas(1,1,128)
  const stain=tailDye.createLinearGradient(0,-.27,0,-.76)
  stain.addColorStop(0,'#ad571900');stain.addColorStop(1,'#80411d')
  tailDye.fillStyle=stain;tailDye.fillRect(-1,-1,2,2)

  function model({part,group},p){
    const {breath,held,happy,lookX,lookY,step,squash,blink,wind=0,blast=0}=p
    // Crouch belly-down first. Fold in the paws before the chin settles.
    const rest=p.sleep*(1-smooth(held/.86))
    const s=smooth(rest),fold=smooth(rest/.84),settle=smooth((rest-.32)/.68)
    const tuck=fold*smooth(2.95*abs(p.tilt)+held*.75)
    const joy=happy*(1-s)*(1-held),close=Math.max(blink,smooth(2.12*rest),joy)
    const mix=(v,w,t=s)=>v.map((k,i)=>lerp(k,w[i],t))
    const coat=(strands,fur,extras)=>({strands,fur,...extras})
    const headY=lerp(16.85+2.23*joy-1.92*held-4*squash,-36.6,s)+.43*breath-1.92*sin(PI*s)+1.9*blast
    const head=group([-22.8*fold+9*tuck,headY,5.55+13.2*s],{
      rz:-.155*lookX+.05*joy+.087*settle+.09*sin(PI*fold),
      rx:.075*lookY-.105*joy+.246*settle+.1*sin(PI*s)+.145*wind-.14*blast,ry:.061*lookX-.324*fold
    })
    const bodyY=lerp(-26.12-2.12*held-2.42*squash,-39.9,fold)+1.13*breath+2.4*sin(PI*fold)
    // Project both sparks from the animated head, including its rotation.
    if(p.cheeks)for(const a of [-1,1])p.cheeks.push(head.project([21.55*a,-6.75,18.5]))
    const faceMap=paintFace(Math.max(joy,blast),close,Math.max(wind,blast))
    head(gold,[0,0,0],faceSize,coat(132000,1.92,{geometry:skull,paint:faceMap,shadow:23.2}))
    const torso=mix([30.8+2*squash,32.6+held-2.1*squash,26.43],[27.4+.8*breath,42.5,23.74+1.31*breath],fold)
    part(gold,[14.2*fold,bodyY,-1.11-3.5*fold],torso,
      coat(97000,3.69,{geometry:chest,paint:bib.canvas,panorama:true,shadow:21.8,
        rz:.087*fold,ry:-1.03*fold,rx:1.57*fold}))

    const lift=p.hatLift||0
    head('#756856',[0,19.53+lift,7.75],[15.56,12.52,15.2],{geometry:cap,tweed:1,rx:.048,shadow:10.4})
    head('#675b4f',[0,19.38+lift,15.73],[15.69,3.45,11.16],{geometry:brim,tweed:-1,shadow:4.6})
    head('#604731',[0,31.92+lift,7.18],[1.68,.49,1.6],{tweed:-1,shadow:.5})

    // Sweep the tip around the outside of the haunch while keeping the base inside it.
    const root=spline([[-1,-1,-22],[4,-8,-39],[31,-20,-40],[63,-35,-20],[82,-50,9],[71.4,-60.19,31.11]],fold)
    root[0]-=3*held+9*tuck
    root[1]+=.22*breath
    const tailRoot=group(root,{
      rz:lerp(.14*lookY+.074*lookX+.16*joy-.23*held-.18*wind+.31*blast,-.181,fold),
      ry:lerp(.12+.14*joy,-3.419,fold),rx:-1.65*fold})
    tailRoot(gold,[0,0,0],mix([67,48,16],[57.17,42.24,15.52],fold),
      coat(61500,5.14-1.2*fold,{geometry:tail,bend:44.08*fold,comb:[1,.3,.1],paint:tailDye.canvas,wrap:true,shadow:0}))

    for(const a of [-1,1]){
      const left=a<0
      const earTilt=lerp(left ? .335 : 1.39,left ? 1.37 : 1.84,fold)
        +.11*a*lookX+.115*lookY+joy*(left ? .37 : -.41)+held*(.25+.10*step*a)+.022*breath
        +wind*(left ? 1.12 : .32)+blast*(left ? .19 : -.71)
      const length=lerp(left?15.18:18.26,left?15.5:16.2,fold)-1.3*held
      const tipX=a*(16.71+length*sin(earTilt)),tipY=15.54+length*cos(earTilt)
      head(gold,[tipX,tipY,-2.45],[5.92,length*.966,4.48],coat(15000,2.14,
        {geometry:ear,rz:-a*earTilt,rx:-.08,paint:tips.canvas,wrap:true,comb:[0,1,0],shadow:4.3}))

      const hip=mix([a*23.85,-42.22+2.6*held,-2.3],left?[23,-46,-27]:[36,-46,6],fold)
      part(honey,hip,mix([12.34,16.77,16.23],[20.15,17.9,16.55],fold),
        coat(24100,2.83,{rz:lerp(a*.31,.28,fold),rx:.10,shadow:10.5,comb:[a*.23,-1,.19]}))

      // Both wrists bend forward. Only the little toes show under the chin.
      const paw=mix([a*(13.23-.75*joy),-20.51+6.34*joy-3.17*held,21.52+4*joy],
        left?[-32.8,-55.03,19.88]:[-13.45,-55.03,24.71],s)
      paw[0]+=a*(2.45*wind+15.3*blast)
      paw[1]+=5.6*sin(PI*s)+8.3*wind+13.7*blast
      paw[2]+=6*wind-6.4*blast
      const arm=group(paw,{
        rz:lerp(a*(-.481-.19*joy+.396*held-.42*wind+2.64*blast),-.04,fold),
        rx:lerp(-.35-.73*joy+.093*step*held-1.43*wind+.27*blast,-1.05,fold),
        ry:(left ? -.41 : -.51)*fold})
      arm(gold,[0,0,0],mix([7.24,15.79,7.25],[8.35,15.56,6.42],fold),
        coat(21400,2.16,{geometry:armShape,bend:-a*1.42,shadow:6.47}))
      for(let j=-1;j<=1;j++){
        const toe=mix([a*(-3.84+.46*abs(j)),-12.64+j*2.24,2.67-j*.31],
          [3.51*j-a*1.2,-13.64+abs(j)*.85,-.89],fold)
        arm(gold,toe,mix([2.8,1.73,2.24],[2.68,3.14,2.7],fold),
          coat(860,lerp(.60,.72,fold),{rz:lerp(a*(.503+.11*j),j*.13,fold),shadow:0}))
      }
    }
    if(close<.75){
      for(const a of [-1,1]){
        const sy=1-close*.86
        head('#361e1a',[a*12.78,1.35,17.69],[6.61,5.86*sy,3.06],
          {geometry:lens,ry:a*.499,rx:-.033,iris:[lookX*.158-a*.092,.018-lookY*.146],shadow:1.8})
      }
    }
    head('#2f201c',[0,-3.91,26.06],[1.97,.99,1.36],{geometry:nose,shadow:.89})
    head('#d4ac8c',[-.55,-3.51,27.37],[.38,.115,.13],{shadow:0})
    for(const a of [-1,1]){
      const kick=a*held*step
      const heel=mix([a*23.44,-60.8+4.95*held+3.71*kick,6.26],
        a<0 ? [15,-60.3,-21] : [26,-60.3,9],fold)
      const foot=group(heel,{rx:lerp(.09+.6*held,.07,fold),ry:lerp(.26*a,-1.15,fold)})
      foot('#cd8b40',[0,1.71,-1.73],[4.75,4.31,6.67],coat(2100,.74,{rx:.59}))
      for(let j=-1;j<=1;j++){
        foot('#e6aa54',[3.28*j,-1.39,2.74-.82*abs(j)],[2.14,1.75,5.68],coat(480,.47,{ry:j*.12}))
      }
    }
  }
  return {name:'大侦探皮卡丘',volt:true,head:[0,30,27,15],sleepyHead:[-28,-22,26,19],dream:[-8,13],sleepMs:930,model}
}
