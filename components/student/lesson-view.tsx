'use client'

import Link from 'next/link'
import { useState } from 'react'
import { ArrowLeft, ArrowRight, Download, FileText } from 'lucide-react'
import { LessonLayout } from '@/components/patterns/lesson-layout'
import { formatDuration } from '@/lib/format'
import { LessonPlayer } from './lesson-player'
import styles from './lesson-view.module.css'

export type LessonViewModule = {
  id: string
  title: string
  lessons: Array<{
    id: string
    title: string
    order_index: number
    published_at: string | null
  }> | null
}

type LessonViewProps = {
  course: { id: string; title: string }
  moduleTitle: string
  lessonNumber: number
  lesson: {
    id: string
    title: string
    description: string | null
    durationSeconds: number
    streamUid: string | null
    isFree: boolean
  }
  materials: Array<{ id: string; title: string; url: string }>
  initialProgress: { positionSeconds: number; completed: boolean }
  previousLesson: { id: string; title: string } | null
  nextLesson: { id: string; title: string } | null
  modules: LessonViewModule[]
  hasAccess: boolean
  streamConfigured: boolean
}

export function LessonView({
  course,
  moduleTitle,
  lessonNumber,
  lesson,
  materials,
  initialProgress,
  previousLesson,
  nextLesson,
  modules,
  hasAccess,
  streamConfigured,
}: LessonViewProps) {
  const [position, setPosition] = useState(initialProgress.positionSeconds)
  const [completed, setCompleted] = useState(initialProgress.completed)

  const flatLessons = modules
    .flatMap((module) =>
      (module.lessons ?? [])
        .filter((item) => item.published_at)
        .sort((a, b) => a.order_index - b.order_index)
    )
  const currentIndex = flatLessons.findIndex((item) => item.id === lesson.id)
  const coursePercent =
    currentIndex >= 0 && flatLessons.length
      ? Math.round(((currentIndex + 1) / flatLessons.length) * 100)
      : 0
  const status = completed ? 'completed' : position > 0 ? 'in-progress' : 'not-started'

  return (
    <LessonLayout
      breadcrumb={
        <span>
          <Link href={`/app/curso/${course.id}`}>{course.title}</Link>{' '}
          <span aria-hidden="true">/</span> <span>{moduleTitle}</span>
        </span>
      }
      title={lesson.title}
      subtitle={`${moduleTitle} · Aula ${String(lessonNumber).padStart(2, '0')} · ${formatDuration(lesson.durationSeconds)}`}
      description={lesson.description ?? undefined}
      status={status}
      meta={lesson.isFree ? <span className="ds-badge ds-badge--success">Aula gratuita</span> : null}
      player={
        <LessonPlayer
          lessonId={lesson.id}
          title={lesson.title}
          durationSeconds={lesson.durationSeconds}
          initialPosition={initialProgress.positionSeconds}
          initialCompleted={initialProgress.completed}
          streamUid={lesson.streamUid}
          hasAccess={hasAccess}
          streamConfigured={streamConfigured}
          onProgressChange={(nextPosition, nextCompleted) => {
            setPosition(nextPosition)
            if (nextCompleted) setCompleted(true)
          }}
        />
      }
      materials={
        materials.length ? (
          <section className={styles.materials} aria-labelledby="materiais-title">
            <h2 id="materiais-title" className={styles.materialsTitle}>
              <FileText size={15} aria-hidden="true" /> Materiais da aula
            </h2>
            <div className={styles.materialList}>
              {materials.map((material) => (
                <a
                  key={material.id}
                  href={material.url}
                  target="_blank"
                  rel="noreferrer"
                  className={styles.materialLink}
                >
                  <Download size={14} aria-hidden="true" /> {material.title}
                </a>
              ))}
            </div>
          </section>
        ) : null
      }
      navigation={
        <>
          {previousLesson ? (
            <Link
              href={`/app/curso/${course.id}/aula/${previousLesson.id}`}
              className={styles.navLink}
            >
              <span className={styles.navLabel}>
                <ArrowLeft size={11} aria-hidden="true" /> Aula anterior
              </span>
              <span className={styles.navTitle}>{previousLesson.title}</span>
            </Link>
          ) : (
            <span className={styles.navEmpty} />
          )}
          {nextLesson ? (
            <Link
              href={`/app/curso/${course.id}/aula/${nextLesson.id}`}
              className={`${styles.navLink} ${styles.navNext}`}
            >
              <span className={styles.navLabel}>
                Próxima aula <ArrowRight size={11} aria-hidden="true" />
              </span>
              <span className={styles.navTitle}>{nextLesson.title}</span>
            </Link>
          ) : (
            <span className={styles.navEmpty} />
          )}
        </>
      }
      progress={
        <div>
          <span className="ds-kicker">Progresso do curso</span>
          <div className="ds-progress" style={{ marginTop: 10 }}>
            <span style={{ width: `${coursePercent}%` }} />
          </div>
          <p className="ds-hint" style={{ marginTop: 8 }}>
            Aula {Math.max(1, currentIndex + 1)} de {flatLessons.length}
          </p>
        </div>
      }
      curriculum={
        <div className={styles.curriculum}>
          {modules.map((module) => {
            const lessons = (module.lessons ?? [])
              .filter((item) => item.published_at)
              .sort((a, b) => a.order_index - b.order_index)

            if (!lessons.length) return null

            return (
              <div key={module.id} className={styles.module}>
                <span className={styles.moduleTitle}>{module.title}</span>
                <ul className={styles.lessonList}>
                  {lessons.map((item, index) => {
                    const current = item.id === lesson.id

                    return (
                      <li key={item.id}>
                        <Link
                          href={`/app/curso/${course.id}/aula/${item.id}`}
                          className={`${styles.lessonLink} ${current ? styles.current : ''}`}
                          aria-current={current ? 'page' : undefined}
                        >
                          <span className={styles.lessonIndex} aria-hidden="true">
                            {String(index + 1).padStart(2, '0')}
                          </span>
                          <span>{item.title}</span>
                        </Link>
                      </li>
                    )
                  })}
                </ul>
              </div>
            )
          })}
        </div>
      }
    />
  )
}
