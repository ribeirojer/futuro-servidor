import type { ReactNode } from 'react'

// A área autenticada será protegida na Etapa 1, com Supabase Auth e middleware.
export default function StudentLayout({ children }: { children: ReactNode }) {
  return <>{children}</>
}
