'use client'

import { useEffect } from 'react'

export function FaqHash() {
  useEffect(() => {
    function openFromHash() {
      let id: string

      try {
        id = decodeURIComponent(window.location.hash.slice(1))
      } catch {
        return
      }

      if (!id) return

      const target = document.getElementById(id)

      if (target instanceof HTMLDetailsElement) {
        target.open = true
        target.scrollIntoView({ block: 'start' })
      }
    }

    openFromHash()
    window.addEventListener('hashchange', openFromHash)

    return () => window.removeEventListener('hashchange', openFromHash)
  }, [])

  return null
}
