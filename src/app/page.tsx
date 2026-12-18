import Link from 'next/link'
import { ArrowRight, Plus } from 'lucide-react'
import { providers } from '../providers'
import { Headline, Divider } from './art'
import { Routes, SearchBar } from './search'

const questions = [
  ['Can I transfer money on MoneyRoute?', 'MoneyRoute lets you compare costs. Open a provider’s website to check its final price, verify your identity and complete the transfer. MoneyRoute never takes payment or handles your money.'],
  ['Are these live provider quotes?', 'The currency converter uses published market reference rates. Fees and payouts in the comparison table are examples until direct provider feeds are connected. You can enter quotes you get from providers to compare them yourself.'],
  ['How often do exchange rates update?', 'We check Exchangerate.dev every five minutes. Its free feed has a 15-minute delay. Market closures can make rates older. We use Frankfurter’s daily rate as a backup and label any cached or example values.'],
  ['Why can a zero-fee transfer cost more?', 'A provider can charge no transfer fee and still use a less favorable exchange rate. Compare the final amount the recipient gets for the same total cost.'],
  ['Is MoneyRoute free to use?', 'Yes. Our current links go straight to the provider. In the future, we may earn a commission when you use a partner link.'],
  ['Do I need an account to save a route?', 'No. Saved currency pairs stay in this browser. Open Saved routes to use or remove them. Clearing site data also removes your bookmarks.'],
]
const steps = [
  ['Check the rate','Choose two currencies and see how the reference rate has changed.','Explore exchange rates','/rates'],
  ['Compare costs','See how fees and exchange rates affect the amount that arrives.','Compare providers','/compare'],
  ['Verify the offer','Check the final price and delivery time directly with a provider.','Find a provider','/providers'],
]

export default function Home(){
  return <main className="wrap" id="compare">
    <Headline/>
    <SearchBar/>
    <section className="brands" aria-label="Transfer providers">
      <span>Compare providers like</span>
      {providers.map(p=><Link key={p.logo} href={'/providers#'+p.logo} aria-label={'About '+p.name}>
        <img src={'/brands/'+p.logo+'.svg'} alt={p.name}/>
      </Link>)}
    </section>
    <Routes/>
    <section id="how" className="block">
      <Divider/><h2>How it works</h2>
      <div className="steps">
        {steps.map(([title,copy,cta,href],i)=><Link href={href} key={title}>
          <span>0{i+1}</span><h3>{title}</h3><p>{copy}</p><strong>{cta}<ArrowRight/></strong>
        </Link>)}
      </div>
    </section>
    <section id="faq" className="block">
      <Divider/><h2>Frequently asked questions</h2>
      {questions.map(([q,a])=><details key={q}><summary>{q}<Plus/></summary><p>{a}</p></details>)}
    </section>
  </main>
}
