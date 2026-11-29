'use client'

import Link from 'next/link'
import { useActionState } from 'react'
import { ArrowLeft, Loader2, Mail } from 'lucide-react'
import { requestPasswordReset } from '@/lib/auth/actions'
import type { AuthState } from '@/lib/auth/types'
import styles from './auth.module.css'

export function RecoverForm() {
  const [state, formAction, pending] = useActionState(
    requestPasswordReset,
    {} satisfies AuthState
  )

  return (
    <section className={styles.card}>
      <span className={styles.eyebrow}>Recuperar acesso</span>
      <h1 className={styles.title}>Vamos destravar sua entrada.</h1>
      <p className={styles.description}>
        Informe o e-mail da sua conta. Enviaremos um link seguro para você criar uma nova senha.
      </p>

      <form action={formAction} className={styles.form}>
        <label className={styles.field}>
          E-mail
          <input
            className={styles.input}
            type="email"
            name="email"
            autoComplete="email"
            placeholder="voce@email.com.br"
            required
          />
        </label>

        {state.error && (
          <p className={styles.error} role="alert">
            {state.error}
          </p>
        )}
        {state.message && (
          <p className={styles.success} role="status">
            {state.message}
          </p>
        )}

        <button className={styles.submit} type="submit" disabled={pending}>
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
        <Link href="/entrar" className={styles.link}>
          <ArrowLeft size={13} /> Voltar para o login
        </Link>
      </p>
    </section>
  )
}
