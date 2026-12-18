import * as T from 'three'
import data from './city.json'
const $=s=>document.querySelector(s), {kit,world,nodes,pal}=data
const pi=Math.PI, clamp=T.MathUtils.clamp, smooth=(x,a,b)=>T.MathUtils.smoothstep(x,a,b)
const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'})
const canvas=renderer.domElement
$('#view').append(canvas)
const scene=new T.Scene(), cam=new T.PerspectiveCamera(65,1,.055,310),matrix=new T.Matrix4()
cam.rotation.order='YXZ'
const U={t:{value:0},eye:{value:cam.position},tone:{value:1}}
import {addDove} from './dove'
const animateDove=addDove(scene,U.tone)
const noise=`
uniform float tone;
float hash(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
float n(vec2 p){vec2 i=floor(p);vec2 f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
vec3 air(vec3 d){
 float a=pow(max(0.,dot(d,normalize(vec3(-.29,.37,-1)))),6.);
 float h=smoothstep(-.44,.63,d.y);
 vec3 low=vec3(.47,.29,.28),high=vec3(1.,.68,.38);
 return mix(mix(vec3(.105,.071,.15),vec3(.13,.23,.39),h)+vec3(.15,.19,.28)*a,mix(low,high,h)+vec3(.28,.27,.17)*a,tone);
}
`
const sky=new T.Mesh(new T.SphereGeometry(245,48,32),new T.ShaderMaterial({side:T.BackSide,uniforms:U,depthWrite:false,
 vertexShader:'varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}',
 fragmentShader:noise+`varying vec3 ray;void main(){vec3 d=normalize(ray);vec2 p=d.xz*5./(abs(d.y)+.2);vec3 a=air(d);
 a+=(.06+.075*tone)*(n(p)+.6*n(2.6*p)+.28*n(7.*p)-.95);
 gl_FragColor=vec4(a,1.);}`}))
