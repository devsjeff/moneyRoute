import { chromium } from 'playwright-core'
import {spawn} from 'node:child_process'
import {strict as assert} from 'node:assert'
let url = process.argv[2] || 'http://127.0.0.1:3191'
const server=process.argv[2]?null:spawn(process.execPath,['node_modules/next/dist/bin/next','start','-p','3191','-H','127.0.0.1'],{stdio:'inherit',windowsHide:true})
const browser=await chromium.launch({channel:'msedge',headless:true})
try{
const p=await browser.newPage({viewport:{width:1440,height:950},reducedMotion:'reduce'})
p.setDefaultTimeout(5000)
p.on('pageerror',e=>console.error(e))
p.on('requestfailed',r=>console.log(r.url(),r.failure().errorText))
if(server) {
 for(let i=0; i<60; i++){
   if(await fetch(url).then(r=>r.ok).catch(()=>false)) break
   await new Promise(resolve=>setTimeout(resolve,250))
 }
}
await p.goto(url)
await p.waitForSelector('.credit',{timeout:13000}).catch(()=>{})
await p.evaluate(()=>document.fonts.ready)
console.log('source',await p.locator('.converter .source').innerText())
for (const width of [1440,390,768,1024,1280,360]){
 await p.setViewportSize({width,height:width>900?950:854})
 await p.waitForTimeout(150)
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth), width)
 console.log(width,await p.evaluate(()=>[document.documentElement.scrollWidth,...[...document.querySelectorAll('input')].map(el=>[el.clientWidth,el.scrollWidth])]))
 if(process.env.SCREENSHOTS) await p.screenshot({path:'qa/s'+width+'.png',fullPage:width===1280})
}
for(const width of [390,1280]){
 await p.setViewportSize({width,height:860})
 await p.getByRole('textbox',{name:'You send',exact:true}).fill('500')
 await p.keyboard.press('Tab')
 await p.getByRole('button',{name:'You send currency, MYR'}).click()
 await p.locator('.option').filter({hasText:'SGD'}).click()
 await p.locator('.compare').first().click()
 if(process.env.SCREENSHOTS) await p.screenshot({path:'qa/modal'+width+'.png'})
 assert.equal(await p.locator('.result').count(),5)
 await p.locator('select').selectOption('fee')
 await p.locator('.save').click()
 await p.keyboard.press('Escape')
 await p.locator('.swap').click()
 await p.locator('.compare').first().click()
 assert.equal(await p.locator('dialog h2').innerText(),'Exchange rate')
 await p.keyboard.press('Escape')
 await p.reload()
 await p.waitForTimeout(600)
 await p.locator('.saved').click()
 await p.locator('.saved-line .pair').click()
 assert.equal(await p.locator('.choose').first().innerText(),'SGD')
 await p.locator('.peek-1').click()
 assert.equal(await p.locator('.picture .photo').getAttribute('src'),'/photos/sg.webp')
 await p.evaluate(()=>localStorage.clear())
 await p.reload()
 await p.waitForTimeout(700)
}
console.log('checks passed')
}finally{await browser.close();server?.kill()}
