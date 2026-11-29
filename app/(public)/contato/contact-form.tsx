'use client'

import { useActionState, useState } from 'react'
import { ArrowRight, Loader2, Mail } from 'lucide-react'
import { submitContactMessage } from '@/lib/contact/actions'
import type { ContactActionState } from '@/lib/contact/actions'
import { contactTopics } from '@/lib/contact/topics'
import { brand } from '@/lib/brand'
import styles from './contato.module.css'

const initialValues = {
  name: '',
  email: '',
  topic: contactTopics[0] as string,
  message: '',
}

function ContactFields() {
  const [values, setValues] = useState(initialValues)

  return (
    <div className={styles.fields}>
      <label className="ds-field">
        <span className="ds-label">Nome</span>
        <input
          className="ds-input"
          name="name"
          autoComplete="name"
          maxLength={80}
          value={values.name}
          onChange={(event) =>
            setValues((current) => ({ ...current, name: event.target.value }))
          }
          required
        />
      </label>

      <label className="ds-field">
        <span className="ds-label">E-mail</span>
        <input
          className="ds-input"
          name="email"
          type="email"
          autoComplete="email"
          maxLength={254}
          value={values.email}
          onChange={(event) =>
            setValues((current) => ({ ...current, email: event.target.value }))
          }
          required
        />
      </label>

      <label className={`ds-field ${styles.wide}`}>
        <span className="ds-label">Assunto</span>
        <select
          className={`ds-input ${styles.select}`}
          name="topic"
          value={values.topic}
          onChange={(event) =>
            setValues((current) => ({ ...current, topic: event.target.value }))
          }
          required
        >
          {contactTopics.map((topic) => (
            <option key={topic} value={topic}>
              {topic}
            </option>
          ))}
        </select>
      </label>

      <label className={`ds-field ${styles.wide}`}>
        <span className="ds-label">Mensagem</span>
        <textarea
          className={`ds-input ${styles.textarea}`}
          name="message"
          rows={6}
          minLength={20}
          maxLength={2000}
          value={values.message}
          onChange={(event) =>
            setValues((current) => ({ ...current, message: event.target.value }))
          }
          required
          placeholder="Conte o que aconteceu, qual curso está usando e como podemos ajudar."
        />
      </label>
    </div>
  )
}

export function ContactForm() {
  const [state, formAction, pending] = useActionState<ContactActionState, FormData>(
    submitContactMessage,
    {}
  )

  return (
    <form className={styles.form} action={formAction}>
      <div className={styles.formHead}>
        <span className="ds-kicker">Escreva para a gente</span>
        <h2>Como podemos ajudar?</h2>
        <p>Preencha os campos e envie sua mensagem. Respondemos pelo e-mail informado.</p>
      </div>

      <ContactFields key={state.sentAt ?? 'initial'} />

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

      {state.success ? (
        <div className="ds-alert ds-alert--success" role="status">
          <Mail size={16} aria-hidden="true" />
          <span>{state.message}</span>
        </div>
      ) : null}

      <div className={styles.actions}>
        <button
          type="submit"
          className="ds-button ds-button--primary"
          disabled={pending}
        >
          {pending ? (
            <>
              <Loader2 className={styles.spinner} size={15} aria-hidden="true" />
              Enviando…
            </>
          ) : (
            <>
              Enviar mensagem <ArrowRight size={15} aria-hidden="true" />
            </>
          )}
        </button>
        <span>
          Você também pode escrever direto para{' '}
          <a href={`mailto:${brand.supportEmail}`}>{brand.supportEmail}</a>.
        </span>
      </div>
    </form>
  )
}
