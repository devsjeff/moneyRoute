'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Bookmark, Check, Menu, X, ArrowRight, ArrowUp } from 'lucide-react'
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { popular, samePair, validPair, type Pair } from '../money'
import { Modal, PairName } from './controls'
import { useFeed } from './useFeed'

type Tools = ReturnType<typeof useFeed> & {
  pair: Pair
  amount: number
  change: (pair: Pair, amount?: number) => void
  saved: Pair[]
  toggle: (pair: Pair) => void
}
const Context = createContext<Tools | null>(null)
export function useTools() { return useContext(Context)! }
const savedKey = 'moneyroute-pairs-v1'
const currentKey = 'moneyroute-selection'
const navigation = [
  ['/compare','Compare rates'], ['/rates','Exchange rates'], ['/providers','Providers'], ['/guides','Guides'], ['/#faq','FAQs'],
]

function Logo() {
  return <Link className="brand" href="/" aria-label="MoneyRoute home"><img alt="" width="46" height="40" src="/mark.svg"/>MoneyRoute</Link>
}

export function SaveButton({pair,iconOnly=false}:{pair:Pair;iconOnly?:boolean}) {
  const {saved,toggle} = useTools()
  const active = saved.some(p=>samePair(p,pair))
  return <button type="button" aria-pressed={active} className={iconOnly?'round':'save'} aria-label={(active?'Remove ':'Save ')+pair.from+' to '+pair.to} onClick={()=>toggle(pair)}>
    {active && !iconOnly ? <Check size={19}/> : <Bookmark size={20} fill={active?'currentColor':'none'}/>}
    {!iconOnly && (active?'Saved':'Save route')}
  </button>
}

export function Site({children}:{children:ReactNode}) {
  const path = usePathname()
  const [menu,setMenu] = useState(false)
  const [bookmarks,setBookmarks] = useState(false)
  const [saved,setSaved] = useState<Pair[]>([])
  const [temporary,setTemporary] = useState(false)
  const [pair,setPair] = useState<Pair>(popular[0])
  const [lastComparison,setLastComparison] = useState<Pair>(popular[0])
  const [amount,setAmount] = useState(1000)
  const data = useFeed()

  useEffect(()=>{
    try {
      const list = JSON.parse(localStorage.getItem(savedKey)||'[]')
      if(Array.isArray(list)) setSaved(list.filter(validPair))
      const selection = JSON.parse(sessionStorage.getItem(currentKey)||'null')
      if(validPair(selection?.pair) && Number.isFinite(selection.amount) && selection.amount>0) {
        setPair(selection.pair)
        if(validPair(selection.lastComparison)) setLastComparison(selection.lastComparison)
        setAmount(selection.amount)
      }
    } catch {setTemporary(true)}
    function outside(event:Event) {
      if (!(event.target as Element).closest('header')) setMenu(false)
    }
    function escape(event:KeyboardEvent) { if(event.key==='Escape') setMenu(false) }
    document.addEventListener('pointerdown',outside)
    document.addEventListener('keydown',escape)
    return ()=>{
      document.removeEventListener('pointerdown',outside)
      document.removeEventListener('keydown',escape)
    }
  },[])
  useEffect(()=>{setMenu(false);setBookmarks(false)},[path])
  const activePair = (path==='/'||path==='/compare') && pair.from!=='MYR' && pair.from!=='SGD' ? lastComparison : pair
  function change(next: Pair,value = amount) {
    const nextComparison = next.from==='MYR'||next.from==='SGD' ? next : lastComparison
    setLastComparison(nextComparison)
    setPair(next)
    setAmount(value)
    try {sessionStorage.setItem(currentKey,JSON.stringify({pair:next,amount:value,lastComparison:nextComparison}))} catch { /* private browsing */ }
  }
  function toggle(p: Pair) {
    const list = saved.some(v=>samePair(v,p)) ? saved.filter(v=>!samePair(v,p)) : [p,...saved]
    setSaved(list)
    try {localStorage.setItem(savedKey,JSON.stringify(list))} catch {setTemporary(true)}
  }

  return <Context.Provider value={{...data,pair:activePair,amount,change,saved,toggle}}>
    <header>
      <div className="wrap nav">
        <Logo/>
        <nav className={menu?'open':''} aria-label="Main">
          {navigation.map(([href,title])=><Link key={href} href={href} onClick={()=>setMenu(false)}
            aria-current={path.startsWith(href)?'page':undefined}>{title}</Link>)}
        </nav>
        <button className="black saved" onClick={()=>{setMenu(false);setBookmarks(true)}} aria-label="Saved routes">
          <Bookmark size={18} fill={saved.length?'currentColor':'none'}/><span>Saved routes</span>
        </button>
        <button className="hamburger" aria-label="Menu" aria-expanded={menu} onClick={()=>setMenu(!menu)}>{menu?<X/>:<Menu/>}</button>
      </div>
    </header>
    {children}
    <footer><div className="wrap">
      <div><Logo/><p>Compare international transfer costs from Malaysia and Singapore.</p></div>
      <div><strong>Compare</strong><Link href="/compare">Provider prices</Link><Link href="/rates">Currency converter</Link><Link href="/providers">Provider directory</Link></div>
      <div><strong>Learn</strong><Link href="/guides">Transfer guides</Link><Link href="/#how">How it works</Link><Link href="/#faq">FAQs</Link></div>
      <a href="#top" className="back">Back to top <ArrowUp size={18}/></a>
      <small>MoneyRoute is a comparison tool. Providers handle transfers. Prices shown in examples are illustrative.</small>
    </div></footer>
    {bookmarks && <Modal title="Saved routes" close={()=>setBookmarks(false)}>
      <div className="current"><PairName pair={activePair}/><SaveButton pair={activePair}/></div>
      {saved.length===0 && <p>Save a currency pair here to compare it again in this browser.</p>}
      {saved.map(p=><div key={p.from+p.to} className="saved-line">
        <Link href={p.from==='MYR'||p.from==='SGD'?'/compare':'/rates'} onClick={()=>{change(p);setBookmarks(false);window.scrollTo(0,0)}}><PairName pair={p}/><ArrowRight size={20}/></Link>
        <button className="round" aria-label={'Remove '+p.from+' to '+p.to} onClick={()=>toggle(p)}><X size={19}/></button>
      </div>)}
      {temporary && <p>Browser storage is unavailable. Routes will only be saved until you refresh.</p>}
    </Modal>}
  </Context.Provider>
}
