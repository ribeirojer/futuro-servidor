'use client'

import Link from 'next/link'
import { useActionState } from 'react'
import { ArrowLeft, Loader2, Mail } from 'lucide-react'
import { requestPasswordReset } from '@/lib/auth/actions'
import type { AuthState } from '@/lib/auth/types'
import styles from './auth.module.css'

export function RecoverForm({ next }: { next: string }) {
  const [state, formAction, pending] = useActionState(
    requestPasswordReset,
    {} satisfies AuthState
  )
  const loginHref = `/entrar?next=${encodeURIComponent(next)}`

  return (
    <section className={styles.card}>
      <span className={styles.eyebrow}>Recuperar acesso</span>
      <h1 className={styles.title}>Vamos destravar sua entrada.</h1>
      <p className={styles.description}>
        Informe o e-mail da sua conta. Enviaremos um link seguro para você criar uma nova senha.
      </p>

      <form action={formAction} className={styles.form}>
        <input type="hidden" name="next" value={next} />

        <label className="ds-field">
          <span className="ds-label">E-mail</span>
          <input
            className="ds-input"
            type="email"
            name="email"
            autoComplete="email"
            placeholder="voce@email.com.br"
            required
          />
        </label>

        {state.error && (
          <div className="ds-alert ds-alert--danger" role="alert">
            {state.error}
          </div>
        )}
        {state.message && (
          <div className="ds-alert ds-alert--success" role="status">
            {state.message}
          </div>
        )}

        <button
          className={`ds-button ds-button--primary ds-button--lg ${styles.submit}`}
          type="submit"
          disabled={pending}
        >
          {pending ? (
            <>
              <Loader2 className={styles.spinner} size={16} /> Enviando...
            </>
          ) : (
            <>
              <Mail size={16} /> Enviar link de recuperação
            </>
          )}
        </button>
      </form>

      <p className={styles.switch}>
        <Link href={loginHref} className={styles.link}>
          <ArrowLeft size={13} /> Voltar para o login
        </Link>
      </p>
    </section>
  )
}
