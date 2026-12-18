const fs=require('fs'),{chromium}=require('playwright-core'),esbuild=require('esbuild'),path=require('path'),{spawn}=require('child_process')
process.chdir(__dirname)
const read=f=>fs.readFileSync(f,'utf8').replace(/^\uFEFF/,'').replace(/\r/g,'')
const portrait=process.argv.includes('vertical'),preview=process.argv.includes('check'),label=portrait?'vertical':'wide'
const [width,height]=portrait?[1080,1920]:[1920,1080],scale=portrait?2:1.5
const input=read('../world.js')
.replace('const dt=clamp((now-last)/1000,0,.06);last=now','const dt=1/30')
.replace(/ if\(!reduced\)U.t.value[^]+?(?= for\(const o of doors\))/,'')
.replace(/ U\.tone\.value=T\.MathUtils\.damp.*\n/,'')
.replace(';requestAnimationFrame(tick)','').replace('tick(last)',read('director.js'))
const bundle=esbuild.buildSync({stdin:{contents:input,resolveDir:path.resolve('..')},bundle:true,write:false,minify:false}).outputFiles[0].text
const css=read('../style.css').replace(/(title|jp).woff2/g,s=>'data:font/woff2;base64,'+fs.readFileSync('../'+s).toString('base64'))
const html=read('../index.html').replace('/*css*/',()=>css).replace('/*js*/',()=>bundle.replace(/<\/script/gi,'<\\/script'))
;(async()=>{
const b=await chromium.launch({...(process.env.CHROME_PATH ? {executablePath:process.env.CHROME_PATH} : {channel:'chrome'}),args:['--enable-gpu','--ignore-gpu-blocklist',...(process.platform==='win32'?['--use-angle=d3d11']:[]),'--disable-background-timer-throttling','--disable-renderer-backgrounding']})
try{
 const p=await b.newPage({viewport:{width,height}})
 p.on('pageerror',e=>console.error(e.message));p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,530))})
 await p.addInitScript(()=>{let j=384;Math.random=()=>((j=(Math.imul(1664525,j)+1013904223)>>>0)/4294967296)})
 await p.route('http://localhost:32345/',r=>r.fulfill({contentType:'text/html; charset=utf-8',body:html}))
 await p.goto('http://localhost:32345/')
 await p.evaluate(async()=>{await document.fonts.load('120px c');await document.fonts.ready})
 const mp=await b.newPage({viewport:{width:width/scale,height:height/scale},deviceScaleFactor:scale,reducedMotion:'reduce'})
 await mp.goto(require('url').pathToFileURL(path.resolve('../Kasumi.html')).href)
 await mp.click('#start');await mp.click('#map');await mp.waitForTimeout(550)
 const pts=[{x:.5,y:.59}],maps=[]
 const point=async q=>{let r=await mp.locator(q).first().boundingBox();pts.push({x:(r.x+r.width*.48)*scale/width,y:(r.y+r.height*.48)*scale/height})}
 const snap=async()=>{maps.push('data:image/jpeg;base64,'+(await mp.screenshot({type:'jpeg',quality:98})).toString('base64'))}
 await snap();await point('#tower0');await mp.click('#tower0');await mp.waitForTimeout(280);await snap();await point('.levels button');await mp.locator('.levels button').first().hover();await mp.waitForTimeout(350);await snap();await mp.close()
 await p.evaluate(async a=>{window.points=a.pts;await window.mapsReady(a.maps)},{maps,pts})
 const frame=async t=>Buffer.from(await p.evaluate(t=>window.renderShot(t),t),'base64')
 if(preview){
  const times=[0,1.5,3.55,3.61,5.4,6.6,7.1,7.78,8.87,9.55,10.6,11.5,12.5,12.66,13.6,14.35,14.5,16,17.9,18.1,19.6,21.51,21.65,23,24.5,26,28.5]
  for(const [i,t] of times.entries())fs.writeFileSync(label+i+'.jpg',await frame(t))
  return
 }
 const ff=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate','30','-vcodec','mjpeg','-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:v','libx264','-preset','fast','-crf','16','-threads','8','-g','60',label+'.mp4'],{stdio:['pipe','ignore','inherit']})
 const closed=new Promise(resolve=>ff.once('exit',resolve))
 for(let i=0;i<864;i++){
  let buf=await frame(i/30)
  if(!ff.stdin.write(buf))await new Promise(resolve=>ff.stdin.once('drain',resolve))
  if(i%90===0)console.log(label,i,new Date().toISOString())
  if(i===797||i===44)fs.writeFileSync(label+'-poster'+i+'.jpg',buf)
 }
 ff.stdin.end();if(await closed)throw Error('encoding failed')
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
