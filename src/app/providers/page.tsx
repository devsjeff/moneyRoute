import { providers } from '../../providers'
import Link from 'next/link'
import { ArrowRight, ArrowUpRight } from 'lucide-react'

export const metadata = { title: 'Money transfer providers' }

const tips = [
  'Check how your payment method changes the fee and the estimated arrival time.',
  'Check whether a promotional exchange rate has an amount limit or only applies to a first transfer.',
  'Compare the delivery options and check the payout before any limited-time discount ends.',
  'Check whether the recipient needs a bank account or can collect cash at a local agent.',
  'Check the available payout methods and whether the same price applies online and in person.',
]
export default function Providers(){
  return <main className="wrap inner">
    <h1>Transfer providers</h1>
    <p className="lead">Use the same budget on each provider’s website. Check route availability and copy the fee and rate into your comparison.</p>
    <Link className="black inline" href="/compare">Compare quotes <ArrowRight/></Link>
    <div className="directory">
      {providers.map((p,i)=><article key={p.logo} id={p.logo}>
        <a href={p.url} target="_blank" rel="noreferrer"><img src={'/brands/'+p.logo+'.svg'} alt={p.name}/></a>
        <p>{tips[i]}</p>
        <div>
          {p.my && <a href={p.my} target="_blank" rel="noreferrer">From Malaysia <ArrowUpRight size={18}/></a>}
          {p.sg && <a href={p.sg} target="_blank" rel="noreferrer">From Singapore <ArrowUpRight size={18}/></a>}
        </div>
      </article>)}
    </div>
    <p className="fine">Regional links open a provider’s India transfer page or local homepage. These are direct links without affiliate tracking.</p>
  </main>
}
