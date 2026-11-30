'use client'

import { useRef, useState } from 'react'
import type { ButtonHTMLAttributes } from 'react'
import { ConfirmDialog } from '@/components/patterns/confirm-dialog'

export function ConfirmButton({
  title = 'Confirmar esta ação?',
  message,
  tone = 'danger',
  children,
  onClick,
  ...props
}: {
  title?: string
  message: string
  tone?: 'default' | 'danger'
} & ButtonHTMLAttributes<HTMLButtonElement>) {
  const [open, setOpen] = useState(false)
  const buttonRef = useRef<HTMLButtonElement>(null)

  return (
    <>
      <button
        {...props}
        ref={buttonRef}
        onClick={(event) => {
          onClick?.(event)
          if (event.defaultPrevented) return
          event.preventDefault()
          setOpen(true)
        }}
      >
        {children}
      </button>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title={title}
        description={message}
        confirmLabel="Confirmar"
        cancelLabel="Cancelar"
        tone={tone}
        onConfirm={() => buttonRef.current?.form?.requestSubmit()}
      />
    </>
  )
}
