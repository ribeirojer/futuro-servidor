import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { CheckCircle2 } from 'lucide-react'
import { CheckoutClient } from '@/components/checkout/checkout-client'
import styles from '@/components/checkout/checkout.module.css'
import { getCatalogExams } from '@/lib/catalog'
import { isEntitlementActive } from '@/lib/payments/entitlement'
import { createClient } from '@/lib/supabase/server'

export const metadata: Metadata = {
  title: 'Finalizar matrícula',
  description: 'Finalize sua matrícula no Futuro Servidor com Pix ou cartão.',
  robots: { index: false, follow: false },
}

export default async function CheckoutPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect(`/entrar?next=${encodeURIComponent(`/checkout/${slug}`)}`)
  }

  const exams = await getCatalogExams({ fallback: false })
  const product = exams.find(exam => exam.slug === slug)

  if (!product) {
    notFound()
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, email, cpf')
    .eq('id', user.id)
    .maybeSingle()

  const { data: entitlement } = await supabase
    .from('entitlements')
    .select('expires_at, revoked_at')
    .eq('user_id', user.id)
    .eq('product_id', product.id)
    .maybeSingle()

  const hasAccess = isEntitlementActive(entitlement)

  const name = profile?.full_name?.trim() || user.email?.split('@')[0] || 'Aluno'
  const email = profile?.email || user.email || ''
  const paymentsEnabled = Boolean(
    process.env.MERCADO_PAGO_ACCESS_TOKEN && process.env.MERCADO_PAGO_WEBHOOK_SECRET
  )
  const cardEnabled = Boolean(
    paymentsEnabled && process.env.NEXT_PUBLIC_MERCADO_PAGO_PUBLIC_KEY
  )

  if (hasAccess) {
    return (
      <div className={`${styles.page} light-mode`}>
        <header className={styles.header}>
          <Link href="/" className={styles.logo} aria-label="Futuro Servidor — início">
            <Image src="/brand/logo-compact.svg" alt="Futuro Servidor" width={190} height={31} priority />
          </Link>
          <Link href="/catalogo" className={styles.back}>
            Voltar ao catálogo
          </Link>
        </header>

        <main className={styles.already}>
          <div className={styles.alreadyIcon}>
            <CheckCircle2 size={26} />
          </div>
          <span className={styles.summaryEyebrow}>ACESSO ATIVO</span>
          <h1 className={styles.alreadyTitle}>Você já tem acesso.</h1>
          <p className={styles.alreadyText}>
            O preparatório <strong>{product.title}</strong> já está na sua sala de estudos.
          </p>
          <Link href="/app" className={styles.primaryLink}>
            Ir para a sala de estudos
          </Link>
          <Link href="/catalogo" className={styles.secondaryLink}>
            Ver outros preparatórios
          </Link>
        </main>
      </div>
    )
  }

  return (
    <CheckoutClient
      product={product}
      student={{ name, email, cpf: profile?.cpf ?? '' }}
      paymentsEnabled={paymentsEnabled}
      cardEnabled={cardEnabled}
    />
  )
}
