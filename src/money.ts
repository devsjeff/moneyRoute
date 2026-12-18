export const currencies = {
  MYR: ['Malaysia', 'Malaysian ringgit'],
  SGD: ['Singapore', 'Singapore dollar'],
  INR: ['India', 'Indian rupee'],
  PHP: ['Philippines', 'Philippine peso'],
  BDT: ['Bangladesh', 'Bangladeshi taka'],
  IDR: ['Indonesia', 'Indonesian rupiah'],
  PKR: ['Pakistan', 'Pakistani rupee'],
  NPR: ['Nepal', 'Nepalese rupee'],
  LKR: ['Sri Lanka', 'Sri Lankan rupee'],
} as const

export type Code = keyof typeof currencies
export type Pair = { from: Code; to: Code }
export type Rates = Record<Code, number>
export type Feed = {
  rates: Rates
  date: string
  source: 'Exchangerate.dev' | 'Frankfurter' | 'Example'
  delayed?: number
}
export const codes = Object.keys(currencies) as Code[]
export const popular: Pair[] = [
  { from: 'MYR', to: 'INR' }, { from: 'SGD', to: 'INR' },
  { from: 'SGD', to: 'MYR' }, { from: 'MYR', to: 'PHP' },
  { from: 'MYR', to: 'BDT' }, { from: 'SGD', to: 'PHP' },
]
export const sample: Feed = {
  source: 'Example', date: '',
  rates: { MYR: 4.18, SGD: 1.30, INR: 92, PHP: 64, BDT: 124, IDR: 18400, PKR: 276, NPR: 147, LKR: 333 },
}

export function validPair(value: unknown): value is Pair {
  if (!value || typeof value !== 'object' || !('from' in value && 'to' in value)) return false
  return codes.some(c => c === value.from) && codes.some(c => c === value.to) && value.from !== value.to
}
export function samePair(a: Pair, b: Pair) {
  return a.from === b.from && a.to === b.to
}
export function exchange(rates: Rates, pair: Pair) {
  return rates[pair.to] / rates[pair.from]
}
export function displayRate(rate: number) {
  return rate.toLocaleString('en-US', { minimumSignificantDigits: 5, maximumSignificantDigits: 6 })
}
export function money(amount: number) {
  return amount.toLocaleString('en-US', { maximumFractionDigits: 2, minimumFractionDigits: 2 })
}

export function validRates(rates: Rates) {
  return codes.every(code => Number.isFinite(rates?.[code]) && rates[code] > 0)
}

// One USD table lets visitors change pairs and amounts without making more requests.
export async function getFeed(): Promise<Feed> {
  const symbols = codes.join(',')
  async function read(url: string) {
    const res = await fetch(url, { signal: AbortSignal.timeout(5500), cache: 'no-store' })
    if (!res.ok) throw new Error('Rate feed unavailable')
    return res.json()
  }
  try {
    const data = await read('https://api.exchangerate.dev/v1/latest/USD?symbols=' + symbols)
    const date = codes.map(c => data.effective_at?.[c] ?? data.data_updated_at).sort()[0]
    if (data.base !== 'USD' || !validRates(data.rates) || !Number.isFinite(Date.parse(date))) {
      throw new Error('Incomplete exchange rates')
    }
    return { source: 'Exchangerate.dev', rates: data.rates, date, delayed: data.delayed_minutes ?? 15 }
  } catch {
    const daily = await read('https://api.frankfurter.dev/v2/rates?base=USD&quotes=' + symbols)
    const rates = Object.fromEntries(daily.map((row: {quote: Code; rate: number}) => [row.quote, row.rate])) as Rates
    const date = daily.map((row: {date: string}) => row.date).sort()[0]
    if (!validRates(rates) || !Number.isFinite(Date.parse(date))) throw new Error('Incomplete daily rates')
    return { source: 'Frankfurter', rates, date }
  }
}
