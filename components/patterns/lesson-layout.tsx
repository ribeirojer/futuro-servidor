import type { ReactNode } from 'react'
import styles from './lesson-layout.module.css'

export type LessonStatus = 'not-started' | 'in-progress' | 'completed' | 'locked' | 'unavailable'

const statusMeta: Record<
  LessonStatus,
  { label: string; tone: 'accent' | 'success' | 'warning' | 'neutral' }
> = {
  'not-started': { label: 'Não iniciada', tone: 'neutral' },
  'in-progress': { label: 'Em andamento', tone: 'accent' },
  completed: { label: 'Concluída', tone: 'success' },
  locked: { label: 'Bloqueada', tone: 'warning' },
  unavailable: { label: 'Indisponível', tone: 'neutral' },
}

export type LessonLayoutProps = {
  breadcrumb?: ReactNode
  title: string
  subtitle?: string
  description?: string
  status?: LessonStatus
  meta?: ReactNode
  player: ReactNode
  tabs?: ReactNode
  materials?: ReactNode
  navigation?: ReactNode
  curriculum: ReactNode
  progress?: ReactNode
  titleAs?: 'h1' | 'h2'
}

/**
 * LessonLayout owns structure, not player behavior. Lesson state, progress
 * semantics and next/previous rules must be decided by the lesson page and
 * passed in through `status`, `progress` and `navigation`.
 */
export function LessonLayout({
  breadcrumb,
  title,
  subtitle,
  description,
  status,
  meta,
  player,
  tabs,
  materials,
  navigation,
  curriculum,
  progress,
  titleAs = 'h1',
}: LessonLayoutProps) {
  const Title = titleAs
  const statusInfo = status ? statusMeta[status] : null

  return (
    <div className={styles.layout} data-status={status}>
      <div className={styles.main}>
        {breadcrumb ? <div className={styles.breadcrumb}>{breadcrumb}</div> : null}
        <header className={styles.heading}>
          <div className={styles.headingRow}>
            <Title className={styles.title}>{title}</Title>
            {statusInfo ? (
              <span className={`ds-badge ds-badge--${statusInfo.tone}`}>{statusInfo.label}</span>
            ) : null}
            {meta ? <span className={styles.headingMeta}>{meta}</span> : null}
          </div>
          {subtitle ? <p className={styles.subtitle}>{subtitle}</p> : null}
          {description ? <p className={styles.description}>{description}</p> : null}
        </header>
        <div className={styles.player}>{player}</div>
        {tabs ? <div className={styles.tabs}>{tabs}</div> : null}
        {materials ? <div className={styles.materials}>{materials}</div> : null}
        {navigation ? (
          <nav className={styles.navigation} aria-label="Navegação da aula">
            {navigation}
          </nav>
        ) : null}
      </div>
      <aside className={styles.aside}>
        {progress ? <div className={styles.progress}>{progress}</div> : null}
        <div className={styles.curriculum}>{curriculum}</div>
      </aside>
    </div>
  )
}
