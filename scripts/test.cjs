const {chromium}=require('playwright'),assert=require('node:assert'),fs=require('fs')
;(async()=>{let b=await chromium.launch(process.platform==='win32'?{channel:'chrome'}:{});try{
for(let width of [1440,768,375]){
let p=await b.newPage({viewport:{width,height:850}}),errors=[]
p.on('pageerror',e=>errors.push(e.message))
let live=process.argv[2]
await p.goto(live||require('url').pathToFileURL(process.cwd()+'/preview/index.html').href)
await p.waitForSelector('article',{timeout:15000})
assert.equal(await p.locator('nav button').count(),7)
assert.equal(await p.locator('h1').innerText(),'Zeitverlauf')
await p.selectOption('#lang','fa');assert.equal(await p.getAttribute('html','dir'),'rtl')
await p.fill('#query','مرتس');assert(await p.locator('article').count()>=1)
await p.click('#filter');await p.selectOption('[data-field=year]','2026');assert.equal(await p.locator('article').count(),0)
await p.click('[data-k=clear]');await p.click('#filter')
for(let i of [0,2,3,4,5,6,1]){
await p.locator('nav button').nth(i).click()
assert(await p.locator('section button:visible').count())
assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth && [...document.querySelectorAll('nav button')].every(b=>b.scrollWidth<=b.clientWidth+1)))
if(i===2){assert.equal(await p.locator('path').count(),16);await p.click('[data-k=map][data-v="1"]');assert(await p.locator('path').count()>100)}
if(i===5)await p.selectOption('[data-side="1"]','3')
if(i===0||i===4){await p.locator('section button:visible').first().click();assert(await p.locator('article').count())}
}
assert.deepEqual(errors,[]);console.log(width,'passed');await p.close()
}
}finally{await b.close()}})()

