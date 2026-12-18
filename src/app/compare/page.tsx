import { SearchBar, Routes } from '../search'
import { Results } from './results'

export const metadata = { title: 'Compare transfer providers' }
export default function Compare(){
  return <main className="wrap inner">
    <h1>Compare providers</h1>
    <p className="lead">Use the same total budget to compare how much arrives after fees.</p>
    <SearchBar/>
    <Results/>
    <Routes/>
  </main>
}
