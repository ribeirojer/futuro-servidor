import type { ReactNode } from 'react'
import styles from './section-header.module.css'

export type SectionHeaderProps = {
  kicker?: string
  title: string
  description?: string
  action?: ReactNode
  level?: 2 | 3
}

export function SectionHeader({
  kicker,
  title,
  description,
  action,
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
      {action ? <div className={styles.action}>{action}</div> : null}
    </div>
  )
}
