'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import styles from './emails.module.css'

export function EmailPreview({ html, title }: { html: string; title: string }) {
  const frameRef = useRef<HTMLIFrameElement>(null)
  const [height, setHeight] = useState(900)

  const measure = useCallback(() => {
    const doc = frameRef.current?.contentDocument
    if (!doc) return

    const nextHeight = Math.ceil(doc.body.scrollHeight)
    if (nextHeight > 0) setHeight(nextHeight)
  }, [])

  useEffect(() => {
    const doc = frameRef.current?.contentDocument
    if (!doc) return

    measure()

    const observer = new ResizeObserver(measure)
    observer.observe(doc.body)
    window.addEventListener('resize', measure)

    const timer = window.setTimeout(measure, 300)

    return () => {
      window.clearTimeout(timer)
      observer.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [measure])

  return (
    <iframe
      ref={frameRef}
      className={styles.frame}
      srcDoc={html}
      title={title}
      sandbox="allow-same-origin"
      style={{ height }}
      onLoad={measure}
    />
  )
}
