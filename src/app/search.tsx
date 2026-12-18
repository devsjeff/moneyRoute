'use client'

import { useState } from 'react'
import { ArrowRight, ChevronDown, ArrowLeftRight, ArrowUpRight } from 'lucide-react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { currencies, codes, popular, displayRate, exchange, type Code } from '../money'
import { CurrencyPicker, Credit, Modal, PairName, Flag } from './controls'
import { SaveButton, useTools } from './site'
import { Divider } from './art'

type Side = 'from'|'to'
export const isSource = (code:Code) => code==='MYR'||code==='SGD'

export function SearchBar({all=false}:{all?:boolean}) {
  const {pair,amount,change} = useTools()
  const router = useRouter()
  const path = usePathname()
  const [pick,setPick] = useState<Side|null>(null)
  const [entry,setEntry] = useState<string|null>(null)
  const [error,setError] = useState(false)
  function choose(code:Code){
    if(!pick) return
    const other = pick==='from'?'to':'from'
    if (pair[other]===code) change({from:pair.to,to:pair.from})
    else change({...pair,[pick]:code})
    setPick(null)
  }
  function field(side:Side){
    const label = side==='from'?'From':'To'
    const code = pair[side]
    return <button className="box pick" type="button" aria-haspopup="dialog" aria-label={label+', '+currencies[code][0]} onClick={()=>setPick(side)}>
      <span className="label">{label}</span>
      <span className="country"><Flag code={code}/>{currencies[code][0]} <small>{code}</small><ChevronDown size={19}/></span>
    </button>
  }
  const options:Code[] = all ? codes : pick==='from' ? ['MYR','SGD'] : codes.filter(c=>c!==pair.from)
  return <>
    <form className="query" onSubmit={e=>{
      e.preventDefault()
      const value = entry===null ? amount : Number(entry)
      if (!(value>=0.01)) { setError(true);return }
      change(pair,value)
      setEntry(null)
      setError(false)
      if(all) return
      if(path!=='/compare') router.push('/compare')
      else document.getElementById('results')?.scrollIntoView()
    }}>
      <label className="box amount">
        <span className="label">Amount</span>
        <span><input aria-label="Amount" inputMode="decimal" autoComplete="off"
          value={entry ?? amount.toLocaleString('en-US',{maximumFractionDigits:2})}
          onFocus={e=>e.target.select()}
          onChange={e=>{
            const value=e.target.value.replaceAll(',','')
            if(/^\d{0,9}(\.\d{0,2})?$/.test(value)){
              setError(false)
              setEntry(value)
              if(Number(value)>0) change(pair,Number(value))
            }
          }}
          onBlur={()=>{if(entry===null || Number(entry)>0)setEntry(null);else setError(true)}}/>
          <b>{pair.from}</b></span>
      </label>
      {field('from')}{field('to')}
      {all ? <button className="black" type="button" onClick={()=>{setEntry(null);setError(false);change({from:pair.to,to:pair.from})}}>Swap currencies <ArrowLeftRight size={20}/></button>
        : <button className="black" type="submit">Compare rates <ArrowRight/></button>}
      {error && <p role="alert">Enter an amount of at least 0.01.</p>}
    </form>
    {pick && <Modal title={pick==='from'?'From which country?':'To which country?'} close={()=>setPick(null)}>
      <CurrencyPicker code={pair[pick]} choose={choose} options={options}/>
    </Modal>}
  </>
}

export function Routes({rates=false}:{rates?:boolean}){
  const {change,feed,state}=useTools()
  return <section id="routes" className="block">
    <Divider/><h2>Popular routes</h2>
    <div className="route-list">
      {popular.map(p=><div className="route" key={p.from+p.to}>
        <Link className="load" href={rates?'/rates':'/compare'} onClick={()=>{change(p);window.scrollTo(0,0)}}>
          <PairName pair={p}/>
          <span>1 {p.from} = {displayRate(exchange(feed.rates,p))} {p.to}<ArrowUpRight size={22}/></span>
        </Link>
        <SaveButton pair={p} iconOnly/>
      </div>)}
    </div>
    <div className="source"><Credit feed={feed} state={state}/></div>
  </section>
}
