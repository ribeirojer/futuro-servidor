'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  ArrowLeft,
  Check,
  CreditCard,
  Loader2,
  LockKeyhole,
  QrCode,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react'
import type { CatalogExam } from '@/lib/catalog-types'
import { formatBRL } from '@/lib/format'
import type { PaymentMethod, PaymentQuote } from '@/lib/payments/types'
import styles from './checkout.module.css'

type MercadoPagoInstance = {
  getPaymentMethods: (input: { bin: string }) => Promise<{
    results?: Array<{ id: string }>
  }>
  createCardToken: (input: {
    cardNumber: string
    cardholderName: string
    cardExpirationMonth: string
    cardExpirationYear: string
    securityCode: string
    identificationType: string
    identificationNumber: string
  }) => Promise<{ id?: string; error?: { message?: string } }>
}

type MercadoPagoWindow = Window & {
  MercadoPago?: new (
    publicKey: string,
    options?: { locale?: string }
  ) => MercadoPagoInstance
}

function formatCpf(value: string) {
  const digits = value.replace(/\D/g, '').slice(0, 11)
  return digits
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d{1,2})$/, '$1-$2')
}

function formatCardNumber(value: string) {
  const digits = value.replace(/\D/g, '').slice(0, 16)
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ')
}

function formatExpiry(value: string) {
  const digits = value.replace(/\D/g, '').slice(0, 4)
  if (digits.length <= 2) return digits
  return `${digits.slice(0, 2)}/${digits.slice(2)}`
}

