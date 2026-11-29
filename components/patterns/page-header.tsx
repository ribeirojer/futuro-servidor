import type { ReactNode } from 'react'
import styles from './page-header.module.css'

export type PageHeaderProps = {
  kicker?: string
  title: string
  description?: string
  actions?: ReactNode
  compact?: boolean
  titleAs?: 'h1' | 'h2'
}

export function PageHeader({
  kicker,
  title,
  description,
  actions,
  compact = false,
  titleAs = 'h1',
}: PageHeaderProps) {
  const Title = titleAs

  return (
    <header className={`${styles.header} ${compact ? styles.compact : ''}`}>
      <div className={styles.copy}>
        {kicker ? <span className="ds-kicker">{kicker}</span> : null}
        <Title className={styles.title}>{title}</Title>
        {description ? <p className={styles.description}>{description}</p> : null}
      </div>
      {actions ? <div className={styles.actions}>{actions}</div> : null}
    </header>
  )
}
