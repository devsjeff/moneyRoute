import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowRight, Check, ChevronDown, Search, X } from 'lucide-react'
import { codes, currencies, type Code, type Pair, type Feed } from '../money'
import my from 'flag-icons/flags/1x1/my.svg'
import sg from 'flag-icons/flags/1x1/sg.svg'
import india from 'flag-icons/flags/1x1/in.svg'
import ph from 'flag-icons/flags/1x1/ph.svg'
import bd from 'flag-icons/flags/1x1/bd.svg'
import id from 'flag-icons/flags/1x1/id.svg'
import pk from 'flag-icons/flags/1x1/pk.svg'
import np from 'flag-icons/flags/1x1/np.svg'
import lk from 'flag-icons/flags/1x1/lk.svg'

const flags = { MYR: my, SGD: sg, INR: india, PHP: ph, BDT: bd, IDR: id, PKR: pk, NPR: np, LKR: lk }

export function Flag({ code }: { code: Code }) {
  return <img width="31" height="31" src={flags[code].src} alt="" className="flag"/>
}
export function PairName({ pair }: { pair: Pair }) {
  return <span className="pair"><Flag code={pair.from}/>{pair.from}<ArrowRight size={20}/><Flag code={pair.to}/>{pair.to}</span>
}

export function Credit({feed, state}: {feed: Feed; state: string}) {
  if (state === 'loading' && feed.source === 'Example') return <span>Fetching rates…</span>
  if (feed.source === 'Example') return <span>Offline · Example rate only</span>
  const daily = feed.source === 'Frankfurter'
  const date = new Date(feed.date).toLocaleString('en-GB', {
    day: 'numeric', month: 'short', ...daily ? { timeZone: 'UTC' } : { hour: '2-digit', minute: '2-digit' },
  })
  return <span className="credit">
    {state === 'offline' ? 'Cached · ' : ''}{date} · <a href={daily ? 'https://frankfurter.dev' : 'https://exchangerate.dev'} target="_blank" rel="noopener noreferrer">Rates by {feed.source}</a>
  </span>
}

export function CurrencyPicker({ code, choose, options=codes }: {code: Code; options?:Code[]; choose: (value: Code) => void}) {
  const [query,setQuery] = useState('')
  const matches = options.filter(c=>[c,...currencies[c]].join(' ').toLowerCase().includes(query.trim().toLowerCase()))
  return <>
    <label className="search"><Search size={20}/><input placeholder="Search country or currency" aria-label="Search country or currency" value={query} onChange={e=>setQuery(e.target.value)}/></label>
    {matches.length === 0 && <p>No currencies found. Try another country or code.</p>}
    {matches.map(c => <button className="option" key={c} onClick={()=>choose(c)}>
      <Flag code={c}/><b>{c}</b><span>{currencies[c][1]}</span>{c === code && <Check size={20}/>}
    </button>)}
  </>
}

export function Modal({ title, close, children, wide }: { title: string; close: ()=>void; children:ReactNode; wide?:boolean }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(()=>{
    const dialog = ref.current!
    dialog.showModal()
    dialog.querySelector('input')?.focus()
    return ()=>dialog.close()
  },[])
  return <dialog ref={ref} className={wide ? 'wide' : ''} aria-labelledby="modal-title" onCancel={close}
    onClick={e=>{if(e.target===ref.current) close()}}>
    <div className="sheet">
      <div className="sheet-title"><h2 id="modal-title">{title}</h2><button className="round" onClick={close} aria-label="Close"><X/></button></div>
      {children}
    </div>
  </dialog>
}
