import type { ReactNode } from 'react'
import styles from './state-panel.module.css'

export type StatePanelProps = {
  icon?: ReactNode
  title: string
  description?: string
  action?: ReactNode
  tone?: 'default' | 'danger'
  size?: 'default' | 'compact'
  kind?: 'initial' | 'search'
}

export function StatePanel({
  icon,
  title,
  description,
  action,
  tone = 'default',
  size = 'default',
  kind,
}: StatePanelProps) {
  return (
    <div
      className={`${styles.panel} ${tone === 'danger' ? styles.danger : ''} ${
        size === 'compact' ? styles.compact : ''
      }`}
      role={tone === 'danger' ? 'alert' : 'status'}
      data-kind={kind}
    >
      {icon ? <span className={styles.icon}>{icon}</span> : null}
      <strong className={styles.title}>{title}</strong>
      {description ? <p className={styles.description}>{description}</p> : null}
      {action ? <div className={styles.action}>{action}</div> : null}
    </div>
  )
}

/**
 * Empty is not an error. Use `initial` when the user has not created or
 * started anything yet; use `search` when filters or a query returned
 * nothing. The recovery action should match the cause.
 */
export type EmptyStateProps = Omit<StatePanelProps, 'tone'>

export function EmptyState(props: EmptyStateProps) {
  return <StatePanel {...props} />
}

/**
 * Error is always recoverable in the UI until proven otherwise: state what
 * happened, what to do next and offer retry/support. The panel uses
 * role="alert".
 */
export function ErrorState(props: Omit<StatePanelProps, 'tone'>) {
  return <StatePanel {...props} tone="danger" />
}

/**
 * Refreshing is not initial loading. Keep the existing content visible and
 * announce only that it is being updated.
 */
export function RefreshingState({ label = 'Atualizando resultados…' }: { label?: string }) {
  return (
    <div className={styles.refreshing} role="status" aria-live="polite">
      <span className={styles.spinner} aria-hidden="true" />
      <span>{label}</span>
    </div>
  )
}
