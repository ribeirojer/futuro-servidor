'use client'

import { useState } from 'react'
import { Trash2 } from 'lucide-react'
import { ConfirmDialog } from '@/components/patterns/confirm-dialog'

export function ConfirmDemo() {
  const [open, setOpen] = useState(false)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 12 }}>
      <button type="button" className="ds-button ds-button--danger" onClick={() => setOpen(true)}>
        <Trash2 size={15} aria-hidden="true" /> Excluir curso
      </button>
      <span className="ds-hint">Abre um diálogo com consequência explícita e ação destrutiva.</span>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title="Excluir este curso?"
        description="As aulas, PDFs e o progresso dos alunos serão removidos. Esta ação não pode ser desfeita."
        confirmLabel="Excluir curso"
        cancelLabel="Cancelar"
        tone="danger"
        onConfirm={() => undefined}
      />
    </div>
  )
}