sky.frustumCulled=false;sky.renderOrder=-4;scene.add(sky)
const mat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:U,vertexShader:`
attribute float kind;
attribute vec3 dye;
varying vec3 wp,lp,c;
varying float id;
void main(){
 lp=position;wp=(instanceMatrix*vec4(position,1.)).xyz;
 id=kind;c=dye;
 gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
}`,fragmentShader:noise+`
varying vec3 wp,lp,c;
varying float id;
uniform float t;
float grid(vec2 p,vec2 width){
 vec2 d=abs(fract(p-.5)-.5);
 vec2 f=max(fwidth(p),vec2(.001));
 vec2 q=1.-smoothstep(width-f*.48,width+f*.48,d);
 q=mix(q,width*2.,smoothstep(.36,1.,f));
 return max(q.x,q.y);
}
void main(){
 vec3 normal=normalize(cross(dFdx(wp),dFdy(wp)));vec3 N=abs(normal);
 vec3 eye=wp-cameraPosition;float dist=length(eye);vec3 ray=normalize(eye);
 vec2 uv=N.y>.65?wp.xz:vec2(N.x>.55?wp.z:wp.x,wp.y);
 vec2 l=abs(lp.xz);float r=max(l.x,l.y),s=min(l.x,l.y);
 float code=floor(id+.5);
 vec3 col=c;
 float pat=n(uv*2.4);float jitter=hash(floor((wp.xz+16.)/32.)+floor((wp.y+1.)/4.));
 float face=.25+.32*max(0.,dot(normal,normalize(vec3(-.45,.79,-.32))))+.1*N.y;
 float fall=length(vec3(s-4.27,r-5.92,lp.y-3.15));
 float light=2.1/(1.+.88*fall*fall)+2.3/(2.+dot(lp.xz,lp.xz)+pow(abs(lp.y-3.),2.));
 float nearEdge=abs(abs(lp.x)-1.91);
 float bz=abs(mod(lp.z+4.,8.)-4.);
 float pool=exp(-.44*(bz*bz+nearEdge*nearEdge));
 if(code==5.||code==19.){
 col=code==19.?vec3(1.,.39,.17):vec3(1.25,.91,.48)-.1*pat;
 col*=1.-.14*grid(uv*vec2(.01,12.)+vec2(.26,0.),vec2(.0,.044));
 }else if(code==9.||code==8.||code==4.){
 float b=.5+.5*jitter;
 float glow=code==8.?1.:b;
 vec2 p=uv*vec2(3.7,3.25);
 float gr=grid(p,vec2(.032,.031));
 float band=1.-.25*abs(sin(uv.y*.85));
 col=vec3(1.32,.82,.38)*band*glow*(.83+.19*pat);
 col+=vec3(.16,.09,.02)*light;
 col*=1.-gr*.78;
 if(code==4.)col*=.68+.4*n(floor(uv*vec2(.66,.19)));
 }else{
 float wood=n(uv*vec2(1.3,42.)+pat*1.9)*.23+n(uv*vec2(.6,14.))*.17;
 col*=face+.06+wood-.18;
 col+=c*light*vec3(.69,.48,.27);
 if(code==7.||code==15.){
 vec2 tile=code==15.?vec2(2.,1.):vec2(3.,.34);
 col*=1.-.64*grid(uv/tile,vec2(.005,.014));
 col*=.8+.31*hash(floor(uv/tile));
 if(code==7.)col+=vec3(.44,.21,.044)*pool;
 col+=vec3(.29,.135,.025)*exp(-.23*pow(r-6.,2.)-.32*pow(s-4.2,2.));
 }
 if(code==15.){float shade=smoothstep(1.5,2.6,s)*(1.-smoothstep(3.55,4.58,r));col*=1.-.66*shade;col*=1.-.44*smoothstep(4.25,5.,r);}
 col*=mix(vec3(.53,.49,.68),vec3(1.),tone);
 if(code==3.)col+=vec3(.38,.21,.055)*pow(1.-abs(dot(ray,normal)),2.);
 if(code==18.)col+=vec3(.05,.046,.06)*pat;
 col+=vec3(.025,.014,.033);
 }
 float fog=1.-exp(-pow(dist*.0115,1.52));
 fog=max(fog,smoothstep(115.,175.,dist));
 vec3 mist=air(ray);
 col=mix(col,mist,fog);
 col+=vec3(.12,.052,.015)*tone*pow(max(dot(ray,normalize(vec3(-.29,.37,-1.))),0.),9.);
 gl_FragColor=vec4(col,1.);
}`})
const lamps=[],doors=[],batches=[],frustum=new T.Frustum(),clip=new T.Matrix4()
for(const [key,g] of Object.entries(kit)){
 const geo=new T.BufferGeometry()
 geo.setIndex(g.f);geo.setAttribute('position',new T.Float32BufferAttribute(g.v,3));geo.setAttribute('kind',new T.Float32BufferAttribute(g.m,1))
 geo.setAttribute('dye',new T.Float32BufferAttribute(g.m.flatMap(i=>pal[i].match(/../g).map(v=>parseInt(v,16)/255)),3))
 const entries=world.filter(w=>w[0]===key)
 if(!entries.length)continue
 const batch=new T.InstancedMesh(geo,mat,entries.length)
 entries.forEach(([,x,y,z,a],i)=>{
  matrix.makeRotationY(a).setPosition(x,y,z);batch.setMatrixAt(i,matrix)
  if(key==='Screen')doors.push({batch,i,x,y,z,a,sign:i%2?1:-1,open:0})
  g.l.forEach(([u,v,w,r])=>lamps.push(...new T.Vector3(u,v,w).applyMatrix4(matrix).toArray(),r))
 })
 scene.add(batch)
 if(key!=='Screen'){
  geo.computeBoundingSphere()
  const records=entries.map((e,i)=>{const m=new T.Matrix4();batch.getMatrixAt(i,m);return {m,s:geo.boundingSphere.clone().applyMatrix4(m)}})
  batch.frustumCulled=false;batches.push({batch,records})
 }
}
function points(arr,dust){
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(arr.filter((_,i)=>i%4!==3),3));g.setAttribute('rad',new T.Float32BufferAttribute(arr.filter((_,i)=>i%4===3),1))
 const o=new T.Points(g,new T.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
 vertexShader:`attribute float rad;uniform float t;varying float power;void main(){
 vec3 p=position;
 ${dust?'p=mod(position+vec3(sin(t*.4+position.y),t*.39,cos(t*.3+position.x))-cameraPosition+24.,48.)-24.+cameraPosition;':''}
 vec4 mv=viewMatrix*vec4(p,1.);float d=-mv.z;
 power=(1.-smoothstep(${dust?'12.,24.':'48.,115.'},d))*(.84+.16*sin(t*2.+position.x*4.+position.y));
 gl_PointSize=clamp(${dust?'rad*38.':'rad*5900.'}/max(d,.1),1.,500.);
 gl_Position=projectionMatrix*mv;
 ${dust?'':'gl_Position.z-=.21*rad/max(d,.1);'}
 }`,fragmentShader:`varying float power;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(1.,.39,.056)*power*${dust?'pow(max(0.,1.-r),1.55)*1.8':'pow(max(0.,1.-r),4.)*.87'},1.);}`}))
 o.frustumCulled=false;scene.add(o)
}
points(lamps,false);points(Array.from({length:2000},()=>[Math.random()*48,Math.random()*48,Math.random()*48,.22+Math.random()]).flat(),true)

