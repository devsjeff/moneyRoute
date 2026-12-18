import { chromium } from 'playwright-core'
import { spawn } from 'node:child_process'
import assert from 'node:assert/strict'

const origin = process.argv[2] || 'http://127.0.0.1:3191'
const server = process.argv[2] ? null : spawn(process.execPath, ['node_modules/next/dist/bin/next','start','-p','3191','-H','127.0.0.1'], {stdio:'inherit',windowsHide:true})
const browser=await chromium.launch({channel:'msedge',headless:true})
try {
  const p=await browser.newPage({reducedMotion:'reduce'})
  p.setDefaultTimeout(12000)
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('response',r=>{if(r.url().startsWith(origin)&&r.status()>=400) errors.push(r.url())})
  if(server) for(let i=0;i<60;i++){
    if(await fetch(origin).then(r=>r.ok).catch(()=>false))break
    await new Promise(resolve=>setTimeout(resolve,250))
  }
  await p.goto(origin)
  const click=selector=>p.locator(selector).first().click()
  const button=(name)=>p.getByRole('button',{name,exact:true})
  const screen=async (width,name)=>{
    await p.setViewportSize({width,height:920})
    await p.evaluate(()=>document.fonts.ready)
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width)
    if(process.env.SCREENSHOTS)await p.screenshot({path:'qa/'+name+width+'.png'})
  }
  await p.waitForSelector('.credit')
  console.log(await p.locator('.credit').first().innerText())
  for (const width of [1440,1280,1024,768,390,360]) await screen(width,'home')
  for (const width of [390,1280]){
    await p.setViewportSize({width,height:920})
    await p.locator('.amount input').fill('500')
    await click('.pick')
    await p.locator('.option').filter({hasText:'SGD'}).click()
    await click('.query .black')
    await p.waitForURL('**/compare')
    await p.waitForSelector('.price')
    assert.equal(await p.locator('.price').count(),5)
    assert.equal(await p.locator('.amount input').inputValue(),'500')
    await screen(width,'results')
    await p.locator('select').selectOption('fee')
    await click('.actions button')
    await p.locator('[name=fee]').fill('3')
    await p.locator('[name=rate]').fill('70')
    await click('.quote-form .black')
    await p.getByRole('checkbox').check()
    assert.equal(await p.locator('.price').count(),1)
    assert.match(await p.locator('.price strong').innerText(),/34,790.00 INR/)
    await click('.save')
    await click('.chart-link')
    await p.waitForSelector('.graph')
    for(const days of [90,7,30]) {
      const b=button(days+' days')
      await b.click()
      assert.equal(await b.getAttribute('aria-pressed'),'true')
    }
    await screen(width,'rates')
    await click('.query .black')
    assert.match(await p.locator('.history h2').innerText(),/^500.00 INR/)
    await click('.saved')
    await click('.saved-line a')
    await p.waitForURL('**/compare')
    assert.match(await p.locator('.pick').first().innerText(),/Singapore/)
    await click('header .brand')
    await p.waitForURL(origin+'/')
    await click('.brands a')
    await p.waitForURL('**/providers#wise')
    await p.locator('#wise').waitFor()
    await screen(width,'providers')
    if(width<900) await click('.hamburger')
    await click('nav [href="/guides"]')
    await p.waitForSelector('.guides')
    for(let i=0;i<3;i++){
      await p.locator('.guides a').nth(i).click()
      await p.waitForSelector('.article')
      assert.equal(await p.locator('.article section').count(),3)
      await click('.article>a:first-child')
    }
    await click('header .brand')
    for (const [i,destination] of ['rates','compare','providers'].entries()){
      await p.locator('#how .steps a').nth(i).click()
      await p.waitForURL('**/'+destination)
      await click('header .brand')
    }
    await click('#faq summary')
    assert.equal(await p.locator('details[open]').count(),1)
    await p.evaluate(()=>{localStorage.clear();sessionStorage.clear()})
    await p.goto(origin)
    await p.waitForSelector('.credit')
    console.log('Passed at',width)
  }
  assert.deepEqual(errors,[])
} finally {
  await browser.close()
  server?.kill()
}
