'use client'

import { useActionState } from 'react'
import { ArrowRight, Loader2 } from 'lucide-react'
import { updatePassword } from '@/lib/auth/actions'
import type { AuthState } from '@/lib/auth/types'
import styles from './auth.module.css'

export function ResetPasswordForm() {
  const [state, formAction, pending] = useActionState(
    updatePassword,
    {} satisfies AuthState
  )

  return (
    <section className={styles.card}>
      <span className={styles.eyebrow}>Nova senha</span>
      <h1 className={styles.title}>Crie uma senha nova.</h1>
      <p className={styles.description}>
        Escolha uma senha com pelo menos 8 caracteres para voltar a estudar.
      </p>

      <form action={formAction} className={styles.form}>
        <label className={styles.field}>
          Nova senha
          <input
            className={styles.input}
            type="password"
            name="password"
            autoComplete="new-password"
            placeholder="Sua nova senha"
            minLength={8}
            required
          />
        </label>

        <label className={styles.field}>
          Confirmar senha
          <input
            className={styles.input}
            type="password"
            name="confirmPassword"
            autoComplete="new-password"
            placeholder="Repita a nova senha"
            minLength={8}
            required
          />
        </label>

        {state.error && (
          <p className={styles.error} role="alert">
            {state.error}
          </p>
        )}

        <button className={styles.submit} type="submit" disabled={pending}>
          {pending ? (
            <>
              <Loader2 className={styles.spinner} size={16} /> Salvando...
            </>
          ) : (
            <>
              Salvar nova senha <ArrowRight size={16} />
            </>
          )}
        </button>
      </form>
    </section>
  )
}
