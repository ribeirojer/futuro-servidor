import type { ReactNode } from 'react'
import styles from './page-header.module.css'

export type PageHeaderProps = {
  breadcrumb?: ReactNode
  kicker?: string
  title: string
  description?: string
  actions?: ReactNode
  meta?: ReactNode
  compact?: boolean
  titleAs?: 'h1' | 'h2'
}

/**
 * PageHeader has one primary action per context. Secondary actions are
 * visually subordinate and grouped with the primary one. The order should
 * express priority, not button variant.
 */
export function PageHeader({
  breadcrumb,
  kicker,
  title,
  description,
  actions,
  meta,
  compact = false,
  titleAs = 'h1',
}: PageHeaderProps) {
  const Title = titleAs

  return (
    <header className={`${styles.header} ${compact ? styles.compact : ''}`}>
      <div className={styles.copy}>
        {breadcrumb ? <div className={styles.breadcrumb}>{breadcrumb}</div> : null}
        {kicker ? <span className="ds-kicker">{kicker}</span> : null}
        <Title className={styles.title}>{title}</Title>
        {description ? <p className={styles.description}>{description}</p> : null}
        {meta ? <div className={styles.meta}>{meta}</div> : null}
      </div>
      {actions ? <div className={styles.actions}>{actions}</div> : null}
    </header>
  )
}