const floors=[],bridges=[]
nodes.forEach(([x,y,z,h],i)=>{
 for(let j=0;j<h;j++)floors.push({x,z,y:y+j*8,i,j})
 for(let off of [1,5]){
 if(off===1&&i%5===4||!nodes[i+off])continue
 const [X,Y,Z]=nodes[i+off]
 for(let j=0;j<Math.min(h,nodes[i+off][3]);j++)if(!j||(i+j+off)%3)bridges.push({x:(x+X)/2,z:(z+Z)/2,y:y+8*j,dh:Y-y,east:off===1,i,j})
 }
})
const player=new T.Vector3(),start=new T.Vector3(0,1.65,48),keys=new Set(),dlg=$('dialog'),body=document.body
let yaw=0,pitch=0,fly=false,play=false,progress=0,goal=0,drag=null,joyX=0,joyZ=0,lock=false,msgTimer,cur=0,level=0
const houses=['Amber','Lotus','Dawn','Koi','Incense','Silk','Bell','Pine','Crane','Iris','Storm','Silence','Imperial','Rain','Jade','Bamboo','Maple','Moon','Willow','Snow','Plum','Sunset','Mist','Star','Pearl']
const roomName=['Tea Hall','Archive','Armory','Floral Hall']
function say(s){$('#notice').textContent=s;$('#notice').style.opacity=1;clearTimeout(msgTimer);msgTimer=setTimeout(()=>$('#notice').style.opacity=0,2400)}
function floorAt(x,z,y){
 for(const f of floors){
  let a=Math.abs(x-f.x),b=Math.abs(z-f.z)
  if(a<=7.83&&b<=7.83&&Math.abs(f.y-y)<.62){
   let m=Math.max(a,b),s=Math.min(a,b)
   if(Math.abs(a-6.76)<.38&&Math.abs(b-6.76)<.38||m>7.49&&s>1.65||Math.abs(m-5)<.36&&s>1.2&&s<5.36||m<4.72&&s>1.55)return null
   return f.y
  }
 }
 for(const b of bridges){
  let u=b.east?x-b.x:z-b.z,v=b.east?z-b.z:x-b.x
  if(Math.abs(v)>1.62||Math.abs(u)>8.22)continue
  let h=b.y+b.dh*clamp((u+8)/16,0,1)
  if(Math.abs(h-y)<.62)return h
 }
 return null
}
function nearest(p){
 let best=Infinity,spot
 for(let f of floors){
  let x=clamp(p.x-f.x,-7.25,7.25),z=clamp(p.z-f.z,-7.25,7.25)
  if(Math.abs(Math.abs(x)-6.76)<.42&&Math.abs(Math.abs(z)-6.76)<.42)x=Math.sign(x)*6.15
  if(Math.min(Math.abs(x),Math.abs(z))>1.2&&Math.max(Math.abs(x),Math.abs(z))<5.5){
   if(Math.abs(x)>Math.abs(z))x=Math.sign(x)*(Math.abs(x)>3.6?5.9:1.1)
   else z=Math.sign(z)*(Math.abs(z)>3.6?5.9:1.1)
  }
  const v=new T.Vector3(f.x+x,f.y+1.65,f.z+z),d=p.distanceToSquared(v)
  if(d<best){best=d;spot=v;cur=f.i;level=f.j}
 }
 for(let b of bridges){
  let u=clamp(b.east?p.x-b.x:p.z-b.z,-8,8),v=new T.Vector3(b.x+(b.east?u:0),b.y+1.65+(u+8)*b.dh/16,b.z+(b.east?0:u))
  if(p.distanceToSquared(v)<best){best=p.distanceToSquared(v);spot=v;cur=b.i;level=b.j}
 }
 return spot
}
function mode(f){
 if(fly&&!f)player.copy(nearest(player))
 fly=f;body.classList.toggle('flying',f);$('#fly').textContent=f?'F　Land':'F　Fly'
}
let night=false,sitting=false
function sit(s){
 sitting=s;$('#sit').textContent=s?'E　Stand':'E　Sit'
}
$('#sit').onclick=()=>{if(fly)mode(false);sit(!sitting)}
$('#time').onclick=()=>{night=!night;$('#time').textContent=night?'☀':'☽';say(night?'Midnight':'Dusk')}
function reset(){
 sit(false)
 mode(false);player.copy(start);pitch=.055;yaw=0;keys.clear()
}
function enter(){
 play=true;body.classList.add('run');reset()
 say('Follow the lanterns · F to fly')
}
function back(){
 sit(false);fly=false;
 $('#place').textContent='霞の城';play=false;body.className='';document.exitPointerLock?.();progress=goal=0;keys.clear()
}
$('#home').onclick=back
$('#start').onclick=()=>goal=1
function toggle(){sit(false);mode(!fly);say(fly?'Free flight · Space ↑   Q ↓':'Walking')}
$('#fly').onclick=toggle
import {makeAtlas} from './atlas'
const chart=makeAtlas(nodes,bridges,houses,roomName,(i,j,title)=>{
 const [x,y,z]=nodes[i]
 dlg.close();reset();player.set(x,y+8*j+1.65,z+6.74);pitch=0;say(houses[i]+' · '+title)
})
function panel(map){
 if(dlg.open){dlg.close();return}
 document.exitPointerLock?.();keys.clear();joyX=joyZ=0
 $('h2').textContent=map?'Castle map':'Exploration'
 $('#atlas').hidden=!map;$('article').hidden=map;dlg.classList.toggle('atlasOpen',map)
 if(map)chart(cur,level,player,yaw)
 dlg.showModal()
}
$('#map').onclick=()=>panel(true);$('#help').onclick=()=>panel(false);$('#close').onclick=()=>dlg.close()
$('#full').onclick=()=>{if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen?.()}
import {musicPanel} from './music'
musicPanel()
onkeydown=e=>{
 if(dlg.open){if(e.code==='KeyM')dlg.close();return}
 if(!play){if(e.code==='Enter'&&e.target===body)goal=1;return}
 if(e.code==='Space')e.preventDefault()
 keys.add(e.code);if(e.repeat)return
 switch(e.code){
 case 'KeyF':toggle();break
 case 'KeyE':$('#sit').click();break
 case 'KeyT':$('#time').click();break
 case 'KeyR':reset();say('South bridge');break
 case 'KeyM':panel(true);break
 case 'KeyH':body.classList.toggle('hidden');break
 case 'KeyL':if(lock)document.exitPointerLock();else canvas.requestPointerLock?.()?.catch(()=>say('Drag to look'));break
 }
}
onkeyup=e=>keys.delete(e.code)
onblur=()=>{keys.clear();drag=null;joyX=joyZ=0}
document.onpointerlockchange=()=>{lock=document.pointerLockElement===canvas}
onwheel=e=>{if(!play)goal=clamp(goal+e.deltaY*.0014,0,1)}
canvas.onpointerdown=e=>{drag=e;canvas.setPointerCapture(e.pointerId)}
canvas.onlostpointercapture=()=>drag=null
function look(x,y){yaw-=x*.004;pitch=clamp(pitch-y*.004,-1.54,1.54)}
document.onpointermove=e=>{
 if(lock&&play)look(e.movementX,e.movementY)
 else if(drag&&e.pointerId===drag.pointerId){
 if(play)look(e.clientX-drag.clientX,e.clientY-drag.clientY)
 else goal=clamp(goal+(drag.clientY-e.clientY)/300,0,1)
 drag=e
 }}
