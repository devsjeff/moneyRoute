'use client'

import Link from 'next/link'
import { useState } from 'react'
import { ArrowUpRight, Pencil, ChartNoAxesCombined } from 'lucide-react'
import { useTools, SaveButton } from '../site'
import { Credit, Modal } from '../controls'
import { isSource } from '../search'
import { money, exchange, displayRate } from '../../money'
import { demoQuotes } from '../../providers'

type Quote = { fee:number; rate:number }
export function Results(){
  const {pair,amount,feed,state}=useTools()
  const rate=exchange(feed.rates,pair)
  if(!isSource(pair.from)) return <section className="reference" id="results">
    <h3>1 {pair.from} = {displayRate(rate)} {pair.to}</h3>
    <Link href="/rates">Open currency converter →</Link>
    <Credit feed={feed} state={state}/>
  </section>
  return <div id="results">
    <div className="summary">
      <Link className="chart-link" href="/rates"><ChartNoAxesCombined/>1 {pair.from} = {displayRate(rate)} {pair.to}<ArrowUpRight size={18}/></Link>
      <Credit feed={feed} state={state}/>
      <SaveButton pair={pair}/>
    </div>
    <QuoteTable key={pair.from+pair.to+amount} />
  </div>
}
function QuoteTable(){
  const {pair,amount,feed}=useTools()
  const [custom,setCustom]=useState<Record<string,Quote>>({})
  const [edit,setEdit]=useState('')
  const [sort,setSort]=useState('payout')
  const [mine,setMine]=useState(false)
  const base=exchange(feed.rates,pair)
  const count=Object.keys(custom).length
  const rows=demoQuotes(pair,amount,base).map(p=>{
    const own=custom[p.name]
    const rate=own?.rate ?? base*(1-p.margin)
    const fee=own?.fee ?? p.fee
    return {...p,rate,fee,payout:(amount-fee)*rate,own}
  }).filter(p=>!mine||p.own).sort((a,b)=>sort==='fee'?a.fee-b.fee:sort==='rate'?b.rate-a.rate:b.payout-a.payout)

  return <section className="table-section">
    <div className="result-tools">
      <h2>{rows.length} provider{rows.length===1?'':'s'}</h2>
      {count>0 && <label><input type="checkbox" checked={mine} onChange={()=>setMine(!mine)}/> My quotes only</label>}
      <select aria-label="Sort providers" value={sort} onChange={e=>setSort(e.target.value)}>
        <option value="payout">Highest payout</option><option value="fee">Lowest fee</option><option value="rate">Highest rate</option>
      </select>
    </div>
    <p className="notice"><b>Example prices.</b> Open each provider to check its current offer. Use “Enter quote” to compare real prices for this amount.</p>
    <div className="row headings"><span>Provider</span><span>Exchange rate</span><span>Fee</span><span>Final payout</span><span>Provider site</span></div>
    {rows.map(p=><article key={p.name} className="row price">
      <div><img src={'/brands/'+p.logo+'.svg'} alt={p.name}/><small>{p.own?'Your quote':'Example'}</small></div>
      <span><small>Exchange rate</small>{displayRate(p.rate)}</span>
      <span><small>Fee</small>{money(p.fee)} {pair.from}</span>
      <strong><small>Final payout</small>{money(p.payout)} {pair.to}</strong>
      <div className="actions">
        <a className="black" href={p.url} target="_blank" rel="noopener noreferrer">Visit site <ArrowUpRight size={18}/></a>
        <button onClick={()=>setEdit(p.name)}><Pencil size={15}/>{p.own?'Edit quote':'Enter quote'}</button>
      </div>
    </article>)}
    <p className="fine">Examples use the reference rate with sample fees and margins. Your quotes stay on this page until you change the amount or route, refresh, or leave.</p>
    {edit && <Modal title={'Quote from '+edit} close={()=>setEdit('')}>
      <p>For a total cost of {money(amount)} {pair.from}, enter the provider’s exchange rate and fee. Include the fee in the total budget.</p>
      <form className="quote-form" onSubmit={e=>{
        e.preventDefault()
        const data=new FormData(e.currentTarget)
        setCustom({...custom,[edit]:{fee:Number(data.get('fee')),rate:Number(data.get('rate'))}})
        setEdit('')
      }}>
        <label>Rate for 1 {pair.from} in {pair.to}<input type="number" inputMode="decimal" required name="rate" step="any" min="0.00000001" max="1000000" defaultValue={custom[edit]?.rate}/></label>
        <label>Fee in {pair.from}<input type="number" inputMode="decimal" required name="fee" min="0" max={(amount-0.01).toFixed(2)} step="0.01" defaultValue={custom[edit]?.fee}/></label>
        <button className="black">Use this quote</button>
        {custom[edit] && <button type="button" onClick={()=>{
          const copy={...custom}; delete copy[edit]; setCustom(copy);setMine(false);setEdit('')
        }}>Remove quote</button>}
      </form>
    </Modal>}
  </section>
}
