'use client'

import { useActionState } from 'react'
import { Loader2 } from 'lucide-react'
import { changePassword, requestAccountDeletion } from '@/lib/account/actions'
import type { SecurityActionState } from '@/lib/account/actions'
import styles from './security-forms.module.css'

export function PasswordForm() {
  const [state, formAction, pending] = useActionState<SecurityActionState, FormData>(
    changePassword,
    {}
  )

  return (
    <form action={formAction} className={styles.form}>
      <label className="ds-field">
        <span className="ds-label">Senha atual</span>
        <input
          className="ds-input"
          type="password"
          name="currentPassword"
          autoComplete="current-password"
          required
        />
      </label>

      <div className={styles.row}>
        <label className="ds-field">
          <span className="ds-label">Nova senha</span>
          <input
            className="ds-input"
            type="password"
            name="password"
            autoComplete="new-password"
            minLength={8}
            required
          />
        </label>

        <label className="ds-field">
          <span className="ds-label">Confirmar nova senha</span>
          <input
            className="ds-input"
            type="password"
            name="confirmPassword"
            autoComplete="new-password"
            minLength={8}
            required
          />
        </label>
      </div>

      {state.error ? (
        <div className="ds-alert ds-alert--danger" role="alert">
          {state.error}
        </div>
      ) : null}

      {state.success ? (
        <div className="ds-alert ds-alert--success" role="status">
          {state.success}
        </div>
      ) : null}

      <div className={styles.actions}>
        <button type="submit" className="ds-button ds-button--primary" disabled={pending}>
          {pending ? (
            <>
              <Loader2 className={styles.spinner} size={15} aria-hidden="true" /> Salvando…
            </>
          ) : (
            'Atualizar senha'
          )}
        </button>
        <span className={styles.hint}>Mínimo de 8 caracteres.</span>
      </div>
    </form>
  )
}

export function DeletionRequestForm() {
  const [state, formAction, pending] = useActionState<SecurityActionState, FormData>(
    requestAccountDeletion,
    {}
  )

  return (
    <form action={formAction} className={styles.form}>
      <label className="ds-field">
        <span className="ds-label">
          Motivo <span className={styles.optional}>Opcional</span>
        </span>
        <textarea
          className="ds-input"
          name="reason"
          rows={3}
          maxLength={1000}
          placeholder="Conte brevemente o motivo. Isso ajuda a equipe a entender o pedido."
        />
      </label>

      <label className={styles.check}>
        <input type="checkbox" name="confirm" required />
        <span>
          Entendo que a solicitação será analisada pela equipe e que registros financeiros
          podem ser mantidos por obrigação legal, mesmo depois da exclusão da conta.
        </span>
      </label>

      {state.error ? (
        <div className="ds-alert ds-alert--danger" role="alert">
          {state.error}
        </div>
      ) : null}

      {state.success ? (
        <div className="ds-alert ds-alert--success" role="status">
          {state.success}
        </div>
      ) : null}

      <div className={styles.actions}>
        <button
          type="submit"
          className="ds-button ds-button--danger"
          disabled={pending}
        >
          {pending ? (
            <>
              <Loader2 className={styles.spinner} size={15} aria-hidden="true" /> Enviando…
            </>
          ) : (
            'Solicitar exclusão'
          )}
        </button>
      </div>
    </form>
  )
}
