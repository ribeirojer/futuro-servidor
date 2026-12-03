'use client'

import Link from 'next/link'
import { useActionState, useState } from 'react'
import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
} from 'lucide-react'
import { signIn } from '@/lib/auth/actions'
import type { AuthErrorCode, AuthState } from '@/lib/auth/types'
import { GoogleButton } from './google-button'
import styles from './auth.module.css'

const AUTH_ERROR_COPY: Record<AuthErrorCode, { title: string; message: string }> = {
  credentials: {
    title: 'E-mail ou senha não conferem.',
    message: 'Confira os dados. Se necessário, recupere o acesso ou crie uma conta.',
  },
  unconfirmed: {
    title: 'Confirme seu e-mail para entrar.',
    message: 'Abra a mensagem que enviamos e clique no link de confirmação.',
  },
  connection: {
    title: 'Não foi possível conectar.',
    message: 'Verifique sua internet e tente novamente.',
  },
  google: {
    title: 'Não foi possível entrar com Google.',
    message: 'Use seu e-mail e senha ou tente novamente.',
  },
  auth: {
    title: 'Não foi possível concluir o acesso.',
    message: 'O link pode ter expirado. Tente entrar novamente.',
  },
  unknown: {
    title: 'Não foi possível entrar.',
    message: 'Tente novamente em instantes.',
  },
}

function FieldError({ id, children }: { id: string; children: string }) {
  return (
    <span id={id} className={`ds-error ${styles.fieldError}`} role="alert">
      <AlertCircle size={12} aria-hidden="true" />
      {children}
    </span>
  )
}

export function LoginForm({
  next,
  initialErrorCode,
}: {
  next: string
  initialErrorCode?: AuthErrorCode
}) {
  const [state, formAction, pending] = useActionState(signIn, {
    errorCode: initialErrorCode,
  } satisfies AuthState)
  const [email, setEmail] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const googleEnabled = process.env.NEXT_PUBLIC_AUTH_GOOGLE_ENABLED === 'true'
  const emailError = state.fieldErrors?.email
  const passwordError = state.fieldErrors?.password
  const errorCopy = state.errorCode ? AUTH_ERROR_COPY[state.errorCode] : null
  const errorTitle = errorCopy?.title ?? 'Não foi possível entrar.'
  const errorMessage = errorCopy?.message ?? state.error
  const signupHref = `/criar-conta?next=${encodeURIComponent(next)}`
  const recoveryHref = `/recuperar-senha?next=${encodeURIComponent(next)}`

  return (
    <section className={styles.card}>
      <span className={styles.eyebrow}>Acesso à sua cadeira</span>
      <h1 className={styles.title}>Entre para continuar.</h1>
      <p className={styles.description}>Retome seus estudos de onde parou.</p>

      <form action={formAction} className={styles.form} aria-busy={pending} noValidate>
        <input type="hidden" name="next" value={next} />

        <div className="ds-field">
          <label className="ds-label" htmlFor="login-email">
            E-mail
          </label>
          <input
            id="login-email"
            className={`ds-input ${emailError ? 'ds-input--state-error' : ''}`}
            type="email"
            name="email"
            autoComplete="email"
            placeholder="voce@email.com.br"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            aria-invalid={emailError ? true : undefined}
            aria-describedby={emailError ? 'login-email-error' : undefined}
            required
          />
          {emailError ? <FieldError id="login-email-error">{emailError}</FieldError> : null}
        </div>

        <div className="ds-field">
          <div className={styles.fieldHead}>
            <label className="ds-label" htmlFor="login-password">
              Senha
            </label>
            <Link href={recoveryHref} className={styles.fieldLink}>
              Esqueceu a senha?
            </Link>
          </div>
          <div className={styles.passwordWrap}>
            <input
              id="login-password"
              className={`ds-input ${styles.passwordInput} ${
                passwordError ? 'ds-input--state-error' : ''
              }`}
              type={showPassword ? 'text' : 'password'}
              name="password"
              autoComplete="current-password"
              placeholder="Sua senha"
              minLength={8}
              aria-invalid={passwordError ? true : undefined}
              aria-describedby={passwordError ? 'login-password-error' : undefined}
              required
            />
            <button
              type="button"
              className={styles.passwordToggle}
              onClick={() => setShowPassword((visible) => !visible)}
              aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
              aria-pressed={showPassword}
              aria-controls="login-password"
              title={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
            >
              {showPassword ? (
                <EyeOff size={16} aria-hidden="true" />
              ) : (
                <Eye size={16} aria-hidden="true" />
              )}
            </button>
          </div>
          {passwordError ? (
            <FieldError id="login-password-error">{passwordError}</FieldError>
          ) : null}
        </div>

        {errorMessage ? (
          <div className="ds-alert ds-alert--danger" role="alert">
            <AlertCircle size={16} aria-hidden="true" className={styles.alertIcon} />
            <div>
              <strong>{errorTitle}</strong>
              {errorMessage}
            </div>
          </div>
        ) : null}

        {state.message ? (
          <div className="ds-alert ds-alert--success" role="status">
            {state.message}
          </div>
        ) : null}

        <button
          className={`ds-button ds-button--primary ds-button--lg ${styles.submit}`}
          type="submit"
          disabled={pending}
        >
          {pending ? (
            <>
              <Loader2 className={styles.spinner} size={16} aria-hidden="true" /> Entrando...
            </>
          ) : (
            <>
              Entrar <ArrowRight size={16} aria-hidden="true" />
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
        Ainda não tem conta?{' '}
        <Link href={signupHref} className={styles.link}>
          Criar conta
        </Link>
      </p>
    </section>
  )
}
