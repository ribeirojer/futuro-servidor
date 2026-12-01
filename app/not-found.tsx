import type { Metadata } from 'next'
import { NotFoundContent } from '@/components/not-found-content'
import { PublicFooter } from '@/components/public-footer'
import { PublicHeader } from '@/components/public-header'

export const metadata: Metadata = {
  title: 'Página não encontrada',
  robots: { index: false, follow: false },
}

export default function NotFound() {
  return (
    <>
      <PublicHeader isAuthenticated={false} />
      <NotFoundContent />
      <PublicFooter isAuthenticated={false} />
    </>
  )
}
