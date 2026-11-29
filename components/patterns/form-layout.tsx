import type { CSSProperties, ReactNode } from 'react'
import styles from './form-layout.module.css'

export type FormLayoutProps = {
  title?: string
  description?: string
  children: ReactNode
  actions?: ReactNode
  columns?: 1 | 2
}

/**
 * One column is the default. Use two columns only when fields are related
 * and can be scanned as a pair (name/CPF, city/state, card data).
 */
export function FormLayout({
  title,
  description,
  children,
  actions,
  columns = 1,
}: FormLayoutProps) {
  return (
    <section className={styles.form}>
      {title || description ? (
        <div className={styles.head}>
          {title ? <h3 className={styles.title}>{title}</h3> : null}
          {description ? <p className={styles.description}>{description}</p> : null}
        </div>
      ) : null}
      <div className={styles.grid} data-columns={columns}>
        {children}
      </div>
      {actions ? <div className={styles.actions}>{actions}</div> : null}
    </section>
  )
}

export type FormFieldProps = {
  label: string
  hint?: string
  error?: string
  required?: boolean
  optional?: boolean
  children: ReactNode
  span?: 1 | 2
}

export function FormField({
  label,
  hint,
  error,
  required = false,
  optional = false,
  children,
  span = 1,
}: FormFieldProps) {
  const style: CSSProperties | undefined = span === 2 ? { gridColumn: '1 / -1' } : undefined

  return (
    <div className={styles.field} style={style}>
      <label className="ds-field">
        <span className="ds-label">
          {label}
          {required ? (
            <>
              <span className={styles.required} aria-hidden="true">
                *
              </span>
              <span className="ds-sr-only"> obrigatório</span>
            </>
          ) : null}
          {optional ? <span className={styles.optional}>Opcional</span> : null}
        </span>
        {children}
        {error ? (
          <span className="ds-error" role="alert">
            {error}
          </span>
        ) : hint ? (
          <span className="ds-hint">{hint}</span>
        ) : null}
      </label>
    </div>
  )
}
