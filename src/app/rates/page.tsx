import { Routes, SearchBar } from '../search'
import { History } from './history'

export const metadata = { title: 'Exchange rates and currency converter' }
export default function Rates(){
  return <main className="wrap inner">
    <h1>Exchange rates</h1>
    <p className="lead">Convert nine currencies and track daily rates before provider fees.</p>
    <SearchBar all/>
    <History/>
    <Routes rates/>
  </main>
}
