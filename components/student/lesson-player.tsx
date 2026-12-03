'use client'

import { useEffect, useRef, useState } from 'react'
import { Stream, type StreamPlayerApi } from '@cloudflare/stream-react'
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  PlayCircle,
  Video,
} from 'lucide-react'
import { formatDuration } from '@/lib/format'
import styles from './lesson-player.module.css'

export function LessonPlayer({
  lessonId,
  title,
  durationSeconds,
  initialPosition,
  initialCompleted,
  streamUid,
  hasAccess,
  streamConfigured,
  onProgressChange,
}: {
  lessonId: string
  title: string
  durationSeconds: number
  initialPosition: number
  initialCompleted: boolean
  streamUid: string | null
  hasAccess: boolean
  streamConfigured: boolean
  onProgressChange?: (positionSeconds: number, completed: boolean) => void
}) {
  const [token, setToken] = useState<string | null>(null)
  const [customerCode, setCustomerCode] = useState<string | null>(null)
  const [loading, setLoading] = useState(
    Boolean(streamUid && streamConfigured && hasAccess)
  )
  const [videoError, setVideoError] = useState('')
  const [position, setPosition] = useState(initialPosition)
  const [completed, setCompleted] = useState(initialCompleted)
  const [saving, setSaving] = useState(false)

  const streamRef = useRef<StreamPlayerApi | undefined>(undefined)
  const lastSavedRef = useRef(initialPosition)
  const lastReportedRef = useRef(initialPosition)
  const seekedRef = useRef(false)
  const touchedLessonRef = useRef<string | null>(null)

  useEffect(() => {
    if (!hasAccess || touchedLessonRef.current === lessonId) return
    touchedLessonRef.current = lessonId

    void fetch('/api/progress', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        lessonId,
        positionSeconds: Math.max(0, Math.round(initialPosition)),
        completed: false,
      }),
    }).catch(() => undefined)
  }, [hasAccess, initialPosition, lessonId])

  useEffect(() => {
    if (!streamUid || !streamConfigured || !hasAccess) {
      return
    }

    let cancelled = false

    fetch('/api/video/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ lessonId }),
    })
      .then(async response => {
        const data = await response.json()
        if (!response.ok) {
          throw new Error(data.error ?? 'Não foi possível liberar o vídeo.')
        }
        if (!cancelled) {
          setToken(data.token)
          setCustomerCode(data.customerCode)
        }
      })
      .catch(error => {
        if (!cancelled) {
          setVideoError(
            error instanceof Error ? error.message : 'Não foi possível liberar o vídeo.'
          )
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [hasAccess, lessonId, streamConfigured, streamUid])

  async function persist(nextPosition: number, complete: boolean) {
    setSaving(true)

    try {
      const response = await fetch('/api/progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lessonId,
          positionSeconds: Math.max(0, Math.round(nextPosition)),
          completed: complete,
        }),
      })

      if (!response.ok) return

      if (complete) {
        setCompleted(true)
        setPosition(durationSeconds)
        lastSavedRef.current = durationSeconds
      }

      onProgressChange?.(complete ? durationSeconds : nextPosition, complete)
    } finally {
      setSaving(false)
    }
  }

  function handleTimeUpdate() {
    const current = streamRef.current?.currentTime ?? 0
    setPosition(current)

    if (Math.abs(current - lastReportedRef.current) >= 1) {
      lastReportedRef.current = current
      onProgressChange?.(current, completed)
    }

    if (current - lastSavedRef.current >= 15) {
      lastSavedRef.current = current
      void persist(current, false)
    }
  }

  function handlePause() {
    const current = streamRef.current?.currentTime ?? position
    lastSavedRef.current = current
    void persist(current, false)
  }

  function handleEnded() {
    const current = streamRef.current?.currentTime ?? durationSeconds
    lastSavedRef.current = current
    void persist(current, true)
  }

  function handleLoadedMetaData() {
    if (seekedRef.current || initialPosition < 5) return
    const player = streamRef.current
    if (!player) return

    const target = Math.min(initialPosition, Math.max(0, player.duration - 5))
    player.currentTime = target
    seekedRef.current = true
  }

  function completeManually() {
    const current = streamRef.current?.currentTime ?? position
    void persist(current, true)
  }

  const percent = completed
    ? 100
    : Math.min(
        100,
        Math.max(0, (position / Math.max(durationSeconds, 1)) * 100)
      )
  const canPlayVideo = Boolean(token && customerCode && !videoError)
  const showPlaceholder = !canPlayVideo && !loading

  return (
    <section className={styles.card}>
      <div className={styles.videoFrame}>
        {canPlayVideo && token && customerCode && (
          <Stream
            src={token}
            customerCode={customerCode}
            controls
            responsive
            primaryColor="#f97316"
            letterboxColor="#0b1422"
            title={title}
            streamRef={streamRef}
            onTimeUpdate={handleTimeUpdate}
            onPause={handlePause}
            onEnded={handleEnded}
            onLoadedMetaData={handleLoadedMetaData}
            onError={() => setVideoError('Não foi possível carregar este vídeo.')}
          />
        )}

        {loading && (
          <div className={styles.loading}>
            <Loader2 className={styles.spinner} size={17} /> Liberando vídeo...
          </div>
        )}

        {showPlaceholder && (
          <div className={styles.placeholder}>
            <div className={styles.placeholderIcon}>
              {videoError ? <AlertCircle size={24} /> : streamUid ? <Video size={24} /> : <PlayCircle size={24} />}
            </div>
            <h2 className={styles.placeholderTitle}>
              {videoError
                ? 'Vídeo indisponível'
                : streamUid
                  ? 'Vídeo em configuração'
                  : 'Aula em produção'}
            </h2>
            <p className={styles.placeholderText}>
              {videoError
                ? videoError
                : streamUid
                  ? 'O player será liberado assim que a configuração do Cloudflare Stream estiver concluída.'
                  : 'O conteúdo em vídeo desta aula ainda está sendo produzido. Você pode marcar a aula como concluída para acompanhar seu progresso.'}
            </p>
          </div>
        )}
      </div>

      <div className={styles.progressArea}>
        <div className={styles.progressTrack}>
          <span className={styles.progressFill} style={{ width: `${percent}%` }} />
        </div>
        <div className={styles.footer}>
          <span className={styles.time}>
            <PlayCircle size={12} aria-hidden="true" />{' '}
            <strong>{formatDuration(Math.round(position))}</strong> de{' '}
            {formatDuration(durationSeconds)}
          </span>
          <div className={styles.actions}>
            {saving && <span className={styles.saving}>Salvando...</span>}
            {completed ? (
              <span className={styles.completed}>
                <CheckCircle2 size={14} aria-hidden="true" /> Aula concluída
              </span>
            ) : (
              <button
                type="button"
                className={styles.completeButton}
                onClick={completeManually}
                disabled={saving}
              >
                <CheckCircle2 size={14} aria-hidden="true" /> Marcar como concluída
              </button>
            )}
          </div>
        </div>
      </div>

      {videoError && canPlayVideo && <p className={styles.error}>{videoError}</p>}
    </section>
  )
}
