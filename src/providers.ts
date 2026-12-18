import type { Pair } from './money'

// Replace the untracked destination URLs with approved campaign links.
// The fee and margin values below are examples only. They do not represent provider pricing.
export const providers = [
  { name: 'Wise', logo: 'wise', fee: 0.005, margin: 0.001, url: 'https://wise.com/', my: 'https://wise.com/my/send-money/send-money-to-india', sg: 'https://wise.com/sg/send-money/send-money-to-india' },
  { name: 'Instarem', logo: 'instarem-color', fee: 0.002, margin: 0.005, url: 'https://www.instarem.com/', my: 'https://www.instarem.com/en-my/send-money-to-india/', sg: 'https://www.instarem.com/en-sg/send-money-to-india/' },
  { name: 'Remitly', logo: 'remitly-color', fee: 0, margin: 0.009, url: 'https://www.remitly.com/', my: '', sg: 'https://www.remitly.com/sg/en/india' },
  { name: 'Western Union', logo: 'western-union-color', fee: 0.0035, margin: 0.008, url: 'https://www.westernunion.com/', my: 'https://www.westernunion.com/my/en/send-money-to-india.html', sg: 'https://www.westernunion.com/sg/en/send-money-to-india.html' },
  { name: 'Ria', logo: 'ria-color', fee: 0.004, margin: 0.006, url: 'https://www.riamoneytransfer.com/', my: 'https://www.riamoneytransfer.com/en-my/', sg: 'https://www.riamoneytransfer.com/en-sg/' },
]
export function demoQuotes(pair: Pair, send: number, rate: number) {
  const region = pair.from === 'MYR' ? 'my' : 'sg'
  return providers.filter(p => p[region]).map(provider => {
    const fee = Math.round(provider.fee * send * 100) / 100
    return {
      ...provider, fee, payout: (send - fee) * rate * (1 - provider.margin),
      url: pair.to === 'INR' ? provider[region] : provider.url,
    }
  })
}
