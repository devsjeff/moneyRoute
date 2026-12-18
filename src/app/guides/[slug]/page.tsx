import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { articles } from '../articles'

type Props={params:Promise<{slug:string}>}
export function generateStaticParams(){return articles.map(({slug})=>({slug}))}
async function findGuide({params}:Props){
  const {slug}=await params
  return articles.find(g=>g.slug===slug)??notFound()
}
export async function generateMetadata(props:Props){
  const guide=await findGuide(props)
  return {title:guide.title,description:guide.intro}
}
export default async function Article(props:Props) {
  const guide=await findGuide(props)
  return <main className="wrap inner article">
    <Link href="/guides"><ArrowLeft size={20}/> All guides</Link>
    <h1>{guide.title}</h1><p className="lead">{guide.intro}</p>
    {guide.parts.map(([title,text])=><section key={title}><h2>{title}</h2><p>{text}</p></section>)}
    <Link className="black inline" href={guide.link}>{guide.action}<ArrowRight/></Link>
  </main>
}
