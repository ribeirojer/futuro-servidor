import type { CSSProperties, ReactNode } from 'react'
import styles from './form-layout.module.css'

export type FormLayoutProps = {
  title?: string
  description?: string
  children: ReactNode
  actions?: ReactNode
  columns?: 1 | 2
}

export function FormLayout({
  title,
  description,
  children,
  actions,
  columns = 2,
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
  children: ReactNode
  span?: 1 | 2
}

export function FormField({ label, hint, error, children, span = 1 }: FormFieldProps) {
  const style: CSSProperties | undefined = span === 2 ? { gridColumn: '1 / -1' } : undefined

  return (
    <div className={styles.field} style={style}>
      <label className="ds-field">
        <span className="ds-label">{label}</span>
        {children}
        {error ? (
          <span className="ds-error">{error}</span>
        ) : hint ? (
          <span className="ds-hint">{hint}</span>
        ) : null}
      </label>
    </div>
  )
}
