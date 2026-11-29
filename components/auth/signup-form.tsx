'use client'

import Link from 'next/link'
import { useActionState } from 'react'
import { ArrowRight, Loader2 } from 'lucide-react'
import { signUp } from '@/lib/auth/actions'
import type { AuthState } from '@/lib/auth/types'
import { GoogleButton } from './google-button'
import styles from './auth.module.css'

export function SignUpForm({ next }: { next: string }) {
  const [state, formAction, pending] = useActionState(signUp, {} satisfies AuthState)
  const googleEnabled = process.env.NEXT_PUBLIC_AUTH_GOOGLE_ENABLED === 'true'

  return (
    <section className={styles.card}>
      <span className={styles.eyebrow}>Comece pela sua cadeira</span>
      <h1 className={styles.title}>Crie sua conta.</h1>
      <p className={styles.description}>
        Leve seu preparatório com você e acompanhe cada passo até a posse.
      </p>

      <form action={formAction} className={styles.form}>
        <input type="hidden" name="next" value={next} />

        <label className="ds-field">
          <span className="ds-label">Nome completo</span>
          <input
            className="ds-input"
            type="text"
            name="fullName"
            autoComplete="name"
            placeholder="Como aparece no seu documento"
            minLength={2}
            required
          />
        </label>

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

        <label className="ds-field">
          <span className="ds-label">Senha</span>
          <input
            className="ds-input"
            type="password"
            name="password"
            autoComplete="new-password"
            placeholder="Crie uma senha"
            minLength={8}
            required
          />
          <span className="ds-hint">Mínimo de 8 caracteres.</span>
        </label>

        <label className={styles.checkboxRow}>
          <input type="checkbox" name="terms" required />
          <span>
            Li e aceito os{' '}
            <Link href="/termos" target="_blank">
              Termos de Uso
            </Link>{' '}
            e a{' '}
            <Link href="/privacidade" target="_blank">
              Política de Privacidade
            </Link>
            .
          </span>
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
              <Loader2 className={styles.spinner} size={16} /> Criando conta...
            </>
          ) : (
            <>
              Criar conta <ArrowRight size={16} />
            </>
          )}
        </button>
      </form>

      {googleEnabled && (
        <>
          <div className={styles.divider}>ou</div>
          <GoogleButton next={next} />
        </>
      )}

      <p className={styles.switch}>
        Já tem conta?{' '}
        <Link href={`/entrar?next=${encodeURIComponent(next)}`} className={styles.link}>
          Entrar
        </Link>
      </p>
    </section>
  )
}
