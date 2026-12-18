import * as T from 'three'
import model from './dove.json'
export function addDove(scene,tone){
 const root=new T.Group()
 root.position.fromArray(model.origin);root.rotation.y=.22
 scene.add(root)
 const dove=new T.Group();root.add(dove);dove.position.set(-.622,.252,.226)
 for(const m of model.meshes){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(m.vertices,3))
  geo.setIndex(m.indices);geo.computeVertexNormals()
  const color=new T.Vector3(...m.color.match(/../g).map(x=>parseInt(x,16)/255))
  const shader=new T.ShaderMaterial({
   side:T.DoubleSide,uniforms:{color:{value:color},tone},
   vertexShader:`varying vec3 N,P;
   void main(){N=mat3(modelMatrix)*normal;P=(modelMatrix*vec4(position,1.)).xyz;
   gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,
   fragmentShader:`varying vec3 N,P;
   uniform vec3 color;uniform float tone;
   void main(){
    vec3 n=normalize(N);vec3 eye=normalize(cameraPosition-P);
    float d=dot(n,normalize(vec3(-.46,.83,.52)));
    float edge=pow(1.-abs(dot(n,eye)),3.);
    vec3 base=color*(.68+.32*smoothstep(-.14,-.09,d)+.21*smoothstep(.61,.68,d));
    base+=vec3(1.,.59,.23)*edge*.37*max(n.y+.39,0.);
    base*=mix(vec3(.89,.84,.92),vec3(1.03,.98,.95),tone);
    gl_FragColor=vec4(base,1.);
   }`
  })
  const mesh=new T.Mesh(geo,shader)
  const target=m.group==='DoveHead'?dove:root
  if(target===dove)mesh.position.copy(dove.position).negate()
  target.add(mesh)
 }
 const shadow=new T.Mesh(new T.PlaneGeometry(.66,.44),new T.ShaderMaterial({transparent:true,depthWrite:false,
 vertexShader:'varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec2 st;void main(){gl_FragColor=vec4(.045,.012,.04,.81*(1.-smoothstep(.045,.49,length(st-.5))));}'}))
 shadow.rotation.x=-Math.PI/2;shadow.position.set(-.74,.003,.23);root.add(shadow)
 return function update(cam,time){
 const p=cam.position
 root.visible=p.distanceToSquared(root.position)<1225&&Math.abs(p.y-root.position.y)<12
 if(!root.visible)return
 dove.rotation.y=-.3+.35*Math.sin(time*1.6)+.28*Math.sin(time*3.15)
 dove.rotation.z=-.38*Math.pow(Math.max(0,Math.sin(time*2.8)),9)
 }
}
