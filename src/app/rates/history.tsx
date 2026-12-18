'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { useTools, SaveButton } from '../site'
import { Credit } from '../controls'
import { isSource } from '../search'
import { money, exchange, displayRate } from '../../money'

type Point = {date:string; rate:number}
function label(date:string) {
  return new Date(date).toLocaleDateString('en-GB',{day:'numeric',month:'short',timeZone:'UTC'})
}

export function History(){
  const {feed,state,pair,amount}=useTools()
  const rate=exchange(feed.rates,pair)
  return <section className="history">
    <div className="summary">
      <strong>1 {pair.from} = {displayRate(rate)} {pair.to}</strong>
      <Credit feed={feed} state={state}/>
      <SaveButton pair={pair}/>
    </div>
    <h2>{money(amount)} {pair.from} = {money(amount*rate)} {pair.to}</h2>
    <Chart key={pair.from+pair.to}/>
    {isSource(pair.from)&&<Link className="black inline" href="/compare">Compare providers <ArrowRight/></Link>}
  </section>
}

function Chart(){
  const {pair}=useTools()
  const [period,setPeriod]=useState(30)
  const [points,setPoints]=useState<Point[]>([])
  const [retry,setRetry]=useState(0)
  const [error,setError]=useState(false)
  const [hover,setHover]=useState<number|null>(null)
  useEffect(()=>{
    const controller=new AbortController()
    const start=new Date(Date.now()-100*86400000).toISOString().slice(0,10)
    const url='https://api.frankfurter.dev/v2/rates?base='+pair.from+'&quotes='+pair.to+'&from='+start
    setError(false)
    fetch(url,{signal:AbortSignal.any([controller.signal,AbortSignal.timeout(9000)])})
      .then(response=>response.json())
      .then((rows:Point[])=>{
        if(!Array.isArray(rows)||rows.length<2||rows.some(p=>!Number.isFinite(p.rate))) throw Error()
        if(!controller.signal.aborted)setPoints(rows)
      })
      .catch(()=>{if(!controller.signal.aborted)setError(true)})
    return ()=>controller.abort()
  },[pair.from,pair.to,retry])
  if(error) return <div className="notice">Rate history is unavailable. <button onClick={()=>setRetry(retry+1)}>Try again</button></div>
  if(!points.length) return <p className="placeholder" role="status">Loading daily rates…</p>
  const end=Date.parse(points[points.length-1].date)
  const sample=points.filter(p=>end-Date.parse(p.date)<period*86400000)
  const min=Math.min(...sample.map(p=>p.rate))
  const max=Math.max(...sample.map(p=>p.rate))
  const coords=sample.map((p,i)=>({
    x:1000*i/Math.max(1,sample.length-1),
    y:max===min?110:200-180*(p.rate-min)/(max-min)
  }))
  const line=coords.map(p=>p.x+','+p.y).join(' ')
  const active=hover??sample.length-1
  const current=sample[active]
  return <div className="timeline">
    <div className="chart-tools">
      <strong>{label(current.date)} · {displayRate(current.rate)} {pair.to}</strong>
      <div className="switch">{[7,30,90].map(n=><button key={n} aria-pressed={period===n} onClick={()=>{setHover(null);setPeriod(n)}}>{n} days</button>)}</div>
    </div>
    <div className="graph">
      <svg viewBox="0 0 1000 220" preserveAspectRatio="none" role="img" aria-label={'Daily rate from '+displayRate(sample[0].rate)+' to '+displayRate(sample[sample.length-1].rate)}>
        <defs><linearGradient id="shade" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#61ee8a"/><stop offset="1" stopColor="#f4fff6"/></linearGradient></defs>
        <polygon points={'0,220 '+line+' 1000,220'} fill="url(#shade)"/>
        <polyline points={line} fill="none" stroke="#112d15" strokeWidth={3} vectorEffect="non-scaling-stroke"/>
        <line x1={coords[active].x} x2={coords[active].x} y1={coords[active].y} y2={220} stroke="#112d15" strokeDasharray="4 5"/>
      </svg>
      <i style={{left:coords[active].x/10+'%',top:coords[active].y/2.2+'%'}}/>
      <input type="range" min={0} max={sample.length-1} value={active} aria-label="Daily rate" aria-valuetext={label(current.date)+' '+displayRate(current.rate)} onChange={e=>setHover(Number(e.target.value))}/>
    </div>
    <div className="axis"><span>{label(sample[0].date)}</span><span>{label(sample[sample.length-1].date)}</span></div>
    <div className="chart-tools"><span>Low <b>{displayRate(min)}</b> · High <b>{displayRate(max)}</b></span><a href="https://frankfurter.dev" target="_blank" rel="noreferrer">Daily rates by Frankfurter ↗</a></div>
  </div>
}
