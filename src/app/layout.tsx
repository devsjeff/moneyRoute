import type { Metadata } from 'next'
import '@fontsource-variable/bricolage-grotesque/standard.css'
import '@fontsource-variable/dm-sans'
import './styles.css'

export const metadata: Metadata = {
  title: 'MoneyRoute — Compare international money transfers',
  description: 'Convert currencies and explore money transfer providers for routes from Malaysia and Singapore.',
  icons: { icon: '/mark.svg' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>
}
