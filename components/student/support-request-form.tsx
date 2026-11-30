'use client'

import { useActionState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2, Send } from 'lucide-react'
import { createSupportRequest } from '@/lib/support/actions'
import type { SupportActionState } from '@/lib/support/actions'
import { supportCategories } from '@/lib/support/categories'
import styles from './support-request-form.module.css'

export function SupportRequestForm() {
  const router = useRouter()
  const formRef = useRef<HTMLFormElement>(null)
  const [state, formAction, pending] = useActionState<SupportActionState, FormData>(
    createSupportRequest,
    {}
  )

  useEffect(() => {
    if (state.success) {
      formRef.current?.reset()
      router.refresh()
    }
  }, [state.success, router])

  return (
    <form ref={formRef} action={formAction} className={styles.form}>
      <label className="ds-field">
        <span className="ds-label">Assunto</span>
        <select className="ds-input" name="category" defaultValue="access" required>
          {supportCategories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.label}
            </option>
          ))}
        </select>
      </label>

      <label className="ds-field">
        <span className="ds-label">Resumo</span>
        <input
          className="ds-input"
          name="subject"
          maxLength={120}
          minLength={3}
          placeholder="Ex.: Não consigo acessar o curso que comprei"
          required
        />
      </label>

      <label className="ds-field">
        <span className="ds-label">O que aconteceu?</span>
        <textarea
          className="ds-input"
          name="message"
          rows={6}
          minLength={10}
          maxLength={4000}
          placeholder="Conte o que aconteceu, qual curso ou pedido está envolvido e o que você já tentou."
          required
        />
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
        <button type="submit" className="ds-button ds-button--primary" disabled={pending}>
          {pending ? (
            <>
              <Loader2 className={styles.spinner} size={15} aria-hidden="true" /> Abrindo…
            </>
          ) : (
            <>
              <Send size={15} aria-hidden="true" /> Abrir solicitação
            </>
          )}
        </button>
        <span className={styles.hint}>
          A resposta chega pelo e-mail da conta. Acompanhe o status nesta página.
        </span>
      </div>
    </form>
  )
}
