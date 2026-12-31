'use strict'
// Draw only the glass. All geometry is local to the contact point, in units of
// 1/900 of the short edge. No sample of the desktop or the pet is needed.
function makeGlass(canvas,x,y,seed=Date.now()){
 const ctx=canvas.getContext('2d'),{width:w,height:h}=canvas
 const s=Math.min(w,h)/900, tau=2*Math.PI
 const far=Math.hypot(Math.max(x,w-x),Math.max(y,h-y))/s
 const rand=(a=0,b=1)=>a+(b-a)*((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const polar=(a,d)=>[d*Math.cos(a),d*Math.sin(a)]
 const add=(p,q)=>[p[0]+q[0],p[1]+q[1]]
 const mix=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]
 const plate=document.createElement('canvas')
 plate.width=w;plate.height=h
 const g=plate.getContext('2d')
 g.translate(x,y);g.scale(s,s)
 g.lineJoin='bevel'
 function polygon(c,points,color){
  c.beginPath();c.moveTo(...points[0])
  for(let i=1;i<points.length;i++)c.lineTo(...points[i])
  c.closePath();c.fillStyle=color;c.fill()
 }

 // Adjacent spokes share break points. Short cross-cracks connect those
 // points to form shards, with progressively larger, open gaps farther out.
 const faults=[],rays=[],count=23,rot=rand(0,tau)+.093
 for(let i=0;i<count;i++){
  const a=rot+(i+rand(-.32,.32))*tau/count
  const major=i%3!==1,range=major?far+80:rand(300,740)
  const ray=[[0,0]]
  let bend=0
  for(let r=9;r<range;r=r*1.49+9){
   bend=bend*.65+rand(-.08,.08)
   ray.push(polar(a+bend,r*rand(.82,1.17)))
  }
  if(major)ray.push(polar(a+bend,range*1.1))
  rays.push(ray)
  for(let j=1;j<ray.length;j++){
   const p=ray[j-1],q=ray[j],weight=rand(.72,1.25)*(major?1:.61)
   faults.push([p,q,weight*(.9+3.8/j)])
   if(j>2&&rand()<.45){
    const side=rand()<.5?-1:1,dir=a+side*rand(.22,.8)
    const end=add(q,polar(dir,rand(.12,.72)*Math.hypot(...q)))
    faults.push([q,end,rand(.45,.95)])
    if(rand()<.34)faults.push([end,add(end,polar(dir-side*.52,rand(14,95))),.5])
   }
  }
 }
 for(let i=0;i<count;i++){
  const A=rays[i],B=rays[(i+1)%count]
  for(let j=1;j<Math.min(A.length,B.length,10);j++){
   if(rand()>[0,1,.97,.95,.93,.78,.6,.39,.25,.1][j])continue
   const p=A[j],q=B[j-(j>2&&rand()<.25?1:0)]
   const mid=mix(p,q,rand(.19,.78)).map(v=>v*rand(.94,1.1))
   const edge=rand(.7,1.3)*(.99+2.25/j)
   faults.push([p,mid,edge],[mid,q,edge])
   const lit=rand()<.68
   const rgb=lit?'190,233,255':'6,34,66'
   polygon(g,[p,mid,q,B[j-1],A[j-1]],'rgba('+rgb+','+rand(.085,.68)/j+')')
   if(rand()<.55)polygon(g,[p,mid,mix(p,A[j-1],rand(.16,.85))],'#e3faff28')
  }
 }

 // An offset light edge over a dark seam stays visible on light and dark
 // backgrounds. Fine splinters and interrupted glints break up long edges.
 for(const [p,q,b] of faults){
  const dx=q[0]-p[0],dy=q[1]-p[1],dist=Math.hypot(dx,dy)
  const n=[-dy/dist,dx/dist],points=[p]
  for(let at=rand(2,14);at<dist-2;at+=rand(4,33)){
   const jitter=rand(-1,1)*Math.min(5,dist*.06)
   points.push(add(mix(p,q,at/dist),n.map(v=>v*jitter)))
  }
  points.push(q)
  const line=new Path2D()
  line.moveTo(...p)
  for(const pt of points.slice(1))line.lineTo(...pt)
  g.lineWidth=b*3.25;g.strokeStyle='#3458812a';g.stroke(line)
  g.lineWidth=b*1.97;g.strokeStyle='#092034ab';g.stroke(line)
  g.save()
  g.translate(-n[0]*b*.58,-n[1]*b*.58)
  g.lineWidth=b*1.19;g.strokeStyle='rgba(244,253,255,'+rand(.74,1)+')';g.stroke(line)
  g.restore()
  for(let j=1;j<points.length;j++){
   if(rand()>.28)continue
   const tip=add(points[j],n.map(v=>v*b*rand(1,4.6)))
   polygon(g,[points[j-1],points[j],tip],'#d9faff8c')
  }
 }
 for(let i=0;i<140;i++){
  const a=rand(0,tau),r=rand(2,53),p=polar(a,r)
  polygon(g,[p,polar(a+.13,r+rand(2,11)),polar(a+.42,r+rand(1,6))],
          rand()<.75?'#ecfdffe7':'#2d577288')
 }

 // Each wedge has an independent orientation. Pivot the loosened wedges
 // out of the plane before they start to fall under gravity.
 const gaps=document.createElement('canvas')
 gaps.width=w;gaps.height=h
 const mask=gaps.getContext('2d')
 mask.translate(x,y);mask.scale(s,s)
 const pieces=[],{sin,cos}=Math
 let detached=false
 for(let i=0;i<count;i++){
  const a=rays[i],b=rays[(i+1)%count],end=rand()<.31?6:5
  const path=[a[0],a[2],a[4],a[end],b[end],b[3],b[1]]
  const center=mix(a[end],b[end],.5).map(c=>c*.52)
  const dir=Math.atan2(center[1],center[0])
  polygon(mask,path,'#fff')
  pieces.push({path:path.map(([u,v])=>[u-center[0],v-center[1]]),center,
    delay:rand(32,236),vx:cos(dir)*rand(110,440),vy:sin(dir)*rand(145,430)-143,
    yaw:rand(5,13),twist:rand(-4,4),depth:rand(.35,1.9)})
 }
 const shards=Array.from({length:76},()=>{
  const a=rand(0,tau),v=rand(200,750)
  const size=rand(2,7)+(rand()<.23?rand(6,20):0)
  return {vx:Math.cos(a)*v,vy:Math.sin(a)*v-90,spin:rand(-16,16),
          a,size,life:rand(.45,1.14),shape:[[-.48,-.66],[.62,rand(-.65,.22)],[-.15,1]]}
 })
 function draw(ms,still=false){
  if(ms<0)return
  ctx.save()
  if(ms<240){
   const radius=(32+far*(1-(1-ms/240)**2))*s
   ctx.beginPath();ctx.arc(x,y,radius,0,tau);ctx.clip()
  }
  if(ms>57&&!still&&!detached){
   detached=true
   g.save()
   g.setTransform(1,0,0,1,0,0)
   g.globalCompositeOperation='destination-out'
   g.drawImage(gaps,0,0)
   g.restore()
   gaps.width=1
  }
  ctx.drawImage(plate,0,0)
  ctx.restore()
  if(ms>=1600||still)return
  ctx.save()
  ctx.translate(x,y);ctx.scale(s,s)
  if(ms>57)for(const piece of pieces){
   const t=Math.max(0,ms-piece.delay)/1000
   const [x0,y0]=piece.center
   const flip=cos(piece.yaw*t),zoom=1+t*piece.depth
   ctx.save()
   ctx.translate(x0+piece.vx*t,y0+piece.vy*t+865*t*t)
   ctx.rotate(piece.twist*t);ctx.scale(zoom,zoom)
   const points=piece.path.map(([u,v])=>[u*flip,v+.16*u*sin(piece.yaw*t)])
   const sheen=ctx.createLinearGradient(-65,35,64,-29)
   sheen.addColorStop(0,'#0c2a4cb0')
   sheen.addColorStop(.49,'#5babc766')
   sheen.addColorStop(.55,'#ecfcffbb')
   sheen.addColorStop(1,'#b6eaff4a')
   polygon(ctx,points,sheen)
   ctx.strokeStyle='#e3faffdf';ctx.lineWidth=1.7;ctx.stroke()
   polygon(ctx,[points[0],points[2],points[3]],'#fff9dca0')
   ctx.restore()
  }
  if(ms<195){
   const r=92+ms*1.3
   const flash=ctx.createRadialGradient(0,0,1,0,0,r)
   flash.addColorStop(0,'#fff');flash.addColorStop(.42,'#e0faff72');flash.addColorStop(1,'#e0faff00')
   ctx.globalAlpha=1-ms/195
   ctx.fillStyle=flash;ctx.fillRect(-r,-r,2*r,2*r)
  }
  const t=ms/1000
  for(const f of shards){
   if(t>=f.life)continue
   const u=t/f.life,travel=t*(1-.44*u),size=f.size*(1+.74*u)
   ctx.save()
   ctx.translate(f.vx*travel,f.vy*travel+630*t*t)
   ctx.rotate(f.a+t*f.spin)
   ctx.scale(size,size*(.08+.92*Math.abs(Math.cos(t*f.spin))))
   ctx.lineWidth=1/size
   ctx.globalAlpha=Math.min(1,(1-u)*2.6)
   polygon(ctx,f.shape,'#a7daf184')
   ctx.strokeStyle='#effdff';ctx.stroke()
   polygon(ctx,[f.shape[0],f.shape[2],[0,-.12]],'#1733528e')
   ctx.restore()
  }
  ctx.restore()
 }
 draw.dispose=()=>{
  for(const c of [plate,gaps])c.width=c.height=1
 }
 return draw
}
