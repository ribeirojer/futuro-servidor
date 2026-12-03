'use client'

import Link from 'next/link'
import { useActionState, useId } from 'react'
import { ArrowRight, Check, Loader2, Mail } from 'lucide-react'
import { subscribeNewsletterAction } from '@/lib/newsletter/actions'
import type { NewsletterActionState } from '@/lib/newsletter/types'
import styles from './newsletter-form.module.css'

type NewsletterFormProps = {
  source: 'home' | 'blog'
  headingLevel?: 2 | 3
  variant?: 'default' | 'blog'
}

export function NewsletterForm({
  source,
  headingLevel = 2,
  variant = 'default',
}: NewsletterFormProps) {
  const [state, formAction, pending] = useActionState<NewsletterActionState, FormData>(
    subscribeNewsletterAction,
    {}
  )
  const id = useId()
  const Heading = headingLevel === 3 ? 'h3' : 'h2'
  const isBlog = variant === 'blog'

  return (
    <section className={styles.newsletter} aria-labelledby={`${id}-title`}>
      <div className={styles.copy}>
        <span className={styles.kicker}>{isBlog ? 'Material gratuito' : 'Aviso de edital'}</span>
        <Heading id={`${id}-title`} className={styles.title}>
          {isBlog
            ? 'Seu próximo edital pode virar um plano.'
            : 'Receba o próximo edital e o checklist.'}
        </Heading>
        <p className={styles.text}>
          {isBlog
            ? 'Receba o checklist para analisar o edital, o roteiro para organizar disciplinas e o planejamento inicial de estudos.'
            : 'Um e-mail quando sair um edital que importa e o checklist para transformar o documento em um plano de estudo. Sem spam.'}
        </p>
        {isBlog ? (
          <ul className={styles.materialsList}>
            <li>
              <Check size={13} aria-hidden="true" /> Checklist para analisar um edital
            </li>
            <li>
              <Check size={13} aria-hidden="true" /> Roteiro para organizar disciplinas
            </li>
            <li>
              <Check size={13} aria-hidden="true" /> Planejamento inicial de estudos
            </li>
          </ul>
        ) : null}
      </div>

      {state.success ? (
        <div className={styles.success} role="status">
          <span className={styles.successIcon} aria-hidden="true">
            <Mail size={16} />
          </span>
          <div>
            <strong>Quase lá.</strong>
            <p>{state.message}</p>
            <p className={styles.note}>
              Não recebeu? Verifique o spam ou <Link href="/contato">fale com a gente</Link>.
            </p>
          </div>
        </div>
      ) : (
        <form className={styles.form} action={formAction}>
          <input type="hidden" name="source" value={source} />

          <div className={styles.fieldRow}>
            <label className={`ds-field ${styles.emailField}`} htmlFor={`${id}-email`}>
              <span className="ds-label">Seu e-mail</span>
              <input
                id={`${id}-email`}
                className="ds-input"
                name="email"
                type="email"
                autoComplete="email"
                inputMode="email"
                maxLength={254}
                required
              />
            </label>
            <button type="submit" className={`ds-button ds-button--primary ${styles.button}`} disabled={pending}>
              {pending ? (
                <>
                  <Loader2 className={styles.spinner} size={15} aria-hidden="true" />
                  Enviando…
                </>
              ) : (
                <>
                  {isBlog ? 'Receber meu checklist' : 'Receber o checklist'}{' '}
                  <ArrowRight size={14} aria-hidden="true" />
                </>
              )}
            </button>
          </div>

          <div className={styles.consent}>
            <input
              id={`${id}-consent`}
              name="consent"
              type="checkbox"
              value="on"
              required
            />
            <label htmlFor={`${id}-consent`}>
              Quero receber avisos de editais e conteúdos do Futuro Servidor. Posso sair quando
              quiser.
            </label>
          </div>
          <p className={styles.privacy}>
            Leia a <Link href="/privacidade">Política de Privacidade</Link>. Só enviamos depois da
            confirmação.
          </p>

          <div className={styles.honeypot} aria-hidden="true">
            <label>
              Site
              <input name="website" type="text" tabIndex={-1} autoComplete="off" />
            </label>
          </div>

          {state.error ? (
            <div className="ds-alert ds-alert--danger" role="alert">
              {state.error}
            </div>
          ) : null}
        </form>
      )}
    </section>
  )
}
