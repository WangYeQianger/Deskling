// Shared mesh and lighting. The character itself lives in pet.js.
function createRenderer(canvas) {
 const gl=canvas.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:true,
   preserveDrawingBuffer:true,powerPreference:'low-power',depth:true,stencil:false})
 if(!gl)throw Error('WebGL 2 required / 请启用浏览器的 WebGL 2 支持')
 const vertex=`#version 300 es
 precision highp float;
 layout(location=0) in vec3 unit;
 layout(location=1) in vec3 sculptedNormal;
 layout(location=2) in float seed;
 layout(location=3) in vec4 grooming;
 uniform float stroke, fiber;
 uniform vec3 comb;
 out vec2 strand;
 uniform vec3 center, radius, arc;
 uniform mat3 basis;
 uniform float taper;
 uniform vec4 shape; // roundness, scallop count, scallop depth, bend
 out vec3 point, normal, uvw;
 void main(){
   vec3 uv=sign(unit)*pow(abs(unit),vec3(shape.x));
   vec3 N=sign(unit)*pow(abs(unit),vec3(2.-shape.x));
   if(dot(sculptedNormal,sculptedNormal)>.01) N=sculptedNormal;
   float f=1.-uv.y*taper;
   uvw=uv*vec3(f,1.,f);
   vec3 local=uvw*radius;
   if(shape.y>0.) {
     float a=atan(uv.x,uv.y);
     float profile=pow(abs(sin(.5*shape.y*a)),.73);
     local.xy*=1.+profile*shape.z*smoothstep(.7,1.,length(uv.xy));
   }
   local.x+=shape.w*uv.y*uv.y;
   N.y+=taper*(N.x*uv.x+N.z*uv.z)/f-2.*shape.w*uv.y*N.x/radius.x;
   point=center+basis*local;
   normal=basis*(N/(radius*vec3(f,1.,f)));
   if(dot(arc,arc)>.000001){
     // Sweep a circular cross section along a bent axis with hemispherical ends.
     float t=clamp(1.56*unit.y,-1.,1.);
     float cap=(1.56*unit.y-t)/.56;
     vec3 axis=basis[1],tangent=normalize(radius.y*axis-2.*t*arc);
     vec3 across=normalize(cross(arc,axis));
     vec3 outward=cross(tangent,across);
     vec2 d=unit.xz/max(.00001,length(unit.xz));
     normal=cap*tangent+sqrt(max(0.,1.-cap*cap))*(outward*d.x+across*d.y);
     point=center+radius.y*t*axis+arc*(1.-t*t)+normal*radius.x;
   }
   strand=vec2(0.);
   if(fiber>0.){
     vec3 n=normalize(normal);
     vec3 guide=basis*(grooming.w>0.?grooming.xyz:comb);
     float cut=grooming.w>0.?grooming.w:1.;
     vec3 flow=guide-n*dot(n,guide);
     float jitter=fract(109.1*seed)-.5;
     vec3 swirl=vec3(jitter,fract(39.9*seed)-.5,fract(247.73*seed)-.5);
     vec3 tip=normalize(n*.317+flow+.329*swirl);
     vec2 ortho=normalize(vec2(-tip.y,tip.x)+vec2(.0001));
     float lengthScale=(.71+.59*fract(seed*74.25))*cut;
     if(gl_VertexID%3==2)point+=tip*(fiber*lengthScale);
     else point.xy+=ortho*(gl_VertexID%3==0?-.112:.112)*min(1.,fiber*cut+.1);
     normal=n+.286*swirl;
     strand=vec2(seed,gl_VertexID%3==2?1.:0.);
   }
   point+=stroke*normalize(normal);
   gl_Position=vec4(point.xy/85.,-point.z/180.,1.);
 }`
 const fragment=`#version 300 es
 precision highp float;
 in vec3 point,normal,uvw;
 out vec4 pixel;
 uniform int part;
 uniform vec4 volumes[16];
 uniform vec3 color;
 uniform float gloss;
 uniform float opacity;
 uniform vec3 style;
 uniform sampler2D decal;
 uniform int material;
 uniform float fiber,weave;
 uniform float charge;
 uniform vec2 gaze;
 in vec2 strand;
 float sat(float x){return clamp(x,0.,1.);}
 float grain(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))))-.5;}
 void main(){
   if(part<0){
     float t=dot(uvw.xy,uvw.xy);
     float a=opacity*exp(-3.8*t)*(1.-smoothstep(.64,1.,t));
     pixel=vec4(vec3(.11,.043,.02)*a,a);return;
   }
   if(!gl_FrontFacing&&fiber==0.){
     float lightInk=.39;
     pixel=vec4(mix(vec3(.263,.162,.118),color,lightInk),1.);
     return;
   }
   vec3 key=material>0 ? normalize(vec3(.61,.63,.54)) : vec3(-.486,.720,.495);
   vec3 n=normalize(normal);

   float light=dot(n,key);
   float rim=pow(1.-sat(n.z),2.8);
   float sky=sat(n.y*.5+.5);
   float diffuse=sat((light+.56)/1.56);
   float ao=0.,shade=0.;
   for(int i=0;i<16;++i){
     if(i==part)continue;
     vec3 delta=volumes[i].xyz-point;
     float r=volumes[i].w;
     float dist=max(.1,length(delta));
     float proximity=sat(r/dist);
     ao+=proximity*proximity*sat(.32+.93*dot(n,delta/dist));
     if((style.x>0.||material>0)&&r>8.){
       float ahead=sat(dot(key,delta/dist));
       shade+=smoothstep(.42,.89,ahead)*proximity*proximity;
     }
   }

   if(material>0){
     vec3 base=color;
     if(style.y>0.){
       vec2 st=vec2(.5+.5*uvw.x,.5-.5*uvw.y);
       if(style.z==2.)st.x=.5+atan(uvw.x,uvw.z)/6.2831853;
       if(style.z>0.||uvw.z>0.){
         vec4 t=texture(decal,st);
         base=mix(base,t.rgb,t.a);
       }
     }
     if(material==3){
       // Amber iris and a reflective cornea. The small highlights stay in view space.
       vec2 uv=uvw.xy-gaze;
       float a=atan(uv.y,uv.x),r=length(uv);
       float spokes=.456+.19*sin(66.*a+13.*r)+.195*cos(43.*a-12.*r)+.264*sin(137.*a+15.*r)+.221*grain(gl_FragCoord.xy);
       vec3 iris=mix(vec3(.21,.085,.051),vec3(.88,.55,.35),spokes*sat(.76-.44*uv.y));
       float border=smoothstep(.91,.975,length(uvw.xy));
       float lower=smoothstep(.663,.779,-uvw.y);
       float edge=max(border,lower);
       vec3 glass=mix(vec3(.043,.027,.034),iris,smoothstep(.667,.732,r)*(1.-smoothstep(.821,.952,r)));
       vec2 ray=uv*.68+.32*n.xy;
       vec2 h=ray-vec2(.296,.31);
       glass+=vec3(.093,.084,.102)*smoothstep(.025,.84,n.y)*sat(n.z+.24);
       // Curved panes broken up by the dark interior and a few clear catchlights.
       float beam=exp(-11.*dot(h,h));
       vec2 pane=h*vec2(12.,6.)+vec2(.5+h.y*h.y*.99,h.x*.87);
       vec2 cell=floor(pane);
       float strength=grain(cell)+.5;
       vec2 bar=abs(fract(pane)-.5);
       float reflection=(1.-smoothstep(.14,.39,bar.x))*(1.-smoothstep(.12,.5,bar.y));
       glass+=beam*reflection*strength*vec3(.26,.276,.327);
       glass+=vec3(.98,.96,1.)*exp(-376.*dot(h,h));
       glass+=vec3(.92,.88,.76)*exp(-670.*dot(h+vec2(.145,.053),h+vec2(.145,.053)));
       glass+=vec3(.65,.81,.9)*exp(-454.*dot(h-vec2(.062,-.089),h-vec2(.062,-.089)));
       glass+=vec3(.69,.59,.39)*exp(-641.*dot(ray+vec2(.44,-.14),ray+vec2(.44,-.14)));
       glass+=vec3(.077,.046,.025)*smoothstep(.27,.64,-n.y);
       glass+=vec3(.209,.101,.057)*iris*smoothstep(.74,.796,r)*(1.-smoothstep(.799,.88,r));
       glass=mix(glass,vec3(.097,.061,.049)+vec3(.093,.071,.042)*lower,edge);
       pixel=vec4(glass,1.);return;
     }
     if(material==2){
       // Yarn and alternating diagonals on the crown and the peak.
       vec2 uv=uvw.xy;
       if(weave>0.)uv=vec2(atan(uvw.x,uvw.z),asin(clamp(uvw.y,-1.,1.)))*vec2(.93,.73);
       else uv=uvw.xz*vec2(1.,.58);
       float u=uv.x*4.25, chevron=abs(fract(u)-.5);
       float phase=(uv.y*22.+chevron*4.1)*6.2831853;
       float yarn=.5+.5*cos(phase);
       float visibility=1.-smoothstep(1.5,5.,fwidth(phase));
       float pile=grain(gl_FragCoord.xy);
       base*=1.+.293*visibility*(2.*yarn-1.)+.163*pile-.056*step(.5,fract(u*4.));
       if(weave>0.){
         float seam=abs(fract(uv.x*1.369+.5)-.5)*(1.09-.74*uvw.y);
         base*=.53+.47*smoothstep(.004,.028,seam);
         base+=.068*(1.-smoothstep(.002,.011,abs(seam-.022)));
       }
     }
     if(weave<0.)base*=.28+.72*smoothstep(-.52,.6,n.y);
     if(weave>0.)base*=.3+.7*smoothstep(-.04,.08,uvw.y);
     float fuzz=material==1?1.:0.;
     float diff=sat(.247+.637*light+.16*sky);
     vec3 tint=mix(vec3(.464,.427,.407),vec3(1.16,1.105,1.03),pow(diff,.93));
     vec3 lit=base*tint;
     float edge=pow(sat(1.-abs(n.z)),1.67);
     float sideLight=pow(sat(dot(n,normalize(vec3(-.944,.31,-.37)))),3.);
     float otherLight=pow(sat(dot(n,normalize(vec3(.88,.17,-.45)))),2.);
     lit+=base*vec3(.136,.14,.086)*sat(-n.y);
     lit+=vec3(.075,.064,.046)*pow(sat(dot(n,normalize(vec3(.46,.48,.83)))),9.);
     lit*=exp(-vec3(.39,.45,.48)*min(1.75,ao)-vec3(.369,.42,.43)*min(1.34,shade));
     lit+=vec3(.70,.93,1.)*sideLight*(.276+.73*edge);
     lit+=vec3(1.,.752,.588)*otherLight*(.38+.76*edge);
     lit+=vec3(.080,.066,.058)*edge*fuzz;
     if(charge>0.){
       // Warm light from the cheek sparks and a backlit rim on the fur.
       float under=sat(-.73*n.y+.15*n.z);
       lit+=charge*(.13+.18*under+.62*edge)*vec3(1.,.65,.085);
     }
     if(fiber>0.){
       float variation=.756+.321*strand.x+.123*strand.y;
       lit*=variation;
       lit+=vec3(.052,.041,.028)*strand.y*sat(n.y+.24);
     }else lit+=.046*grain(gl_FragCoord.xy)*fuzz;
     lit=min(lit,vec3(.83))+.17*(1.-exp(-max(lit-.83,0.)*5.4));
     pixel=vec4(lit,1.);return;
   }
   if(style.x>0.){
     // Broad key, warm bounce and cool edge light on rounded toy surfaces.
     vec3 albedo=color;
     if(style.y>0.&&(uvw.z>0.||style.z>0.)){
       vec2 st=vec2(.5+.5*uvw.x,.5-.5*uvw.y);
       if(style.z==2.)st.x=.5+atan(uvw.x,uvw.z)/6.2831853;
       vec4 texel=texture(decal,st);
       albedo=mix(albedo,texel.rgb,texel.a);
     }
     float wool=smoothstep(.84,.98,min(albedo.r,min(albedo.g,albedo.b)));
     float bounce=sat(-n.y)*sat(.8+n.z);
     float keyFill=.35*sky+.65*diffuse;
     vec3 soft=albedo*mix(vec3(.79,.595,.54),vec3(1.13,1.12,1.13),keyFill);
     vec3 cream=albedo*mix(vec3(.695,.684,.729),vec3(1.055,1.051,1.069),keyFill);
     vec3 base=mix(soft,cream,wool);
     float highlight=pow(sat(dot(n,normalize(vec3(-.39,.51,.8)))),15.);
     float kicker=pow(sat(dot(n,normalize(vec3(.84,.44,-.15)))),5.);
     base+=vec3(.079,.071,.062)*highlight*(1.-wool)+vec3(.17,.17,.21)*kicker;
     base+=mix(vec3(.13,.088,.054),vec3(.079,.055,.032),wool)*bounce+vec3(.104,.114,.14)*rim;
     base*=exp(-vec3(.24,.33,.42)*min(1.4,ao));
     base*=exp(-vec3(.155,.213,.269)*min(1.22,shade));
     pixel=vec4(base,1.);
     return;
   }
   vec3 skin=color*mix(vec3(.76,.53,.44),vec3(1.24,1.20,1.23),.56*sky+.44*diffuse);
   skin+=vec3(.16,.13,.11)*pow(sat(dot(n,normalize(vec3(-.33,.57,.76)))),13.);
   skin+=vec3(.17,.16,.14)*pow(sat(dot(n,normalize(vec3(.88,.48,-.2)))),5.);
   skin+=vec3(.14,.155,.17)*rim+vec3(.16,.07,.04)*pow(sat(-n.y),8.);
   skin*=exp(-vec3(.37,.53,.61)*min(1.3,ao));
   // Keep the shadow on pale fabrics cool instead of tinting the wool orange.
   float white=smoothstep(.83,.97,min(color.r,min(color.g,color.b)));
   vec3 soft=color*mix(vec3(.68,.64,.665),vec3(1.05),.44*sky+.56*diffuse);
   soft+=vec3(.088,.093,.114)*rim;
   soft*=exp(-vec3(.255,.29,.31)*min(1.,ao));
   skin=mix(skin,soft,white);
   skin+=.017*grain(gl_FragCoord.xy);
   vec3 eye=color+.20*rim+vec3(.02,.20,.17)*sat(-n.y);
   eye+=1.-smoothstep(.12,.23,length(n-normalize(vec3(-.32,.43,.91))));
   eye+=.92*(1.-smoothstep(.036,.103,length(n-normalize(vec3(.28,-.28,.96)))));
   pixel=vec4(mix(skin,eye,gloss),1.);
 }`
 const program=gl.createProgram()
 for(const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
  const shader=gl.createShader(type)
  gl.shaderSource(shader,src);gl.compileShader(shader)
  if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader))
  gl.attachShader(program,shader);gl.deleteShader(shader)
 }
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
 gl.useProgram(program)
 const loc={}
 for(const name of ['part','radius','center','taper','basis','volumes','color','gloss','opacity','shape','style','stroke','arc','material','fiber','comb','gaze','weave','charge'])loc[name]=gl.getUniformLocation(program,name)
 function newTexture(){
  const texture=gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D,texture)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
  return texture
 }
 // Keep a complete sampler even when the character has no painted parts.
 const textures=new WeakMap()
 newTexture()
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,null)
 function usePaint(canvas){
  let entry=textures.get(canvas)
  if(!entry){
   entry={texture:newTexture(),version:null}
   textures.set(canvas,entry)
  }else gl.bindTexture(gl.TEXTURE_2D,entry.texture)
  if(canvas.paintVersion!=null&&entry.version===canvas.paintVersion)return
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,canvas)
  entry.version=canvas.paintVersion
 }
 const {sin,cos,PI}=Math,twopi=PI*2
 // Sample rings once. Columns wrap, vertices at each pole share a normal.
 function mesh(cols,rows,geometry){
  const v=[],idx=[]
  if(cols*(rows+1)>65535)throw Error('Mesh exceeds 65535 vertices / 网格过密，请减少采样数')
  for(let i=0;i<=rows;i++){
   const t=i*PI/rows
   for(let j=0;j<cols;j++){
    const p=j*twopi/cols
    if(geometry)v.push(...geometry.point(p,i/rows))
    else v.push(sin(t)*cos(p),cos(t),sin(t)*sin(p))
    const a=i*cols+j,b=i*cols+(j+1)%cols
    if(i<rows)idx.push(a,b,a+cols,b,b+cols,a+cols)
   }
  }
  const vao=gl.createVertexArray()
  gl.bindVertexArray(vao)
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0)
  let normals
  if(geometry){
   // Area weighting removes seams between adjacent rings and around the back.
   normals=new Float32Array(v.length)
   const pole=rows*cols
   for(let i=0;i<idx.length;i+=3){
    const a=idx[i]*3,b=idx[i+1]*3,c=idx[i+2]*3
    const ux=v[b]-v[a],uy=v[b+1]-v[a+1],uz=v[b+2]-v[a+2]
    const vx=v[c]-v[a],vy=v[c+1]-v[a+1],vz=v[c+2]-v[a+2]
    for(let j=i;j<i+3;j++){
     const k=3*(idx[j]<cols?0:Math.min(pole,idx[j]))
     normals[k]+=uy*vz-uz*vy
     normals[k+1]+=uz*vx-ux*vz
     normals[k+2]+=ux*vy-uy*vx
    }
   }
   for(let i=0;i<v.length;i+=3){
    const k=i<cols*3?0:Math.min(pole*3,i)
    const inv=1/(Math.hypot(normals[k],normals[k+1],normals[k+2])||1)
    for(let j=0;j<3;j++)normals[i+j]=normals[k+j]*inv
   }
   gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
   gl.bufferData(gl.ARRAY_BUFFER,normals,gl.STATIC_DRAW)
   gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,3,gl.FLOAT,false,0,0)
  }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer())
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(idx),gl.STATIC_DRAW)
  return {vao,count:idx.length,v,idx,normals,groom:geometry?.groom}
 }
 // Scatter short tapered fibres on the mesh, reusing the same roots on every frame.
 function coatMesh(geo,count){
  if(geo.coat && geo.coat.count>=count)return geo.coat
  const {v,idx,normals}=geo
  let seed=2147
  function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  const samples=new Float32Array(count*33)
  const weights=[]
  let area=0
  for(let k=0;k<idx.length;k+=3){
   const a=3*idx[k],b=3*idx[k+1],c=3*idx[k+2]
   const u=v[b]-v[a],w=v[b+1]-v[a+1],q=v[b+2]-v[a+2]
   const x=v[c]-v[a],y=v[c+1]-v[a+1],z=v[c+2]-v[a+2]
   area+=Math.hypot(w*z-q*y,q*x-u*z,u*y-w*x)
   weights.push(area)
  }
  for(let j=0;j<count;j++){
   let lo=0,hi=weights.length-1
   const t=random()*area
   while(lo<hi){const mid=(lo+hi)>>1;if(weights[mid]<t)lo=mid+1;else hi=mid}
   const a=3*idx[3*lo],b=3*idx[3*lo+1],c=3*idx[3*lo+2]
   const s=Math.sqrt(random()),r=random()*s
   for(let k=0;k<6;k++){
    const data=k<3?v:(normals||v),d=k%3
    samples[j*33+k]=data[a+d]*(1-s)+data[b+d]*(s-r)+data[c+d]*r
   }
   const o=j*33
   samples[o+6]=random()
   if(geo.groom)samples.set(geo.groom(samples[o],samples[o+1],samples[o+2]),o+7)
   samples.copyWithin(o+11,o,o+11)
   samples.copyWithin(o+22,o,o+11)
  }
  if(geo.coat){gl.deleteBuffer(geo.coat.buffer);gl.deleteVertexArray(geo.coat.vao)}
  const vao=gl.createVertexArray(),buffer=gl.createBuffer()
  gl.bindVertexArray(vao)
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
  gl.bufferData(gl.ARRAY_BUFFER,samples,gl.STATIC_DRAW)
  for(let i=0;i<4;i++){
   gl.enableVertexAttribArray(i)
   gl.vertexAttribPointer(i,[3,3,1,4][i],gl.FLOAT,false,44,[0,12,24,28][i])
  }
  return geo.coat={vao,buffer,count}
 }
 const full=mesh(88,56),small=mesh(36,24),detailed=mesh(128,112)
 const profiles=new WeakMap()
 gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE)
 gl.clearColor(0,0,0,0);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA)
 // Column-major orthonormal transforms keep joints and shading in the same frame.
 const X=a=>[1,0,0,0,cos(a),sin(a),0,-sin(a),cos(a)]
 const Y=a=>[cos(a),0,-sin(a),0,1,0,sin(a),0,cos(a)]
 const Z=a=>[cos(a),sin(a),0,-sin(a),cos(a),0,0,0,1]
 const mul=(m,v)=>[0,1,2].map(i=>m[i]*v[0]+m[i+3]*v[1]+m[i+6]*v[2])
 const compose=(a,b)=>[...mul(a,b),...mul(a,b.slice(3)),...mul(a,b.slice(6))]
 const add=(a,b)=>a.map((v,i)=>v+b[i])
 function draw(i,{p,r,m,color,taper=0,gloss=0,alpha=1,round=1,waves=0,depth=0,bend=0,
                  cel=false,paint=null,wrap=false,outline,geometry,ink=.15,arc=[0,0,0],
                  fur=0,strands=0,comb=[0,-1,0],tweed=0,iris,panorama=false}){
  gl.uniform1i(loc.material,iris?3:tweed?2:fur?1:0)
  gl.uniform1f(loc.weave,tweed)
  gl.uniform2fv(loc.gaze,iris||[0,0])
  const profile=geometry||outline
  if(profile&&!profiles.has(profile)){
   const grid=geometry||{cols:outline.length,rows:48,point(a,v){
    const [x,y]=outline[Math.round(a*outline.length/twopi)%outline.length]
    return [x*sin(v*PI),y*sin(v*PI),cos(v*PI)]
   }}
   profiles.set(profile,mesh(grid.cols,grid.rows,grid))
  }
  const geo=profile?profiles.get(profile):waves?detailed:Math.max(...r)>17?full:small
  gl.uniform3fv(loc.arc,arc)
  gl.uniform4f(loc.shape,round,waves,depth,bend)
  gl.uniform3f(loc.style,cel?1:0,paint?1:0,panorama?2:wrap?1:0)
  if(paint)usePaint(paint)
  gl.uniform1i(loc.part,i)
  gl.uniform3fv(loc.center,p);gl.uniform3fv(loc.radius,r)
  gl.uniformMatrix3fv(loc.basis,false,m);gl.uniform1f(loc.taper,taper)
  gl.uniform3fv(loc.color,color);gl.uniform1f(loc.gloss,gloss);gl.uniform1f(loc.opacity,alpha)
  gl.bindVertexArray(geo.vao)
  if(cel && ink>0 && Math.min(...r)>1){
   // A thin back-facing hull gives the silhouette a consistent ink stroke.
   gl.cullFace(gl.FRONT)
   gl.uniform1f(loc.stroke,ink)
   gl.drawElements(gl.TRIANGLES,geo.count,gl.UNSIGNED_SHORT,0)
   gl.cullFace(gl.BACK)
   gl.uniform1f(loc.stroke,0)
  }
  gl.drawElements(gl.TRIANGLES,geo.count,gl.UNSIGNED_SHORT,0)
  if(fur>0 && strands>0){
   const count=Math.ceil(strands*Math.min(1,Math.pow(canvas.width/1370,1.68)))
   const coat=coatMesh(geo,count)
   gl.bindVertexArray(coat.vao)
   gl.disable(gl.CULL_FACE)
   gl.uniform1f(loc.fiber,fur)
   gl.uniform3fv(loc.comb,comb)
   gl.drawArrays(gl.TRIANGLES,0,count*3)
   gl.uniform1f(loc.fiber,0)
   gl.enable(gl.CULL_FACE)
  }
 }

 // Local units are centred in a 170 x 170 square. +Y points up, +Z forward.
 return function paint(model,state){
  gl.viewport(0,0,canvas.width,canvas.height)
  gl.uniform1f(loc.charge,state.charge||0)
  const {yaw,pitch,tilt,up,held,roll=0,ground=-64}=state
  const floor=Z(-roll)
  const root=compose(Z(tilt-roll),compose(Y(yaw),X(pitch)))
  const offset=mul(floor,[48*sin(tilt)*held,up,0])
  const parts=[]
  function part(hex,position,radii,options={}){
   const color=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255)
   if(!/^#[0-9a-f]{6}$/i.test(hex)||radii.some(n=>!(n>0)))throw Error('Check model colors and radii / 请检查模型的颜色和半径')
   const {rx=0,ry=0,rz=0,taper=0,gloss=0}=options
   const local=compose(Z(rz),compose(Y(ry),X(rx)))
   const orientation=options.parent?compose(root,options.parent.basis):root
   const origin=options.parent?add(offset,mul(root,options.parent.origin)):offset
   const p=add(origin,mul(orientation,position))
   parts.push({...options,p,r:radii,m:compose(orientation,local),color,taper,gloss,
     arc:options.arc && mul(orientation,options.arc)})
  }
  // Place eyes and markings on the front of any axis-aligned ellipsoid.
  function surface(hex,[cx,cy,cz],[w,h,d],taper=0){
   part(hex,[cx,cy,cz],[w,h,d],{taper})
   return (color,x,y,radii,options={})=>{
    const f=1-taper*y/h
    const z=d*f*Math.sqrt(Math.max(0,1-(x/(w*f))**2-(y/h)**2))
    part(color,[cx+x,cy+y,cz+z+(options.depth||0)],radii,
         {rx:-Math.atan2(y*d,h*h)-taper,ry:Math.atan2(x*d,w*w),...options})
   }
  }
  function group(origin,{rx=0,ry=0,rz=0}={}){
   const parent={origin,basis:compose(Z(rz),compose(Y(ry),X(rx)))}
   const emit=(color,p,r,o)=>part(color,p,r,{...o,parent})
   // Project an attachment point with the same transforms as its mesh.
   emit.project=p=>add(offset,mul(root,add(origin,mul(parent.basis,p))))
   return emit
  }
  model({part,surface,group},state)
  const blockers=new Float32Array(16*4)
  parts.slice(0,16).forEach(({p,r,shadow},i)=>blockers.set([...p,shadow??Math.min(...r)*.9],i*4))
  gl.uniform4fv(loc.volumes,blockers)
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
  gl.enable(gl.BLEND)
  draw(-1,{p:mul(floor,[0,ground,-125]),r:[68-20*held,9,1],m:floor,color:[0,0,0],alpha:.46-.29*held})
  gl.disable(gl.BLEND)
  parts.forEach((item,i)=>draw(i,item))
 }
}
