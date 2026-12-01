import type { Metadata } from 'next'
import Link from 'next/link'
import { AlertCircle, ArrowRight, Check, Mail } from 'lucide-react'
import { confirmNewsletterAction } from '@/lib/newsletter/actions'
import { getConfirmationState } from '@/lib/newsletter/service'
import styles from '../newsletter.module.css'

export const metadata: Metadata = {
  title: 'Confirmar inscrição',
  robots: { index: false, follow: false },
}

export const dynamic = 'force-dynamic'

type ConfirmPageProps = {
  searchParams: Promise<{ token?: string; status?: string }>
}

export default async function NewsletterConfirmPage({ searchParams }: ConfirmPageProps) {
  const { token, status } = await searchParams
  const state = token ? await getConfirmationState(token) : 'invalid'
  const isError = status === 'invalido' || state === 'invalid'
  const isCanceled = status === 'cancelado' || state === 'unsubscribed'

  return (
    <div className={styles.page}>
      <main className={styles.content}>
        <div className={styles.card}>
          {isError ? (
            <>
              <span className={styles.errorIcon} aria-hidden="true">
                <AlertCircle size={20} />
              </span>
              <span className={styles.kicker}>Inscrição</span>
              <h1 className={styles.title}>Este link não é mais válido.</h1>
              <p className={styles.text}>
                O link de confirmação pode ter expirado ou já ter sido usado. Você pode refazer
                a inscrição na home e receber um novo e-mail.
              </p>
              <div className={styles.actions}>
                <Link href="/#confianca" className="ds-button ds-button--primary">
                  Tentar novamente <ArrowRight size={14} aria-hidden="true" />
                </Link>
                <Link href="/" className="ds-button ds-button--secondary">
                  Ir para a home
                </Link>
              </div>
            </>
          ) : isCanceled ? (
            <>
              <span className={styles.errorIcon} aria-hidden="true">
                <AlertCircle size={20} />
              </span>
              <span className={styles.kicker}>Inscrição</span>
              <h1 className={styles.title}>Esta inscrição foi cancelada.</h1>
              <p className={styles.text}>
                O endereço foi removido da lista de avisos. Se quiser voltar, faça uma nova
                inscrição na home.
              </p>
              <div className={styles.actions}>
                <Link href="/#confianca" className="ds-button ds-button--primary">
                  Quero me inscrever de novo <ArrowRight size={14} aria-hidden="true" />
                </Link>
              </div>
            </>
          ) : state === 'confirmed' ? (
            <>
              <span className={styles.successIcon} aria-hidden="true">
                <Check size={20} />
              </span>
              <span className={styles.kicker}>Inscrição</span>
              <h1 className={styles.title}>Inscrição já confirmada.</h1>
              <p className={styles.text}>
                Seu e-mail já está ativo na lista. Você pode abrir o checklist do edital agora
                ou continuar navegando.
              </p>
              <div className={styles.actions}>
                <Link href="/checklist-edital" className="ds-button ds-button--primary">
                  Abrir o checklist <ArrowRight size={14} aria-hidden="true" />
                </Link>
                <Link href="/catalogo" className="ds-button ds-button--secondary">
                  Ver preparatórios
                </Link>
              </div>
            </>
          ) : (
            <>
              <span className={styles.successIcon} aria-hidden="true">
                <Mail size={20} />
              </span>
              <span className={styles.kicker}>Confirmação</span>
              <h1 className={styles.title}>Confirme sua inscrição.</h1>
              <p className={styles.text}>
                Falta um clique para ativar os avisos de edital e liberar o checklist. A
                confirmação também registra seu consentimento.
              </p>
              <form action={confirmNewsletterAction} className={styles.actions}>
                <input type="hidden" name="token" value={token} />
                <button type="submit" className="ds-button ds-button--primary">
                  Confirmar inscrição <Check size={15} aria-hidden="true" />
                </button>
              </form>
              <p className={styles.note}>
                Ao confirmar, você concorda em receber avisos e conteúdos do Futuro Servidor.
                Pode sair quando quiser. Veja a{' '}
                <Link href="/privacidade">Política de Privacidade</Link>.
              </p>
            </>
          )}
        </div>
      </main>
    </div>
  )
}
