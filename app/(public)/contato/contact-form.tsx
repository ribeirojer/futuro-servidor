'use client'

import { useState, type FormEvent } from 'react'
import { ArrowRight, Mail } from 'lucide-react'
import { brand } from '@/lib/brand'
import styles from './contato.module.css'

const topics = [
  'Dúvidas sobre um preparatório',
  'Acesso ou conta',
  'Pagamento ou pedido',
  'Privacidade e LGPD',
  'Outro assunto',
]

export function ContactForm() {
  const [sent, setSent] = useState(false)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const name = String(data.get('name') ?? '').trim()
    const email = String(data.get('email') ?? '').trim()
    const topic = String(data.get('topic') ?? '').trim()
    const message = String(data.get('message') ?? '').trim()

    const subject = encodeURIComponent(`[Contato] ${topic || 'Futuro Servidor'}`)
    const body = encodeURIComponent(
      `Nome: ${name}\nE-mail: ${email}\nAssunto: ${topic}\n\n${message}`
    )

    window.location.href = `mailto:${brand.supportEmail}?subject=${subject}&body=${body}`
    setSent(true)
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <div className={styles.formHead}>
        <span className="ds-kicker">Escreva para a gente</span>
        <h2>Como podemos ajudar?</h2>
        <p>
          Preencha os campos e abriremos seu aplicativo de e-mail com a mensagem pronta.
          Respondemos pelos mesmos canais.
        </p>
      </div>

      <div className={styles.fields}>
        <label className="ds-field">
          <span className="ds-label">Nome</span>
          <input className="ds-input" name="name" autoComplete="name" required />
        </label>

        <label className="ds-field">
          <span className="ds-label">E-mail</span>
          <input
            className="ds-input"
            name="email"
            type="email"
            autoComplete="email"
            required
          />
        </label>

        <label className={`ds-field ${styles.wide}`}>
          <span className="ds-label">Assunto</span>
          <select className={`ds-input ${styles.select}`} name="topic" required>
            {topics.map((topic) => (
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
            required
            placeholder="Conte o que aconteceu, qual curso está usando e como podemos ajudar."
          />
        </label>
      </div>

      {sent ? (
        <div className="ds-alert ds-alert--success" role="status">
          <Mail size={16} aria-hidden="true" />
          <span>
            Seu aplicativo de e-mail deve abrir com a mensagem pronta. Se não abrir, escreva
            direto para <a href={`mailto:${brand.supportEmail}`}>{brand.supportEmail}</a>.
          </span>
        </div>
      ) : null}

      <div className={styles.actions}>
        <button type="submit" className="ds-button ds-button--primary">
          Abrir e-mail <ArrowRight size={15} aria-hidden="true" />
        </button>
        <span>Você também pode escrever direto para {brand.supportEmail}.</span>
      </div>
    </form>
  )
}
