import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'ARZLIX STORE — Top Up',
  description: 'Top up game & produk digital cepat, aman, terpercaya.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  )
}