export function CheckoutClient({
  product,
  student,
  paymentsEnabled,
  cardEnabled,
}: {
  product: CatalogExam
  student: { name: string; email: string; cpf: string }
  paymentsEnabled: boolean
  cardEnabled: boolean
}) {
  const router = useRouter()
  const publicKey = process.env.NEXT_PUBLIC_MERCADO_PAGO_PUBLIC_KEY

  const [method, setMethod] = useState<PaymentMethod>('pix')
  const [cpf, setCpf] = useState(student.cpf ? formatCpf(student.cpf) : '')
  const [couponInput, setCouponInput] = useState('')
  const [quote, setQuote] = useState<PaymentQuote | null>(null)
  const [couponLoading, setCouponLoading] = useState(false)
  const [couponMessage, setCouponMessage] = useState<{
    type: 'success' | 'error'
    text: string
  } | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [mpReady, setMpReady] = useState(false)
  const [cardNumber, setCardNumber] = useState('')
  const [cardName, setCardName] = useState(student.name)
  const [cardExpiry, setCardExpiry] = useState('')
  const [cardCvv, setCardCvv] = useState('')
  const [installments, setInstallments] = useState(1)

  const baseCents = method === 'pix' ? product.priceCents : product.compareAtCents
  const discount = quote?.discount ?? 0
  const total = quote?.total ?? baseCents
  const pixDiscount = product.compareAtCents - product.priceCents

  useEffect(() => {
    if (!cardEnabled) return

    const script = document.createElement('script')
    script.src = 'https://sdk.mercadopago.com/js/v2'
    script.async = true
    script.dataset.mpSdk = 'true'
    script.onload = () => setMpReady(true)
    script.onerror = () => setError('Não foi possível carregar o Mercado Pago.')
    document.body.appendChild(script)

    return () => {
      script.remove()
    }
  }, [cardEnabled])

  function changeMethod(next: PaymentMethod) {
    setMethod(next)
    setQuote(null)
    setCouponMessage(null)
    setError('')
  }

  async function applyCoupon() {
    const code = couponInput.trim()
    setCouponMessage(null)

    if (!code) {
      setQuote(null)
      return
    }

    setCouponLoading(true)
    try {
      const response = await fetch('/api/checkout/quote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productSlug: product.slug,
          method,
          couponCode: code,
        }),
      })
      const data = await response.json()

      if (!response.ok) {
        setQuote(null)
        setCouponMessage({
          type: 'error',
          text: data.error ?? 'Não foi possível aplicar este cupom.',
        })
        return
      }

      setQuote(data)
      setCouponMessage({
        type: 'success',
        text: `Cupom ${data.coupon?.code ?? code} aplicado.`,
      })
    } catch {
      setQuote(null)
      setCouponMessage({ type: 'error', text: 'Não foi possível aplicar o cupom.' })
    } finally {
      setCouponLoading(false)
    }
  }

  async function payPix() {
    setError('')

    if (!paymentsEnabled) {
      setError('Pagamentos ainda não configurados.')
      return
    }

    if (cpf.replace(/\D/g, '').length !== 11) {
      setError('Informe um CPF válido para gerar o Pix.')
      return
    }

    setLoading(true)
    try {
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productSlug: product.slug,
          method: 'pix',
          cpf: cpf.replace(/\D/g, ''),
          couponCode: quote?.coupon?.code ?? null,
        }),
      })
      const data = await response.json()

      if (!response.ok) {
        setError(data.error ?? 'Não foi possível gerar o Pix.')
        return
      }

      router.push(`/pedido/${data.orderId}`)
    } catch {
      setError('Não foi possível gerar o Pix. Tente novamente.')
    } finally {
      setLoading(false)
    }
  }

  async function payCard() {
    setError('')

    if (!paymentsEnabled || !cardEnabled) {
      setError('Pagamento com cartão ainda não configurado.')
      return
    }

    if (!mpReady || !publicKey) {
      setError('O formulário de cartão ainda está carregando. Tente novamente.')
      return
    }

    const cpfDigits = cpf.replace(/\D/g, '')
    const cardDigits = cardNumber.replace(/\D/g, '')
    const [monthRaw, yearRaw] = cardExpiry.split('/')

    if (cpfDigits.length !== 11) {
      setError('Informe um CPF válido para pagar com cartão.')
      return
    }
    if (cardDigits.length < 13 || !cardName.trim() || !monthRaw || !yearRaw || cardCvv.length < 3) {
      setError('Preencha os dados do cartão corretamente.')
      return
    }

    setLoading(true)
    try {
      const win = window as MercadoPagoWindow
      if (!win.MercadoPago) throw new Error('Mercado Pago indisponível.')

      const mp = new win.MercadoPago(publicKey, { locale: 'pt-BR' })
      const methods = await mp.getPaymentMethods({ bin: cardDigits.slice(0, 6) })
      const paymentMethodId = methods.results?.[0]?.id

      if (!paymentMethodId) {
        setError('Bandeira do cartão não reconhecida.')
        return
      }

      const month = monthRaw.padStart(2, '0')
      const year = yearRaw.length === 2 ? `20${yearRaw}` : yearRaw

      const token = await mp.createCardToken({
        cardNumber: cardDigits,
        cardholderName: cardName.trim(),
        cardExpirationMonth: month,
        cardExpirationYear: year,
        securityCode: cardCvv,
        identificationType: 'CPF',
        identificationNumber: cpfDigits,
      })

      if (!token.id) {
        setError(token.error?.message ?? 'Não foi possível validar o cartão.')
        return
      }

      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productSlug: product.slug,
          method: 'card',
          cpf: cpfDigits,
          couponCode: quote?.coupon?.code ?? null,
          cardToken: token.id,
          paymentMethodId,
          installments,
        }),
      })
      const data = await response.json()

      if (!response.ok) {
        setError(data.error ?? 'Não foi possível processar o cartão.')
        return
      }

      if (data.redirectUrl) {
        window.location.assign(data.redirectUrl)
        return
      }

      router.push(`/pedido/${data.orderId}`)
    } catch {
      setError('Não foi possível processar o cartão. Tente novamente.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={`${styles.page} light-mode`}>
      <header className={styles.header}>
        <Link href="/" className={styles.logo} aria-label="Futuro Servidor — início">
          <Image src="/brand/logo-compact.svg" alt="Futuro Servidor" width={190} height={31} priority />
        </Link>
        <Link href="/catalogo" className={styles.back}>
          <ArrowLeft size={14} aria-hidden="true" /> Voltar ao catálogo
        </Link>
      </header>

      <main className={styles.layout}>
        <div className={styles.formColumn}>
          <section className={styles.panel}>
            <div className={styles.step}>
              <span className={styles.stepNumber}>01</span>
              <div>
                <h2 className={styles.stepTitle}>Seus dados</h2>
                <p className={styles.stepText}>
                  Usamos seu nome e e-mail da conta. O CPF é exigido pelo Mercado Pago.
                </p>
              </div>
            </div>

            <div className={styles.studentGrid}>
              <div className={styles.readonlyRow}>
                <span className={styles.readonlyLabel}>Nome</span>
                <div className={styles.readonlyValue}>{student.name}</div>
              </div>
              <div className={styles.readonlyRow}>
                <span className={styles.readonlyLabel}>E-mail</span>
                <div className={styles.readonlyValue}>{student.email}</div>
              </div>
              <label className={`${styles.field} ${styles.cardWide}`}>
                CPF
                <input
                  className={styles.input}
                  inputMode="numeric"
                  autoComplete="off"
                  placeholder="000.000.000-00"
                  value={cpf}
                  onChange={event => setCpf(formatCpf(event.target.value))}
                  maxLength={14}
                />
              </label>
            </div>
          </section>

          <section className={styles.panel}>
            <div className={styles.step}>
              <span className={styles.stepNumber}>02</span>
              <div>
                <h2 className={styles.stepTitle}>Pagamento</h2>
                <p className={styles.stepText}>
                  Pix com liberação imediata ou cartão em até {product.installments}x.
                </p>
              </div>
            </div>

            {!paymentsEnabled && (
              <p className={styles.notice}>
                Pagamentos em configuração. As credenciais do Mercado Pago ainda não foram
                adicionadas; o checkout será liberado assim que estiverem ativas.
              </p>
            )}

            <div className={styles.paymentTabs} role="tablist" aria-label="Forma de pagamento">
              <button
                type="button"
                role="tab"
                aria-selected={method === 'pix'}
                className={`${styles.paymentTab} ${method === 'pix' ? styles.paymentTabActive : ''}`}
                onClick={() => changeMethod('pix')}
              >
                <span className={styles.paymentIcon}>
                  <QrCode size={18} />
                </span>
                <span>
                  <strong>Pix</strong>
                  <small>Liberação imediata</small>
                </span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={method === 'card'}
                className={`${styles.paymentTab} ${method === 'card' ? styles.paymentTabActive : ''}`}
                onClick={() => changeMethod('card')}
              >
                <span className={styles.paymentIcon}>
                  <CreditCard size={18} />
                </span>
                <span>
                  <strong>Cartão de crédito</strong>
                  <small>Em até {product.installments}x</small>
                </span>
              </button>
            </div>

            {method === 'pix' ? (
              <div className={styles.pixPanel}>
                <p className={styles.pixNote}>
                  <Zap size={13} aria-hidden="true" /> O QR Code e o código copia-e-cola serão
                  gerados na próxima tela. O Pix expira em 30 minutos.
                </p>
                <button
                  type="button"
                  className={styles.submit}
                  onClick={payPix}
                  disabled={loading || !paymentsEnabled}
                >
                  {loading ? (
                    <>
                      <Loader2 className={styles.spinner} size={16} /> Gerando Pix...
                    </>
                  ) : (
                    <>
                      Gerar Pix de {formatBRL(total)} <ArrowLeft size={16} style={{ transform: 'rotate(180deg)' }} />
                    </>
                  )}
                </button>
              </div>
            ) : (
              <div className={styles.cardPanel}>
                {!cardEnabled ? (
                  <p className={styles.notice}>
                    O pagamento com cartão será habilitado junto com o Mercado Pago. Use Pix
                    enquanto isso.
                  </p>
                ) : (
                  <>
                    <div className={styles.cardGrid}>
                      <label className={`${styles.field} ${styles.cardWide}`}>
                        Número do cartão
                        <input
                          className={styles.input}
                          inputMode="numeric"
                          autoComplete="cc-number"
                          placeholder="0000 0000 0000 0000"
                          value={cardNumber}
                          onChange={event => setCardNumber(formatCardNumber(event.target.value))}
                          maxLength={19}
                        />
                      </label>
                      <label className={`${styles.field} ${styles.cardWide}`}>
                        Nome impresso
                        <input
                          className={styles.input}
                          autoComplete="cc-name"
                          placeholder="Como aparece no cartão"
                          value={cardName}
                          onChange={event => setCardName(event.target.value)}
                        />
                      </label>
                      <label className={styles.field}>
                        Validade
                        <input
                          className={styles.input}
                          inputMode="numeric"
                          autoComplete="cc-exp"
                          placeholder="MM/AA"
                          value={cardExpiry}
                          onChange={event => setCardExpiry(formatExpiry(event.target.value))}
                          maxLength={5}
                        />
                      </label>
                      <label className={styles.field}>
                        CVV
                        <input
                          className={styles.input}
                          inputMode="numeric"
                          autoComplete="cc-csc"
                          placeholder="000"
                          value={cardCvv}
                          onChange={event => setCardCvv(event.target.value.replace(/\D/g, '').slice(0, 4))}
                          maxLength={4}
                        />
                      </label>
                      <label className={`${styles.field} ${styles.cardWide}`}>
                        Parcelas
                        <select
                          className={styles.select}
                          value={installments}
                          onChange={event => setInstallments(Number(event.target.value))}
                        >
                          {Array.from({ length: product.installments }, (_, index) => index + 1).map(
                            number => (
                              <option key={number} value={number}>
                                {number}x de {formatBRL(Math.round(total / number))}
                              </option>
                            )
                          )}
                        </select>
                      </label>
                    </div>

                    <button
                      type="button"
                      className={styles.submit}
                      onClick={payCard}
                      disabled={loading || !mpReady || !paymentsEnabled}
                    >
                      {loading ? (
                        <>
                          <Loader2 className={styles.spinner} size={16} /> Processando...
                        </>
                      ) : (
                        <>
                          <LockKeyhole size={16} /> Pagar com cartão
                        </>
                      )}
                    </button>
                  </>
                )}
              </div>
            )}

            <div className={styles.couponBlock}>
              <label htmlFor="coupon" className={styles.couponLabel}>
                Cupom de desconto
              </label>
              <div className={styles.couponRow}>
                <input
                  id="coupon"
                  className={styles.input}
                  placeholder="Digite seu cupom"
                  value={couponInput}
                  onChange={event => setCouponInput(event.target.value.toUpperCase())}
                />
                <button
                  type="button"
                  className={styles.couponButton}
                  onClick={applyCoupon}
                  disabled={couponLoading}
                >
                  {couponLoading ? 'Aplicando...' : quote ? 'Aplicado' : 'Aplicar'}
                </button>
              </div>
              {couponMessage && (
                <p
                  className={`${styles.couponMessage} ${
                    couponMessage.type === 'success' ? styles.couponSuccess : styles.couponError
                  }`}
                  role="status"
                >
                  {couponMessage.text}
                </p>
              )}
            </div>

            {error && (
              <p className={styles.error} role="alert">
                {error}
              </p>
            )}
          </section>
        </div>

        <aside className={styles.summary}>
          <div className={styles.summaryTop}>
            <span className={styles.summaryEyebrow}>Resumo do preparatório</span>
            <span className={styles.badge}>{product.board}</span>
          </div>
          <h1 className={styles.summaryTitle}>{product.title}</h1>
          <p className={styles.summaryRole}>{product.role}</p>

          <ul className={styles.summaryList}>
            <li>
              <Check size={13} /> Acesso por {product.accessDays} dias
            </li>
            <li>
              <Check size={13} /> {product.hours}h de vídeo
              {product.pdfs > 0 ? ` e ${product.pdfs} PDFs` : ''}
            </li>
            {product.includes.map(item => (
              <li key={item}>
                <Check size={13} /> {item}
              </li>
            ))}
          </ul>

          <div className={styles.priceLines}>
            {method === 'pix' ? (
              <>
                <div className={styles.priceRow}>
                  <span>Valor do preparatório</span>
                  <s>{product.compareAt}</s>
                </div>
                <div className={`${styles.priceRow} ${styles.priceRowDiscount}`}>
                  <span>Desconto Pix</span>
                  <strong>- {formatBRL(pixDiscount)}</strong>
                </div>
              </>
            ) : (
              <div className={styles.priceRow}>
                <span>Valor do preparatório</span>
                <strong>{product.compareAt}</strong>
              </div>
            )}

            {quote && discount > 0 && (
              <div className={`${styles.priceRow} ${styles.priceRowDiscount}`}>
                <span>Cupom {quote.coupon?.code}</span>
                <strong>- {formatBRL(discount)}</strong>
              </div>
            )}

            <div className={styles.totalRow}>
              <span>Total</span>
              <strong>{formatBRL(total)}</strong>
            </div>
            <p className={styles.installment}>
              ou em até {product.installments}x de{' '}
              {formatBRL(Math.round(total / product.installments))}
            </p>
          </div>

          <div className={styles.trust}>
            <span>
              <ShieldCheck size={13} /> Garantia de 7 dias
            </span>
            <span>
              <Zap size={13} /> Acesso liberado após a confirmação
            </span>
            <span>
              <Sparkles size={13} /> Atualizações pós-edital inclusas
            </span>
          </div>

          <span className={styles.secure}>
            <LockKeyhole size={12} /> Pagamento processado pelo Mercado Pago
          </span>
        </aside>
      </main>
    </div>
  )
}
