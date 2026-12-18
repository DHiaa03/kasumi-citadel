
// Standalone capture harness. All geometry, lighting, doors and particles are rendered by the game.
const portrait=innerHeight>innerWidth,W=innerWidth,H=innerHeight
const output=document.createElement('canvas')
output.width=W;output.height=H
const pen=output.getContext('2d',{alpha:false})
const mix=(a,b,u)=>a+(b-a)*u, phase=(a,b,t)=>clamp((t-a)/(b-a),0,1),ease=u=>u*u*(3-2*u)
const V=(a,b,u)=>new T.Vector3(...a).lerp(new T.Vector3(...b),u)
const crest=new Image()
crest.src='data:image/svg+xml;base64,'+btoa('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 72" width="220" height="220" color="#ffe3a5">'+document.querySelector('#crest').innerHTML+'</svg>')
const maps=[]
window.mapsReady=async urls=>{
 for(let url of urls){
  let img=new Image();img.src=url;await img.decode();maps.push(img)
 }
}
window.renderShot=(t,quality=.955)=>{
 const c=pen,ratio=W/1920,unit=Math.min(W,H)/1080
 let eye,at,fov=portrait?79:62,roll=0,light=1,u,walking=false
 if(t<3.6){
  u=t/3.6
  eye=V([-18,19,55],[-10,5,45],u*(1.4-.4*u));at=V([2,12,15],[0,6,26],u)
  roll=.034*(1-u)
 }else if(t<9.45){
  u=phase(3.6,7.2,t)
  eye=V([0,1.66,51],[0,1.63,34.4],u);at=V([0,3.7,32],[1,1.52,28],ease(u))
  walking=true
 }else if(t<12.6){
  u=phase(9.45,12.6,t)
  eye=V([-64,5.64,-57.27],[-64.61,4.91,-61.48],u)
  at=V([-64,5.45,-64],[-65.68,4.28,-62.30],ease(u))
  fov=portrait?73:58
 }else if(t<14.4){
  u=phase(12.6,14.4,t)
  eye=V([-65.35,4.35,-61.72],[-65.73,4.28,-61.69],u)
  at=V([-65.64,4.22,-62.28],[-65.64,4.225,-62.28],u)
  fov=portrait?86:48
 }else if(t<18){
  u=phase(14.4,18,t)
  eye=V([0,1.7,25.8],[0,10.35,16.8],u)
  at=V([0,8,0],[0,18,0],ease(u));light=1-ease(phase(15.12,16.98,t))
 }else if(t<21.6){
  u=phase(18,21.6,t)
  eye=V([12,6.5,44],[17,27,10],u)
  at=V([19,8,-2],[1,26,-3],ease(u));roll=-.048*Math.sin(u*pi);light=0
 }else{
  u=(t-21.6)/7.2
  const a=.78-1.23*(u*(1.7-.7*u)),r=22+24*u
  eye=new T.Vector3(Math.sin(a)*r,26+19*u,Math.cos(a)*r)
  at=new T.Vector3(0,21+8*u,0);light=0
 }
 if(walking)eye.y+=.022*Math.sin((t-3.6)*13.96)
 cam.position.copy(eye);cam.lookAt(at);cam.rotateZ(roll);cam.fov=fov;cam.updateProjectionMatrix()
 U.t.value=t;U.tone.value=light
 tick((t+1)*1000)
 c.drawImage(canvas,0,0,W,H)
 const vignette=c.createRadialGradient(W/2,H*.475,Math.min(W,H)*.25,W/2,H*.5,Math.hypot(W,H)*.55)
 vignette.addColorStop(0,'rgba(12,4,12,0)');vignette.addColorStop(1,'rgba(10,4,12,.56)');c.fillStyle=vignette;c.fillRect(0,0,W,H)
 function title(str,font,size,y,space,color){
  c.font=font.replace('SIZE',size+'px');c.letterSpacing=space+'px';c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;c.fillText(str,W*.5+space*.5,H*y)
 }
 function rule(y,width){
  c.strokeStyle='#efc883';c.lineWidth=1.5*unit;c.beginPath()
  for(let s of [-1,1]){c.moveTo(W/2+s*width*.24,H*y);c.lineTo(W/2+s*width*.5,H*y)}
  c.stroke()
 }
 const end=ease(phase(24.52,25.45,t))
 if(t<3.55){
  const a=ease(phase(.08,.62,t))*(1-ease(phase(2.66,3.48,t)))
  c.save();c.globalAlpha=a
  const y=portrait?.71:.785,g=c.createLinearGradient(0,H*(y-.19),0,H*(y+.24))
  g.addColorStop(0,'#10080a00');g.addColorStop(.54,'#0e060ad9');g.addColorStop(1,'#11071400')
  c.fillStyle=g;c.fillRect(0,0,W,H)
  c.shadowColor='#14050b';c.shadowBlur=13*unit
  title('KASUMI','SIZE c',(portrait?119:112)*unit,y,17*unit,'#fff1ca')
  title('THE FLOATING CITADEL','600 SIZE Arial',28*unit,y+(portrait?.054:.091),7.5*unit,'#ffda97')
  c.restore()
 }
 if(t>=7.2&&t<9.45&&maps.length){
  const a=phase(7.2,7.35,t)*(1-phase(9.3,9.45,t)),pos=window.points
  c.save();c.globalAlpha=a
  c.drawImage(maps[t<8.26?0:t<9.16?1:2],0,0,W,H)
  const p=t<8.26?0:1,s=ease(p?phase(8.4,9.1,t):phase(7.35,8.17,t))
  let X=mix(pos[p].x,pos[p+1].x,s)*W,Y=mix(pos[p].y,pos[p+1].y,s)*H
  c.translate(X,Y);c.scale(unit,unit)
  let v=phase(p?9.1:8.2,p?9.4:8.5,t)
  if(v>0&&v<1){c.beginPath();c.arc(0,0,13+48*v,0,2*pi);c.lineWidth=5;c.strokeStyle='rgba(255,208,117,'+(1-v)+')';c.stroke()}
  c.fillStyle='#fffcf3';c.strokeStyle='#331d16';c.lineWidth=2
  if(portrait){c.beginPath();c.arc(0,0,17,0,2*pi);c.globalAlpha*=.82;c.fill();c.stroke()}
  else{const arrow=new Path2D('M0 0L3 30L10 22L17 35L22 32L15 20L27 19Z');c.fill(arrow);c.stroke(arrow)}
  c.restore()
 }
 if(end){
  c.save();c.globalAlpha=end;c.fillStyle='#090814ab';c.fillRect(0,0,W,H)
  c.shadowColor='#040008';c.shadowBlur=18*unit
  const y=portrait?.45:.46,k=(portrait?134:170)*unit
  const cy=portrait?.351:.295
  c.drawImage(crest,W/2-47*unit,H*cy-47*unit,94*unit,94*unit)
  rule(cy,330*unit)
  title('KASUMI','SIZE c',k,y,(portrait?14:26)*unit,'#fff2d4')
  title('THE FLOATING CITADEL','600 SIZE Arial',(portrait?28:29)*unit,y+(portrait?.058:.119),8*unit,'#ffcf87')
  title('PLAY IN YOUR BROWSER','600 SIZE Arial',22*unit,portrait?.608:.697,5*unit,'#f9d097')
  title('kasumi-citadel.vercel.app','SIZE Arial',(portrait?42:39)*unit,portrait?.645:.753,1.7*unit,'#fff4da')
  c.restore()
 }
 return output.toDataURL('image/jpeg',quality).split(',')[1]
}
