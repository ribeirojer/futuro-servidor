import type { ReactNode } from 'react'
import { requireUser } from '@/lib/auth/session'

export default async function StudentLayout({ children }: { children: ReactNode }) {
  await requireUser('/app')
  return <>{children}</>
}
