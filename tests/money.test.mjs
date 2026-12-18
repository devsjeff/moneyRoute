import { test } from 'node:test'
import assert from 'node:assert/strict'
import { codes, exchange, getFeed, validPair, sample, money } from '../src/money.ts'
import { demoQuotes } from '../src/providers.ts'

test('amounts and cross rates use both USD quotes', () => {
  const rates = {...sample.rates, MYR: 4, INR: 88}
  assert.equal(money(1000 * exchange(rates,{from:'MYR',to:'INR'})), '22,000.00')
  for (const from of codes) for (const to of codes) {
    assert.ok(Math.abs(exchange(rates,{from,to}) * exchange(rates,{from:to,to:from}) - 1) < 1e-12)
  }
})
test('stored pairs must be supported and distinct', () => {
  assert.equal(validPair({from:'MYR',to:'MYR'}),false)
  assert.equal(validPair({from:'MYR',to:'USD'}),false)
  assert.equal(validPair({from:'SGD',to:'INR'}),true)
  assert.equal(validPair(null),false)
})
test('incomplete intraday data falls back to daily reference rates', async t => {
  const mock = t.mock.method(globalThis,'fetch',async url=>Response.json(url.includes('frankfurter')
    ? codes.map(quote=>({quote,rate:sample.rates[quote],date:'2026-09-02'}))
    : {base:'USD',rates:{MYR:1}}))
  const feed = await getFeed()
  assert.equal(mock.mock.callCount(),2)
  assert.equal(feed.source,'Frankfurter')
  assert.deepEqual(feed.rates,sample.rates)
})
test('unavailable feeds reject rather than presenting example data as real', async t => {
  t.mock.method(globalThis,'fetch',async()=>new Response(null,{status:429}))
  await assert.rejects(getFeed)
})
test('comparison uses local links for India and filters unavailable providers', () => {
  const my = demoQuotes({from:'MYR',to:'INR'},1000,22)
  const sg = demoQuotes({from:'SGD',to:'INR'},1000,71)
  assert.equal(my.length,4)
  assert.equal(sg.length,5)
  assert.equal(my[0].payout,995*22*0.999)
  assert.match(sg[0].url,/wise.com\/sg\//)
})
