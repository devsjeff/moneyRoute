import { ArrowRight, Calculator, ChartSpline, ListChecks } from 'lucide-react'
import Link from 'next/link'
import { articles } from './articles'

export const metadata = { title:'Money transfer guides' }
const icons=[Calculator,ChartSpline,ListChecks]
export default function Guides() {
  return <main className="wrap inner">
    <h1>Transfer guides</h1>
    <p className="lead">A few practical checks for comparing fees, rates and final payouts.</p>
    <div className="steps guides">{articles.map((guide,i)=>{
      const Icon=icons[i]
      return <Link key={guide.slug} href={'/guides/'+guide.slug}><Icon size={57} strokeWidth={1.5}/><h3>{guide.title}</h3>
        <p>{guide.intro}</p><strong>Read guide <ArrowRight/></strong>
      </Link>
    })}</div>
  </main>
}
