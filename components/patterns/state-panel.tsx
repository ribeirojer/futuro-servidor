import type { ReactNode } from 'react'
import styles from './state-panel.module.css'

export type StatePanelProps = {
  icon?: ReactNode
  title: string
  description?: string
  action?: ReactNode
  tone?: 'default' | 'danger'
}

export function StatePanel({
  icon,
  title,
  description,
  action,
  tone = 'default',
}: StatePanelProps) {
  return (
    <div
      className={`${styles.panel} ${tone === 'danger' ? styles.danger : ''}`}
      role={tone === 'danger' ? 'alert' : 'status'}
    >
      {icon ? <span className={styles.icon}>{icon}</span> : null}
      <strong className={styles.title}>{title}</strong>
      {description ? <p className={styles.description}>{description}</p> : null}
      {action ? <div className={styles.action}>{action}</div> : null}
    </div>
  )
}

export function EmptyState(props: Omit<StatePanelProps, 'tone'>) {
  return <StatePanel {...props} />
}

export function ErrorState(props: Omit<StatePanelProps, 'tone'>) {
  return <StatePanel {...props} tone="danger" />
}
