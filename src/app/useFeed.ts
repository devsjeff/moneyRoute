import { useEffect, useState } from 'react'
import { getFeed, sample, validRates, type Feed } from '../money'

const key = 'moneyroute-rates-v1'
const interval = 5 * 60 * 1000
export function useFeed() {
  const [feed, setFeed] = useState<Feed>(sample)
  const [state, setState] = useState<'loading' | 'ready' | 'offline'>('loading')
  useEffect(() => {
    let active = true
    let busy = false
    async function update() {
      if (busy) return
      busy = true
      try {
        const fresh = await getFeed()
        if (!active) return
        setFeed(fresh)
        setState('ready')
        try { localStorage.setItem(key, JSON.stringify(fresh)) } catch { /* Storage disabled */ }
      } catch {
        if (active) setState('offline')
      } finally {
        busy = false
      }
    }
    try {
      const previous = JSON.parse(localStorage.getItem(key) || 'null')
      if (previous && validRates(previous.rates) && ['Frankfurter','Exchangerate.dev'].includes(previous.source)
        && Date.now() - Date.parse(previous.date) < 1000*60*60*24*5) setFeed(previous)
    } catch { /* Fresh rates can still be requested */ }
    update()
    const timer = setInterval(update, interval)
    window.addEventListener('online', update)
    return () => {
      active = false
      clearInterval(timer)
      window.removeEventListener('online', update)
    }
  }, [])
  return { feed, state }
}
