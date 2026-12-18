const {chromium}=require('playwright-core'),path=require('path')
;(async()=>{
process.chdir(__dirname)
const b=await chromium.launch({...(process.env.CHROME_PATH ? {executablePath:process.env.CHROME_PATH} : {channel:'chrome'}),args:['--enable-unsafe-swiftshader']})
try{
const p=await b.newPage({viewport:{width:1200,height:720}})
p.on('console',m=>console.log(m.text().slice(0,900)));p.on('pageerror',e=>{console.error(e);process.exitCode=1});p.setDefaultTimeout(12000)
await p.goto(require('url').pathToFileURL(path.resolve('Kasumi.html')).href)
const snap=async n=>{await p.waitForTimeout(600);await p.screenshot({path:n+'.jpg',quality:93})}
await snap('cover');await p.click('#start');await p.waitForSelector('.run #fly');await snap('walk')
await p.click('#map');await p.click('#tower12');await p.click('.levels button:last-child')
await snap('top')
await p.keyboard.down('w');await p.waitForTimeout(1900);await p.keyboard.up('w');await snap('inside')
await p.keyboard.press('e');await p.waitForSelector('#sit:text("Stand")')
await p.keyboard.press('e')
await p.keyboard.press('t')
await p.keyboard.press('f');await p.keyboard.down('Space');await p.waitForTimeout(1200);await p.keyboard.up('Space');await snap('fly')
await p.keyboard.press('f');await p.waitForSelector('#fly:text("Fly")');await p.keyboard.press('r');await snap('night');await p.keyboard.press('t');await p.click('#home');await p.setViewportSize({width:390,height:844});await snap('phone');await p.click('#start');await p.waitForSelector('.run #fly');await p.click('#fly');await snap('handheld')
}finally{await b.close()}
})()