const stick=$('.stick')
function steer(e){
 const b=stick.getBoundingClientRect(),x=e.clientX-b.left-54,z=e.clientY-b.top-54,d=Math.max(40,Math.hypot(x,z))
 joyX=x/d;joyZ=-z/d;$('.stick div').style.transform='translate('+40*joyX+'px,'+(-40*joyZ)+'px)'
}
stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);steer(e)}
stick.onpointermove=e=>{if(stick.hasPointerCapture(e.pointerId))steer(e)}
stick.onlostpointercapture=()=>{joyX=joyZ=0;$('.stick div').style.transform=''}
document.querySelectorAll('[data-key]').forEach(b=>{
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys.add(b.dataset.key)}
 b.onlostpointercapture=()=>keys.delete(b.dataset.key)
})
const held=k=>Number(keys.has(k))
function move(dt){
 const f=held('KeyW')-held('KeyS')+joyZ,r=held('KeyD')-held('KeyA')+joyX
 look((held('ArrowRight')-held('ArrowLeft'))*dt*380,(held('ArrowDown')-held('ArrowUp'))*dt*380)
 if(f||r)sit(false)
 let speed=dt*(fly?11:4.2)*(held('ShiftLeft')||held('ShiftRight')?2.25:1)/Math.max(1,Math.hypot(f,r))
 let dz=f*(fly?Math.cos(pitch):1)
 const dx=(r*Math.cos(yaw)-Math.sin(yaw)*dz)*speed,d=(r*-Math.sin(yaw)-Math.cos(yaw)*dz)*speed
 if(fly){
 player.x=clamp(player.x+dx,-164,164);player.z=clamp(player.z+d,-164,164)
 player.y=clamp(player.y+(f*Math.sin(pitch)+held('Space')-held('KeyQ'))*speed,-34,100)
 }else for(let axis of ['x','z']){
 let y=floorAt(player.x+(axis==='x'?dx:0),player.z+(axis==='z'?d:0),player.y-1.65)
 if(y!==null){player[axis]+=axis==='x'?dx:d;player.y=y+1.65}
 }
 const prevHeight=cam.position.y;cam.position.copy(player);cam.position.y=T.MathUtils.damp(prevHeight,player.y-(sitting?.8:0),12,dt);if(Math.abs(player.y-prevHeight)>1.9)cam.position.y=player.y;cam.rotation.set(pitch,yaw,0)
 nearest(player)
 const name=fly?'Free flight':houses[cur]+' · '+(level+1)
 if($('#place').textContent!==name)$('#place').textContent=name
 const deg=((Math.round(-yaw*180/pi)%360)+360)%360
 $('#compass').textContent='─  '+['N','NE','E','SE','S','SW','W','NW'][Math.round(deg/45)%8]+'  '+deg+'°  ─'
}
function resize(){
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.5,Math.sqrt(2400000/(innerWidth*innerHeight))))
 renderer.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.fov=cam.aspect<1?79:65;cam.updateProjectionMatrix()
}
resize();onresize=resize
let last=performance.now()
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
function tick(now){
 const dt=clamp((now-last)/1000,0,.06);last=now
 if(!reduced)U.t.value+=dt
 if(!play){
 progress=reduced?goal:T.MathUtils.damp(progress,goal,3.1,dt)
 const p=progress,s=1-p
 cam.position.set(-15*s,1.65+s*4.95,48+s*7)
 cam.rotation.set(.055+.045*s,-.42*s+(reduced?0:Math.sin(now*.0002)*.028*s),0)
 $('main').style.opacity=$('.intro').style.opacity=1-smooth(p,.02,.59)
 if(p>.995)enter()
 }else if(!dlg.open)move(dt)
 for(const o of doors){
 const near=Math.abs(cam.position.y-o.y-1.65)<2.1&&Math.hypot(cam.position.x-o.x,cam.position.z-o.z)<3.8
 if(!near&&o.open===0)continue
 o.open=T.MathUtils.damp(o.open,near?1:0,10,dt);if(!near&&o.open<.002)o.open=0
 const d=o.sign*1.59*o.open
 matrix.makeRotationY(o.a).setPosition(o.x+d*Math.cos(o.a)+.14*Math.sin(o.a),o.y,o.z-d*Math.sin(o.a)+.14*Math.cos(o.a))
 o.batch.setMatrixAt(o.i,matrix);o.batch.instanceMatrix.needsUpdate=true
 }
 cam.updateMatrixWorld()
 frustum.setFromProjectionMatrix(clip.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
 for(const {batch,records} of batches){
  let j=0
  for(const item of records)if(frustum.intersectsSphere(item.s))batch.setMatrixAt(j++,item.m)
  batch.count=j;batch.instanceMatrix.needsUpdate=true
 }
 U.tone.value=T.MathUtils.damp(U.tone.value,night?0:1,3.5,dt)
 animateDove(cam,U.t.value)
 renderer.render(scene,cam);requestAnimationFrame(tick)
}
tick(last)




