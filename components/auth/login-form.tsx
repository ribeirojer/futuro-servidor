'use client'

import Link from 'next/link'
import { useActionState } from 'react'
import { ArrowRight, Loader2 } from 'lucide-react'
import { signIn } from '@/lib/auth/actions'
import type { AuthState } from '@/lib/auth/types'
import { GoogleButton } from './google-button'
import styles from './auth.module.css'

export function LoginForm({
  next,
  initialError,
}: {
  next: string
  initialError?: string
}) {
  const [state, formAction, pending] = useActionState(signIn, {
    error: initialError,
  } satisfies AuthState)
  const googleEnabled = process.env.NEXT_PUBLIC_AUTH_GOOGLE_ENABLED === 'true'

  return (
    <section className={styles.card}>
      <span className={styles.eyebrow}>Acesso à sua cadeira</span>
      <h1 className={styles.title}>Entre para continuar.</h1>
      <p className={styles.description}>Retome seus estudos de onde parou.</p>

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

        <label className="ds-field">
          <span className="ds-label">Senha</span>
          <input
            className="ds-input"
            type="password"
            name="password"
            autoComplete="current-password"
            placeholder="Sua senha"
            minLength={8}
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
              <Loader2 className={styles.spinner} size={16} /> Entrando...
            </>
          ) : (
            <>
              Entrar <ArrowRight size={16} />
            </>
          )}
        </button>
      </form>

      <div className={styles.linksRow}>
        <Link href="/recuperar-senha" className={styles.link}>
          Esqueci minha senha
        </Link>
      </div>

      {googleEnabled && (
        <>
          <div className={styles.divider}>ou</div>
          <GoogleButton next={next} />
        </>
      )}

      <p className={styles.switch}>
        Ainda não tem conta?{' '}
        <Link href={`/criar-conta?next=${encodeURIComponent(next)}`} className={styles.link}>
          Criar conta
        </Link>
      </p>
    </section>
  )
}
