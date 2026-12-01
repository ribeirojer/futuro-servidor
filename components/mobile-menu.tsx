'use client'

import { useEffect, useRef, type ReactNode } from 'react'

type MobileMenuProps = {
  children: ReactNode
  className?: string
}

export function MobileMenu({ children, className }: MobileMenuProps) {
  const ref = useRef<HTMLDetailsElement>(null)

  useEffect(() => {
    const details = ref.current
    if (!details) return
    const el: HTMLDetailsElement = details

    function onPointerDown(event: PointerEvent) {
      if (el.open && !el.contains(event.target as Node)) {
        el.open = false
      }
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== 'Escape' || !el.open) return
      el.open = false
      el.querySelector('summary')?.focus()
    }

    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [])

  return (
    <details
      ref={ref}
      className={className}
      onClick={(event) => {
        const target = event.target
        if (target instanceof Element && target.closest('a')) {
          ref.current?.removeAttribute('open')
        }
      }}
    >
      {children}
    </details>
  )
}
