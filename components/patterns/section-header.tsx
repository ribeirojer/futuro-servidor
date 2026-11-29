import type { ReactNode } from 'react'
import styles from './section-header.module.css'

export type SectionHeaderProps = {
  kicker?: string
  title: string
  description?: string
  action?: ReactNode
  meta?: ReactNode
  level?: 2 | 3
}

/**
 * SectionHeader separates blocks inside one page. `action` is a reading
 * action, not a sales CTA. `meta` carries counts, filters or status.
 */
export function SectionHeader({
  kicker,
  title,
  description,
  action,
  meta,
  level = 2,
}: SectionHeaderProps) {
  const Title = level === 3 ? 'h3' : 'h2'

  return (
    <div className={styles.header}>
      <div className={styles.copy}>
        {kicker ? <span className="ds-kicker">{kicker}</span> : null}
        <Title className={styles.title}>{title}</Title>
        {description ? <p className={styles.description}>{description}</p> : null}
      </div>
      {action || meta ? (
        <div className={styles.trailing}>
          {meta ? <div className={styles.meta}>{meta}</div> : null}
          {action ? <div className={styles.action}>{action}</div> : null}
        </div>
      ) : null}
    </div>
  )
}
