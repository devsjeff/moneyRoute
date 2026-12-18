import type { Metadata } from 'next'
import '@fontsource-variable/bricolage-grotesque/standard.css'
import '@fontsource-variable/dm-sans'
import './styles.css'
import { Site } from './site'

export const metadata: Metadata = {
  title: {default:'MoneyRoute — Compare money transfer rates in one place',template:'%s | MoneyRoute'},
  description: 'Explore exchange rates, transfer fees and payouts across providers in Malaysia and Singapore.',
  icons: { icon: '/mark.svg' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body id="top"><Site>{children}</Site></body></html>
}
