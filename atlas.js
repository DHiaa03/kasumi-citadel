const $=s=>document.querySelector(s)
const svg=(tag,attr,content='')=>'<'+tag+' '+attr+'>'+content+'</'+tag+'>'
const at=(x,y,art,k=1)=>svg('g','transform="translate('+x+' '+y+') scale('+k+')"',art)
const point=(x,z)=>[320+3.5*x-.44*z,251+2.83*z]
const clouds='<path d="M0 0h85q16 0 16-8t-16-8H67q-10 0-10-6t10-6h40q10 0 10-6t-10-6H24M-26 8H46q8 0 8 6t-8 6H-4M7-9h29q14 0 14-6t-14-6H-2M64 16h92M12 27h106"/>'
const compass='<g fill="#dfbc78" text-anchor="middle"><text y="-25" font-size="14">N</text><circle r="15" stroke="#b8905b" fill="none"/><path d="M3 -22 6 1 -3 22 -6 -1Z"/><path fill="#513f33" d="M3 -22 -3 22 6 1Z"/><path d="M-22 0 0-3 22 0 0 3Z"/></g>'
function palace(h){
 let html='<path d="M-37 0 -18-8H29L37 0 18 8H-29Z" fill="#131d25" stroke="#ab8454"/><path d="M-33 1H32M-28 4H26" stroke="#98714b"/>'
 const count=Math.min(h,4)
 for(let k=0;k<count;k++){
  const w=1-.084*k,roof=k===count-1
  html+=at(0,-8*k, '<rect x="-21" y="-10" width="42" height="10" fill="currentColor"/><path d="M-20 0V-10M-15 0V-10M-10 0V-10M-6 0V-10M0 0V-10M6 0V-10M10 0V-10M15 0V-10M20 0V-10M-22 -4H22" stroke="#442221" stroke-width="1.8"/>'+
   '<path d="M-32-13Q-25-8-9-18H9Q25-8 32-13L25-8H-25Z" fill="#213542" stroke="currentColor" stroke-width="1.4"/>'+
   (roof?'<path d="M-21-14Q-11-14 0-23Q11-14 21-14Z" fill="#0b2330" stroke="currentColor"/><path d="M0-22V-29M-4-25H4" stroke="currentColor"/>':''),w)
 }
 return html
}
export function makeAtlas(nodes,bridges,houses,rooms,travel){
 const art=$('#mapArt')
 return (cur,level,player,yaw)=>{
 let selected=cur,layer=level
 const bg='<defs><pattern id="waves" patternUnits="userSpaceOnUse" width="36" height="18"><path d="M0 18a18 18 0 0 1 36 0M5 18a13 13 0 0 1 26 0M10 18a8 8 0 0 1 16 0" fill="none" stroke="#d9c995" opacity=".055"/></pattern></defs><rect width="640" height="494" fill="url(#waves)"/>'+
 svg('g','fill="none" stroke="#bda069" stroke-width="1.3" opacity=".46"',at(0,94,clouds,.54)+at(500,485,clouds)+at(34,307,clouds,.7)+at(525,216,clouds,.9)+at(300,33,clouds,.5))+at(40,56,compass)
 function paint(){
  let paths=''
  for(const b of bridges){
   if(b.j!==layer)continue
   const [x,y]=point(b.x,b.z)
   paths+=at(x,y,'<g transform="rotate('+(b.east?0:98.84)+')"><path d="M-39 0H39" stroke="#100f14" stroke-width="9"/><path d="M-39 -4H39 M-39 4H39" stroke="#cb9a61"/><path d="M-39 0H39" stroke="#b18658" stroke-width="6" stroke-dasharray="2 2"/></g>')
  }
  art.innerHTML=bg+paths+nodes.map(([x,y,z,h],i)=>{
   const [u,v]=point(x,z)
   const label=houses[i],kind=i===selected?'chosen':h<=layer?'lower':''
   return svg('g','class="pagoda '+kind+'" role="button" tabindex="0" id="tower'+i+'" aria-label="'+label+' House" aria-pressed="'+(i===selected)+'" transform="translate('+u+' '+v+')"',
    '<rect x="-51" y="-49" width="102" height="78" fill="transparent"/>'+
    (i===selected?'<circle r="38" cy="-10" stroke="#ffc177" stroke-width="1.5" fill="#aa3628" opacity=".82"/>':'')+
    palace(h)+
    '<text text-anchor="middle" y="24">'+label+'</text>')
  }).join('')
  let [u,v]=point(player.x,player.z)
  const away=u<16||u>624||v<15||v>478
  u=Math.max(16,Math.min(624,u));v=Math.max(15,Math.min(478,v))
  // Keep the player icon off the nameplate within a building.
  for(const [x,,z] of nodes){
   const [cx,cy]=point(x,z)
   if(Math.abs(cx-u)<36&&Math.abs(cy-v)<30){v=cy-11;break}
  }
  const angle=Math.atan2(-3.5*Math.sin(yaw)+.44*Math.cos(yaw),2.83*Math.cos(yaw))*180/Math.PI
  art.insertAdjacentHTML('beforeend',at(u,v,'<g pointer-events="none" transform="rotate('+angle+')"><circle r="12" fill="#143544" stroke="#7bfff4" stroke-width="2"/><path fill="#8ffff5" d="M0-11 7 7 0 4 -7 7Z"/></g>'))
  $('.strip span').textContent=away?'◆ Beyond map':'◆ You · '+(level+1)
  art.querySelectorAll('.pagoda').forEach((g,i)=>{
   g.onclick=()=>{selected=i;layer=Math.min(layer,nodes[i][3]-1);paint();$('#tower'+i).focus({preventScroll:true})}
   g.onkeydown=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();g.onclick()}}
  })
  $('#house').textContent=houses[selected]+' House'
  $('.levels').replaceChildren()
  for(let j=0;j<nodes[selected][3];j++){
   const title=rooms[(selected%5+2*Math.floor(selected/5)+j)%4],b=document.createElement('button')
   b.innerHTML='<span>'+['I','II','III','IV','V','VI','VII'][j]+'</span>'+title+' <em>→</em>'
   b.title='Travel to '+title+' · Floor '+(j+1)
   b.onclick=()=>travel(selected,j,title)
   if(j===layer)b.className='active'
   $('.levels').append(b)
  }
  $('#layer').textContent='Bridges · Floor '+(layer+1)
  $('#lower').disabled=!layer;$('#higher').disabled=layer===6
 }
 for(const id of ['lower','higher'])$('#'+id).onclick=()=>{layer+=id==='higher'?1:-1;paint()}
 paint()
 }
}

