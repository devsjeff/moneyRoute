'use client'

import { useEffect, useState } from 'react'
import {
  ArrowDownUp, ArrowRight, ArrowUpRight, Bookmark, ChevronDown, CircleHelp,
  Info, Menu, Plus, X, Check, ChartNoAxesCombined,
} from 'lucide-react'
import { displayRate, exchange, money, popular, samePair, validPair, type Pair } from '../money'
import { providers, demoQuotes } from '../providers'
import { Headline, Gallery, Divider } from './art'
import { Credit, CurrencyPicker, Field, Modal, PairName } from './controls'
import { useFeed } from './useFeed'

const questions = [
  ['Can I send money through MoneyRoute?', 'MoneyRoute helps you compare options. Follow a provider link to check the final price, verify your identity and complete the transfer on its website. We never take payment or handle your money.'],
  ['How current are the exchange rates?', 'We check Exchangerate.dev every five minutes. Its free feed has a 15-minute delay and market closures can make rates older. If it’s unavailable, we try Frankfurter’s daily reference rates. Look below the converter for the source and time.'],
  ['Why is the final payout different?', 'The converter uses a reference rate before fees. Each provider sets its own exchange rate and charges. Our comparison uses example fees and payouts for now. Always check the actual amount your recipient will get before sending.'],
  ['Is MoneyRoute free to use?', 'Yes. The current links go directly to providers. In the future, we may earn a commission when you use a partner link.'],
  ['Where are my saved routes stored?', 'Saved currency pairs stay in this browser on your device. Open Saved routes to use or remove a pair. Clearing site data also removes saved routes.'],
]
const steps = [
  ['Choose your route', 'Enter how much you want to send or how much you want someone to receive.'],
  ['Compare payouts', 'Check how the exchange rate and fees affect the amount that arrives.'],
  ['Send with a provider', 'Follow the link, review the final quote and complete your transfer there.'],
]
const savedKey = 'moneyroute-pairs-v1'
type Side = 'from' | 'to'
type Panel = Side | 'saved' | 'info' | 'results'

function Logo() {
  return <a className="brand" href="#compare" aria-label="MoneyRoute home"><img alt="" width="46" height="40" src="/mark.svg"/>MoneyRoute</a>
}

