const fs=require('fs'),assert=require('node:assert/strict')
process.chdir(__dirname)
const data=require('./city.json'),{nodes,world}=data
const code=fs.readFileSync('world.js','utf8')
const {floors,bridges,floorAt}=new Function('nodes','clamp',code.slice(code.indexOf('const floors='),code.indexOf('const player='))+code.slice(code.indexOf('function floorAt'),code.indexOf('function nearest'))+'return {floors,bridges,floorAt}')(nodes,(x,a,b)=>Math.max(a,Math.min(x,b)))
assert.equal(bridges.length,world.filter(w=>w[0].startsWith('Span')).length)
for(const b of bridges){
 assert(world.some(([name,x,y,z])=>name==='Span'+b.dh&&x===b.x&&z===b.z&&y===b.y))
 for(let dir of [-1,1]){
 let y=dir===1?b.y:b.y+b.dh
 for(let i=-160;i<=160;i++){
 const u=i*dir/10
 y=floorAt(b.x+(b.east?u:0),b.z+(b.east?0:u),y)
 assert(y!==null,JSON.stringify({b,i,dir}))
 }
 assert.equal(y,dir===1?b.y+b.dh:b.y)
 }}
for(const f of floors){
 for(let t=-7;t<=7;t+=.1){
 assert.equal(floorAt(f.x+t,f.z,f.y),f.y)
 assert.equal(floorAt(f.x,f.z+t,f.y),f.y)
 }
 assert.equal(floorAt(f.x+5,f.z+3,f.y),null)
}
console.log('Verified both directions for',bridges.length,'bridges and four doorways in each of',floors.length,'halls.')
