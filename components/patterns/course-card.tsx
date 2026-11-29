import type { ReactNode } from 'react'
import Link from 'next/link'
import { ArrowRight, Check } from 'lucide-react'
import styles from './course-card.module.css'

export type CourseCardMetric = {
  icon: ReactNode
  label: ReactNode
}

export type CourseCardData = {
  id: string
  status: string
  statusTone?: 'accent' | 'success' | 'warning' | 'neutral'
  board: string
  category: string
  title: string
  role: string
  salary: string
  metrics: CourseCardMetric[]
  price: string
  installment: string
  includes?: string[]
  href: string
}

export type CourseCardProps = {
  course: CourseCardData
  variant?: 'default' | 'featured' | 'compact'
  ctaLabel?: string
  footerAction?: ReactNode
}

const badgeTones = {
  accent: 'ds-badge--accent',
  success: 'ds-badge--success',
  warning: 'ds-badge--warning',
  neutral: 'ds-badge--neutral',
} as const

const ctaClasses = {
  default: 'ds-button ds-button--secondary',
  featured: 'ds-button ds-button--primary',
  compact: 'ds-button ds-button--secondary ds-button--sm',
} as const

export function CourseCard({
  course,
  variant = 'default',
  ctaLabel = 'Ver preparatório',
  footerAction,
}: CourseCardProps) {
  const titleId = `course-${course.id}-title`
  const variantClass =
    variant === 'featured' ? styles.featured : variant === 'compact' ? styles.compact : ''

  return (
    <article className={`${styles.card} ${variantClass}`} aria-labelledby={titleId}>
      <div className={styles.top}>
        <span className={`ds-badge ${badgeTones[course.statusTone ?? 'accent']}`}>
          {course.status}
        </span>
        <span className={styles.board}>{course.board}</span>
      </div>

      <div>
        <span className={styles.category}>{course.category}</span>
        <h3 id={titleId} className={styles.title}>
          {course.title}
        </h3>
        <p className={styles.role}>{course.role}</p>
      </div>

      <div className={styles.salary}>
        <span className={styles.salaryLabel}>Remuneração</span>
        <strong className={styles.salaryValue}>{course.salary}</strong>
      </div>

      <div className={styles.metrics}>
        {course.metrics.map((metric, index) => (
          <span className={styles.metric} key={index}>
            {metric.icon}
            <span>{metric.label}</span>
          </span>
        ))}
      </div>

      {course.includes?.length ? (
        <ul className={styles.includes}>
          {course.includes.map((item) => (
            <li key={item}>
              <Check size={13} aria-hidden="true" /> {item}
            </li>
          ))}
        </ul>
      ) : null}

      <div className={styles.footer}>
        <div className={styles.price}>
          <span>À vista no Pix</span>
          <strong>{course.price}</strong>
          <small>ou {course.installment}</small>
        </div>
        <div className={styles.cta}>
          {footerAction ?? (
            <Link href={course.href} className={ctaClasses[variant]}>
              {ctaLabel} <ArrowRight size={14} aria-hidden="true" />
            </Link>
          )}
        </div>
      </div>
    </article>
  )
}