export default function Home() {
  const [pair,setPair] = useState<Pair>(popular[0])
  const [base,setBase] = useState<{side: Side; amount: number}>({side:'from',amount:1000})
  const [editing, setEditing] = useState<{side: Side; value: string} | null>(null)
  const [panel,setPanel] = useState<Panel | null>(null)
  const [menu,setMenu] = useState(false)
  const [dropdown,setDropdown] = useState(false)
  const [saved,setSaved] = useState<Pair[]>([])
  const [temporary,setTemporary] = useState(false)
  const [sort,setSort] = useState('payout')
  const [error,setError] = useState(false)
  const {feed,state} = useFeed()
  const rate = exchange(feed.rates,pair)
  const send = base.side === 'from' ? base.amount : base.amount / rate
  const receive = base.side === 'to' ? base.amount : base.amount * rate
  const supported = pair.from === 'MYR' || pair.from === 'SGD'
  const isSaved = saved.some(p=>samePair(p,pair))
  const credit = <Credit feed={feed} state={state}/>
  const rateText = '1 '+pair.from+' = '+displayRate(rate)+' '+pair.to

  useEffect(()=>{
    try {
      const items = JSON.parse(localStorage.getItem(savedKey) || '[]')
      if (Array.isArray(items)) setSaved(items.filter(validPair))
    } catch { setTemporary(true) }
    function outside(e: Event) {
      if (!(e.target as Element).closest('header')) {
        setMenu(false)
        setDropdown(false)
      }
    }
    function escape(e: KeyboardEvent) {
      if (e.key === 'Escape') { setMenu(false); setDropdown(false) }
    }
    document.addEventListener('click', outside)
    document.addEventListener('keydown', escape)
    return ()=>{
      document.removeEventListener('click',outside)
      document.removeEventListener('keydown',escape)
    }
  },[])

  function toggleSave(p: Pair) {
    const list = saved.some(v=>samePair(v,p)) ? saved.filter(v=>!samePair(v,p)) : [p,...saved]
    setSaved(list)
    try { localStorage.setItem(savedKey, JSON.stringify(list)) } catch { setTemporary(true) }
  }
  function select(p: Pair) {
    setPair(p)
    setPanel(null)
    setMenu(false)
    setDropdown(false)
    setError(false)
    setBase({side:'from', amount: Number(send.toFixed(2)) || 1000})
    document.getElementById('compare')?.scrollIntoView()
  }
  function swap() {
    setPair({from:pair.to,to:pair.from})
    setBase({side:base.side === 'from' ? 'to' : 'from', amount:base.amount})
    setPanel(null)
  }
  function field(side: Side) {
    return <Field label={side === 'from' ? 'You send' : 'They receive'} code={pair[side]}
      amount={side === 'from' ? send : receive}
      editing={editing?.side === side ? editing.value : null}
      onEdit={value=>{
        if (value === null) { setEditing(null); return }
        setEditing({side,value})
        setError(false)
        setBase({side,amount:Number(value)||0})
      }}
      onPick={()=>setPanel(side)} />
  }
  const saveButton = <button className="save" onClick={()=>toggleSave(pair)}>
    {isSaved ? <Check size={18}/> : <Bookmark size={18}/>}{isSaved ? 'Saved' : 'Save route'}
  </button>
  return <>
    <header>
      <div className="wrap nav">
        <Logo/>
        <nav className={menu ? 'open' : ''} aria-label="Main">
          <a href="#compare" onClick={()=>{setMenu(false);setDropdown(false)}}>Compare rates</a>
          <div className="routes-menu">
            <button aria-expanded={dropdown} onClick={()=>setDropdown(!dropdown)}>Popular routes <ChevronDown size={16}/></button>
            {dropdown && <div className="dropdown">
              {popular.map(p=><button key={p.from+p.to} onClick={()=>select(p)}><PairName pair={p}/></button>)}
              <a href="#routes" onClick={()=>{setMenu(false);setDropdown(false)}}>View routes <ArrowRight size={18}/></a>
            </div>}
          </div>
          <a href="#how" onClick={()=>{setMenu(false);setDropdown(false)}}>How it works</a>
          <a href="#faq" onClick={()=>{setMenu(false);setDropdown(false)}}>FAQs</a>
        </nav>
        <button className="black saved" onClick={()=>{setPanel('saved'); setMenu(false);setDropdown(false)}} aria-label="Saved routes">
          <Bookmark size={18} fill={saved.length ? 'currentColor' : 'none'}/><span>Saved routes</span>
        </button>
        <button className="hamburger" aria-label="Menu" aria-expanded={menu} onClick={()=>setMenu(!menu)}>{menu ? <X/> : <Menu/>}</button>
      </div>
    </header>
    <main id="compare" className="wrap">
      <Headline/>
      <div className="hero">
        <form className="converter" onSubmit={e=>{
          e.preventDefault()
          if (send<0.01 || receive<0.01) {setError(true);return}
          setPanel(supported?'results':'info')
        }}>
          {field('from')}
          <div className="rate-line">
            <button className="rate" type="button" onClick={()=>setPanel('info')} aria-label={'Rate details, '+rateText}>
              <ChartNoAxesCombined size={19}/>{rateText}<Info size={16}/>
            </button>
            <button className="swap" type="button" aria-label="Swap currencies" onClick={swap}><ArrowDownUp size={21}/></button>
          </div>
          {field('to')}
          <button className="black compare" type="submit">{supported ? 'Compare rates' : 'View rate details'} <ArrowRight size={23}/></button>
          <div className="source">{error ? <b role="alert">Enter at least 0.01 in both currencies.</b> : credit}</div>
        </form>
        <Gallery/>
      </div>
      <section className="brands" aria-label="Provider websites">
        <span>Compare providers like</span>
        {providers.map(p=><a key={p.name} href={p.url} target="_blank" rel="noopener noreferrer" aria-label={'Visit '+p.name}>
          <img className={p.logo} src={'/brands/'+p.logo+'.svg'} alt={p.name}/>
        </a>)}
      </section>
      <section id="routes" className="block">
        <Divider/><h2>Popular routes</h2>
        <div className="route-list">
          {popular.map(p=>{
            const kept = saved.some(s=>samePair(s,p))
            return <div className="route" key={p.from+p.to}>
              <button className="load" onClick={()=>select(p)}>
                <PairName pair={p}/>
                <span>1 {p.from} = {displayRate(exchange(feed.rates,p))} {p.to}<ArrowUpRight size={22}/></span>
              </button>
              <button className="round" aria-label={(kept?'Remove ':'Save ')+p.from+' to '+p.to} aria-pressed={kept} onClick={()=>toggleSave(p)}>
                <Bookmark size={21} fill={kept?'currentColor':'none'}/>
              </button>
            </div>
          })}
        </div>
        <div className="source">{credit}</div>
      </section>
      <section id="how" className="block">
        <Divider/><h2>How it works</h2>
        <div className="steps">
          {steps.map(([title,copy],i)=><article key={title}><span>0{i+1}</span><h3>{title}</h3><p>{copy}</p></article>)}
        </div>
      </section>
      <section id="faq" className="block">
        <Divider/><h2>Frequently asked questions</h2>
        {questions.map(([q,a])=><details key={q}><summary>{q}<Plus/></summary><p>{a}</p></details>)}
      </section>
    </main>
    <footer><div className="wrap"><Logo/><p>Reference rates only. Confirm fees and the final payout with your provider.</p><a href="#compare">Back to top ↑</a></div></footer>

    {(panel==='from'||panel==='to') && <Modal title={panel==='from'?'Send currency':'Receive currency'} close={()=>setPanel(null)}>
      <CurrencyPicker code={pair[panel]} choose={value=>{
        if (pair[panel=== 'from' ? 'to' : 'from']===value) swap()
        else { setPair({...pair,[panel]:value}); setPanel(null) }
      }}/>
    </Modal>}
    {panel==='saved' && <Modal title="Saved routes" close={()=>setPanel(null)}>
      <div className="current"><PairName pair={pair}/>{saveButton}</div>
      {!saved.length && <p>Save your current route to use it again in this browser.</p>}
      {saved.map(p=><div key={p.from+p.to} className="saved-line">
        <button onClick={()=>select(p)}><PairName pair={p}/></button>
        <button className="round" aria-label={'Remove '+p.from+' to '+p.to} onClick={()=>toggleSave(p)}><X size={19}/></button>
      </div>)}
      {temporary && <p>Browser storage is off. Routes will only be saved until you refresh.</p>}
    </Modal>}
    {panel==='info' && <Modal title="Exchange rate" close={()=>setPanel(null)}>
      <div className="current"><PairName pair={pair}/>{saveButton}</div>
      <h3>{rateText}</h3>
      <p>This reference rate excludes provider fees. {feed.source==='Exchangerate.dev' ? 'The feed is delayed by '+feed.delayed+' minutes and may be older when markets close.' : feed.source==='Frankfurter' ? 'This is a daily rate.' : 'This is an illustrative rate while the feeds are unavailable.'}</p>
      <div className="source">{credit}</div>
      {!supported && <p>Provider comparisons are available for transfers from Malaysia or Singapore.</p>}
      <button className="black compare" onClick={()=>setPanel(null)}>Back to calculator <ArrowRight/></button>
    </Modal>}
    {panel==='results' && <Modal wide title="Compare providers" close={()=>setPanel(null)}>
      <div className="current"><PairName pair={pair}/>{saveButton}</div>
      <div className="notice"><CircleHelp size={20}/><div><b>Demo comparison</b><br/>Fees and payouts are examples. Check availability and the actual quote on each provider’s website.</div></div>
      <div className="result-tools"><b>Sending {money(send)} {pair.from}</b>
        <select aria-label="Sort providers" value={sort} onChange={e=>setSort(e.target.value)}>
          <option value="payout">Highest payout</option><option value="fee">Lowest fee</option>
        </select>
      </div>
      {demoQuotes(pair,send,rate).sort((a,b)=>sort==='fee'?a.fee-b.fee:b.payout-a.payout).map(p=>
        <a className="result" key={p.name} href={p.url} target="_blank" rel="noopener noreferrer">
          <img className={p.logo} src={'/brands/'+p.logo+'.svg'} alt={p.name}/>
          <span><small>Fee</small>{money(p.fee)} {pair.from}</span>
          <span><small>They receive</small><b>{money(p.payout)} {pair.to}</b></span>
          <ArrowUpRight/>
        </a>)}
      <div className="source">{credit}</div>
    </Modal>}
  </>
}
