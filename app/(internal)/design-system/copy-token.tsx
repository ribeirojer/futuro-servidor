'use client'

import { useState } from 'react'

export function CopyToken({ value, label }: { value: string; label?: string }) {
  const [copied, setCopied] = useState(false)

  async function copy() {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1200)
    } catch {
      setCopied(false)
    }
  }

  return (
    <button
      type="button"
      className="ds-copy"
      data-copied={copied}
      onClick={copy}
      title={`Copiar ${value}`}
      aria-live="polite"
    >
      {copied ? 'Copiado!' : label ?? value}
    </button>
  )
}
