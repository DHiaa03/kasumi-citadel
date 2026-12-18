// Original plucked-string interlude for use without a connection.
function interlude(){
 const ctx=new AudioContext(),out=ctx.createGain(),echo=ctx.createDelay(),repeat=ctx.createGain()
 out.gain.value=.4;echo.delayTime.value=.43;repeat.gain.value=.26
 out.connect(ctx.destination);out.connect(echo);echo.connect(repeat);repeat.connect(echo);repeat.connect(ctx.destination)
 const pluck=(note,t,a,length)=>{
  for(const [h,g] of [[1,1],[2.006,.43],[3,.19],[4.01,.11],[5.01,.06]]){
   const o=ctx.createOscillator(),v=ctx.createGain(),hz=440*2**((note-69)/12)*h
   o.frequency.setValueAtTime(hz*1.012,t);o.frequency.exponentialRampToValueAtTime(hz,t+.055)
   v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(a*g,t+.009)
   v.gain.exponentialRampToValueAtTime(.00001,t+length/Math.sqrt(h))
   o.connect(v).connect(out);o.start(t);o.stop(t+length)
  }
 }
 const beat=(t,a)=>{
  const o=ctx.createOscillator(),v=ctx.createGain()
  o.frequency.setValueAtTime(132,t);o.frequency.exponentialRampToValueAtTime(42,t+.13)
  v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(a,t+.008);v.gain.exponentialRampToValueAtTime(.00001,t+1.5)
  o.connect(v).connect(out);o.start(t);o.stop(t+1.6)
 }
 const melody=[[62,0,69,70,0,65,0,0],[64,65,64,0,0,57,0,0],[58,0,65,0,70,69,0,65],[64,0,0,0,57,58,57,0],[62,0,74,0,76,77,0,0],[76,0,69,70,0,0,65,64],[65,0,58,0,57,0,53,0],[50,0,0,0,0,0,0,0]]
 let bar=0,time=ctx.currentTime+.06
 function queue(){
  while(time<ctx.currentTime+.5){
   const i=bar%8,root=[38,33,34,33,38,41,34,38][i]
   beat(time,.35);if(i%2)beat(time+1.8,.21)
   pluck(root,time,.28,5.4);pluck(root+7,time+.1,.11,3.5)
   melody[i].forEach((m,j)=>{if(m)pluck(m,time+.45*j+.024,.19-(j%2)*.057,3.1)})
   time+=3.6;bar++
  }
 }
 ctx.resume();queue();const handle=setInterval(queue,220)
 return ()=>{clearInterval(handle);ctx.close()}
}
export function musicPanel(){
 const $=s=>document.querySelector(s),panel=$('#jukebox'),stream=$('#stream'),state=$('#audioState'),button=$('#sound')
 let shutdown=()=>{},active=''
 function show(on){panel.hidden=!on;button.setAttribute('aria-expanded',String(on))}
 function switchTo(id){
  shutdown();shutdown=()=>{};stream.replaceChildren();active=id
  button.classList.toggle('on',!!id)
  for(let b of panel.querySelectorAll('.sources button'))b.classList.toggle('active',b.id===id)
 }
 function official(){
  if(active==='ost')return
  switchTo('ost')
  const player=document.createElement('iframe')
  player.title='Akaza Diving Through Infinity Castle · Go Shiina'
  player.allow='autoplay; encrypted-media; fullscreen'
  player.src='https://embed.music.apple.com/us/song/1797538355?theme=dark'
  stream.append(player)
  state.innerHTML='Press Play, then minimize to explore. Guest preview · 30 seconds. <a target="_blank" rel="noopener noreferrer" href="https://music.apple.com/us/song/1797538355">Apple Music ↗</a>'
 }
 button.onclick=()=>{show(panel.hidden);if(!panel.hidden&&!active)official()}
 $('#fold').onclick=()=>{show(false);button.focus()}
 $('#ost').onclick=official
 $('#score').onclick=()=>{switchTo('score');shutdown=interlude();state.textContent='Kasumi · Original instrumental · Offline'}
 $('#browse').onclick=()=>$('#song').click()
 $('#song').onchange=e=>{
  const file=e.target.files[0];if(!file)return
  switchTo('browse')
  const url=URL.createObjectURL(file),audio=new Audio(url)
  audio.loop=audio.controls=true;stream.append(audio);state.textContent=file.name
  audio.play().catch(()=>{if(active==='browse')state.textContent='Press play or choose another audio file.'})
  shutdown=()=>{audio.pause();URL.revokeObjectURL(url)};e.target.value=''
 }
 $('#stop').onclick=()=>{switchTo('');state.textContent='Music stopped.';show(false)}
 document.addEventListener('keydown',e=>{if(e.key==='Escape')show(false)})
}


