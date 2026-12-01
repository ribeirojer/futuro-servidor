import type { Metadata } from 'next'
import { NotFoundContent } from '@/components/not-found-content'

export const metadata: Metadata = {
  title: 'Página não encontrada',
  robots: { index: false, follow: false },
}

export default function PublicNotFound() {
  return <NotFoundContent />
}
