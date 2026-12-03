'use client'

import { useActionState } from 'react'
import { ArrowRight, Loader2 } from 'lucide-react'
import { updatePassword } from '@/lib/auth/actions'
import type { AuthState } from '@/lib/auth/types'
import styles from './auth.module.css'

export function ResetPasswordForm({ next }: { next: string }) {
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
        <input type="hidden" name="next" value={next} />

        <label className="ds-field">
          <span className="ds-label">Nova senha</span>
          <input
            className="ds-input"
            type="password"
            name="password"
            autoComplete="new-password"
            placeholder="Sua nova senha"
            minLength={8}
            required
          />
        </label>

        <label className="ds-field">
          <span className="ds-label">Confirmar senha</span>
          <input
            className="ds-input"
            type="password"
            name="confirmPassword"
            autoComplete="new-password"
            placeholder="Repita a nova senha"
            minLength={8}
            required
          />
        </label>

        {state.error && (
          <div className="ds-alert ds-alert--danger" role="alert">
            {state.error}
          </div>
        )}

        <button
          className={`ds-button ds-button--primary ds-button--lg ${styles.submit}`}
          type="submit"
          disabled={pending}
        >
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
