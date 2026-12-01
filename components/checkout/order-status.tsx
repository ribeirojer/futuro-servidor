'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Clock3,
  Copy,
  Loader2,
  QrCode,
  ShieldCheck,
} from 'lucide-react'
import { brand } from '@/lib/brand'
import { formatBRL } from '@/lib/format'
import type { OrderView } from '@/lib/payments/order-view'
import styles from './order.module.css'

function countdownLabel(expiresAt: string | null, now: number) {
  if (!expiresAt || !now) return null

  const remaining = Math.max(0, new Date(expiresAt).getTime() - now)
  const minutes = Math.floor(remaining / 60_000)
  const seconds = Math.floor((remaining % 60_000) / 1000)

  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

export function OrderStatus({
  initialOrder,
  backHref = '/catalogo',
  backLabel = 'Voltar ao catálogo',
}: {
  initialOrder: OrderView
  backHref?: string
  backLabel?: string
}) {
  const [order, setOrder] = useState(initialOrder)
  const [now, setNow] = useState(0)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    const tick = () => setNow(Date.now())
    const timeout = window.setTimeout(tick, 0)
    const timer = window.setInterval(tick, 1000)

    return () => {
      window.clearTimeout(timeout)
      window.clearInterval(timer)
    }
  }, [])

  useEffect(() => {
    if (order.status !== 'pending') return

    const interval = window.setInterval(async () => {
      try {
        const response = await fetch(`/api/orders/${order.id}`, { cache: 'no-store' })
        if (!response.ok) return
        const data = (await response.json()) as OrderView
        setOrder(data)
      } catch {
        // Mantém o polling no próximo ciclo.
      }
    }, 5000)

    return () => window.clearInterval(interval)
  }, [order.id, order.status])

  const productTitle = order.items[0]?.title ?? 'Preparatório'
  const total = formatBRL(order.total_cents)
  const qrSrc = order.pix_qr_code
    ? order.pix_qr_code.startsWith('data:')
      ? order.pix_qr_code
      : `data:image/png;base64,${order.pix_qr_code}`
    : null
  const remaining = countdownLabel(order.expires_at, now)
  const isPix = Boolean(order.pix_copy_paste) || order.payments.some(p => p.method === 'pix')
  const isExpired = order.status === 'expired'

  async function copyPix() {
    if (!order.pix_copy_paste) return
    try {
      await navigator.clipboard.writeText(order.pix_copy_paste)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  const header = (
    <header className={styles.header}>
      <Link href="/" className={styles.logo} aria-label="Futuro Servidor — início">
        <Image src="/brand/logo-compact.svg" alt="Futuro Servidor" width={190} height={31} priority />
      </Link>
      <Link href={backHref} className={styles.back}>
        <ArrowLeft size={14} aria-hidden="true" /> {backLabel}
      </Link>
    </header>
  )

  if (order.status === 'paid') {
    return (
      <div className={`${styles.page} light-mode`}>
        {header}
        <main className={styles.main}>
          <section className={styles.card}>
            <div className={styles.successMark}>
              <CheckCircle2 size={33} />
            </div>
            <span className={styles.eyebrow}>PAGAMENTO CONFIRMADO</span>
            <h1 className={styles.title}>Sua cadeira está liberada.</h1>
            <p className={styles.text}>
              O acesso ao preparatório <strong>{productTitle}</strong> já está ativo na sua
              conta.
            </p>

            <div className={styles.summary}>
              <div className={styles.summaryRow}>
                <span>Preparatório</span>
                <strong>{productTitle}</strong>
              </div>
              <div className={styles.summaryRow}>
                <span>Total pago</span>
                <strong>{total}</strong>
              </div>
              <div className={styles.summaryRow}>
                <span>Pedido</span>
                <strong>{order.id.slice(0, 8)}</strong>
              </div>
            </div>

            <div className={styles.actions}>
              <Link href="/app" className={styles.primary}>
                Entrar na sala de estudos
              </Link>
              <Link href="/app/pedidos" className={styles.secondary}>
                Ver meus pedidos
              </Link>
            </div>

            <p className={styles.note}>
              <ShieldCheck size={12} aria-hidden="true" /> Seu acesso já está disponível na
              sala de estudos.
            </p>
          </section>
        </main>
      </div>
    )
  }

  if (isExpired || order.status === 'failed' || order.status === 'cancelled') {
    return (
      <div className={`${styles.page} light-mode`}>
        {header}
        <main className={styles.main}>
          <section className={styles.card}>
            <div className={styles.errorMark}>
              <AlertCircle size={30} />
            </div>
            <span className={styles.eyebrow}>PAGAMENTO NÃO CONCLUÍDO</span>
            <h1 className={styles.title}>
              {isExpired ? 'O Pix expirou.' : 'Não foi possível concluir o pagamento.'}
            </h1>
            <p className={styles.text}>
              Nenhum valor foi liberado. Você pode gerar um novo pedido ou falar com a gente
              se precisar de ajuda.
            </p>

            <div className={styles.actions}>
              <Link href="/catalogo" className={styles.primary}>
                Tentar novamente
              </Link>
              <a href={`mailto:${brand.supportEmail}`} className={styles.secondary}>
                Falar com o suporte
              </a>
            </div>
          </section>
        </main>
      </div>
    )
  }

  return (
    <div className={`${styles.page} light-mode`}>
      {header}
      <main className={styles.main}>
        <section className={styles.card}>
          <span className={styles.eyebrow}>PEDIDO {order.id.slice(0, 8)}</span>
          <h1 className={styles.title}>Finalize seu pagamento.</h1>
          <p className={styles.text}>
            Estamos aguardando a confirmação do Mercado Pago para liberar o preparatório{' '}
            <strong>{productTitle}</strong>.
          </p>

          {isPix && (
            <>
              <span className={styles.pixLabel}>
                <QrCode size={14} /> Pix gerado para você
              </span>

              {qrSrc ? (
                <div className={styles.qrFrame}>
                  <Image
                    src={qrSrc}
                    alt="QR Code Pix"
                    width={188}
                    height={188}
                    className={styles.qr}
                    unoptimized
                  />
                </div>
              ) : (
                <p className={styles.note}>
                  Use o código copia-e-cola abaixo no app do seu banco.
                </p>
              )}

              {remaining && (
                <div className={styles.countdown}>
                  <Clock3 size={14} /> Expira em <strong>{remaining}</strong>
                </div>
              )}

              {order.pix_copy_paste && (
                <div className={styles.codeBox}>
                  <span className={styles.codeLabel}>PIX COPIA E COLA</span>
                  <code className={styles.code}>{order.pix_copy_paste}</code>
                  <button type="button" className={styles.copyButton} onClick={copyPix}>
                    {copied ? <Check size={14} /> : <Copy size={14} />}
                    {copied ? 'Código copiado' : 'Copiar código Pix'}
                  </button>
                </div>
              )}

              <p className={styles.note}>
                Abra o app do seu banco, escaneie o QR Code ou cole o código. A confirmação
                pode levar alguns segundos.
              </p>
            </>
          )}

          {!isPix && (
            <>
              <div className={styles.pending}>
                <Loader2 className={styles.spinner} size={15} /> Pagamento em análise pelo
                Mercado Pago...
              </div>
              <p className={styles.note}>
                Se o seu banco pedir autenticação, conclua a etapa na janela do Mercado Pago.
                Esta página atualiza automaticamente.
              </p>
            </>
          )}

          <div className={styles.summary}>
            <div className={styles.summaryRow}>
              <span>Preparatório</span>
              <strong>{productTitle}</strong>
            </div>
            <div className={styles.summaryRow}>
              <span>Total</span>
              <strong>{total}</strong>
            </div>
            <div className={styles.summaryRow}>
              <span>Status</span>
              <strong>Aguardando pagamento</strong>
            </div>
          </div>

          <p className={styles.pending}>
            <span className={styles.pendingDot} /> Esta página atualiza sozinha a cada 5
            segundos.
          </p>

          <p className={styles.note}>
            <ShieldCheck size={12} aria-hidden="true" /> ambiente seguro · Mercado Pago
          </p>
        </section>
      </main>
    </div>
  )
}
