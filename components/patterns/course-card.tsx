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
  salary?: string
  metrics?: CourseCardMetric[]
  price: string
  compareAt?: string
  installment?: string
  includes?: string[]
  href?: string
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

/**
 * CourseCard follows three information levels:
 * 1. Decision — status, exam, role.
 * 2. Value — salary, coverage metrics, includes.
 * 3. Purchase — price, installment, CTA.
 *
 * `compact` only keeps levels 1 and 3 plus salary. It is a comparison
 * card, not a smaller landing page.
 */
export function CourseCard({
  course,
  variant = 'default',
  ctaLabel = 'Ver preparatório',
  footerAction,
}: CourseCardProps) {
  const titleId = `course-${course.id}-title`
  const variantClass =
    variant === 'featured' ? styles.featured : variant === 'compact' ? styles.compact : ''
  const showValueDetails = variant !== 'compact'
  const showIncludes = variant === 'featured' && Boolean(course.includes?.length)
  const cta =
    footerAction ??
    (course.href ? (
      <Link href={course.href} className={ctaClasses[variant]}>
        {ctaLabel} <ArrowRight size={14} aria-hidden="true" />
      </Link>
    ) : null)

  return (
    <article
      className={`${styles.card} ${variantClass}`}
      aria-labelledby={titleId}
      data-variant={variant}
    >
      <div className={styles.top}>
        <span className={`ds-badge ${badgeTones[course.statusTone ?? 'accent']}`}>
          {course.status}
        </span>
        <span className={styles.board}>{course.board}</span>
      </div>

      <div>
        {variant !== 'compact' ? <span className={styles.category}>{course.category}</span> : null}
        <h3 id={titleId} className={styles.title}>
          {course.title}
        </h3>
        <p className={styles.role}>{course.role}</p>
      </div>

      {course.salary ? (
        <div className={styles.salary}>
          <span className={styles.salaryLabel}>Remuneração</span>
          <strong className={styles.salaryValue}>{course.salary}</strong>
        </div>
      ) : null}

      {showValueDetails && course.metrics?.length ? (
        <div className={styles.metrics}>
          {course.metrics.map((metric, index) => (
            <span className={styles.metric} key={index}>
              {metric.icon}
              <span>{metric.label}</span>
            </span>
          ))}
        </div>
      ) : null}

      {showIncludes ? (
        <ul className={styles.includes}>
          {course.includes?.map((item) => (
            <li key={item}>
              <Check size={13} aria-hidden="true" /> {item}
            </li>
          ))}
        </ul>
      ) : null}

      <div className={styles.footer}>
        <div className={styles.price}>
          <span>À vista no Pix</span>
          {course.compareAt ? (
            <small className={styles.compareAt}>
              De <s>{course.compareAt}</s>
            </small>
          ) : null}
          <strong>{course.price}</strong>
          {course.installment ? <small>ou {course.installment}</small> : null}
        </div>
        {cta ? <div className={styles.cta}>{cta}</div> : null}
      </div>
    </article>
  )
}
