const fs=require('fs'),path=require('path')
process.chdir(__dirname)
const js=require('esbuild').buildSync({entryPoints:['world.js'],loader:{".png":"dataurl"},bundle:true,minify:true,write:false}).outputFiles[0].text
const css=fs.readFileSync('style.css','utf8').replace(/(title|jp).woff2/g,s=>'data:font/woff2;base64,'+fs.readFileSync(s).toString('base64'))
fs.writeFileSync('Kasumi.html',fs.readFileSync('index.html','utf8').replace('/*css*/',()=>css).replace('/*js*/',()=>js.replace(/<\/script/gi,'<\\/script'))+'\n<!--'+['three','cinzel','jp'].map(n=>fs.readFileSync(n+'-license.txt','utf8')).join('\n').replace(/--/g,'—')+'-->')
