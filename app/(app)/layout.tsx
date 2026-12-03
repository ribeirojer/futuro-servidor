import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { requireUser } from '@/lib/auth/session'

export const metadata: Metadata = {
  robots: { index: false, follow: false },
}

export default async function StudentLayout({ children }: { children: ReactNode }) {
  await requireUser('/app')
  return <>{children}</>
}
