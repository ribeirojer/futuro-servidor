import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { AdminShell } from '@/components/admin/admin-shell'
import { requireAdmin } from '@/lib/auth/admin'

export const metadata: Metadata = {
  title: 'Admin',
  robots: { index: false, follow: false },
}

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const { profile, user, supabase } = await requireAdmin()
  const name = profile?.full_name?.trim() || user.email?.split('@')[0] || 'Admin'
  const email = profile?.email || user.email || ''
  const { count: pendingReviews } = await supabase
    .from('product_reviews')
    .select('*', { count: 'exact', head: true })
    .eq('status', 'pending')

  return (
    <AdminShell user={{ name, email }} pendingReviews={pendingReviews ?? 0}>
      {children}
    </AdminShell>
  )
}
