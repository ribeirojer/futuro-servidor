import type { ReactNode } from 'react'
import styles from './lesson-layout.module.css'

export type LessonLayoutProps = {
  breadcrumb?: ReactNode
  title: string
  subtitle?: string
  player: ReactNode
  tabs?: ReactNode
  materials?: ReactNode
  curriculum: ReactNode
  progress?: ReactNode
  titleAs?: 'h1' | 'h2'
}

export function LessonLayout({
  breadcrumb,
  title,
  subtitle,
  player,
  tabs,
  materials,
  curriculum,
  progress,
  titleAs = 'h1',
}: LessonLayoutProps) {
  const Title = titleAs

  return (
    <div className={styles.layout}>
      <div className={styles.main}>
        {breadcrumb ? <div className={styles.breadcrumb}>{breadcrumb}</div> : null}
        <header className={styles.heading}>
          <Title className={styles.title}>{title}</Title>
          {subtitle ? <p className={styles.subtitle}>{subtitle}</p> : null}
        </header>
        <div className={styles.player}>{player}</div>
        {tabs ? <div className={styles.tabs}>{tabs}</div> : null}
        {materials ? <div className={styles.materials}>{materials}</div> : null}
      </div>
      <aside className={styles.aside}>
        {progress ? <div className={styles.progress}>{progress}</div> : null}
        <div className={styles.curriculum}>{curriculum}</div>
      </aside>
    </div>
  )
}
