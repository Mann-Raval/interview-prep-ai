import React, { useEffect, useRef } from 'react'
import { Button } from './Button'

/*
 * Confirm dialog built on the native <dialog> element:
 * focus trapping, Esc to close and the dimmed backdrop come from the browser.
 * Save as: frontend/src/components/ui/ConfirmDialog.jsx
 */
export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  busy = false,
  onConfirm,
  onCancel,
}) {
  const ref = useRef(null)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      data-lenis-prevent
      onCancel={(e) => {
        e.preventDefault() // Esc
        if (!busy) onCancel()
      }}
      onClick={(e) => {
        if (e.target === ref.current && !busy) onCancel() // click on the dimmed backdrop
      }}
      className="card m-auto p-0 w-[calc(100%-2rem)] max-w-sm text-[var(--text-primary)] backdrop:bg-black/50 backdrop:backdrop-blur-sm"
    >
      <div className="p-6">
        <h2 className="font-display text-lg font-semibold">{title}</h2>
        <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">{message}</p>
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="secondary" onClick={onCancel} disabled={busy}>
            Cancel
          </Button>
          <Button variant="danger" onClick={onConfirm} disabled={busy}>
            {busy ? 'Deleting…' : confirmLabel}
          </Button>
        </div>
      </div>
    </dialog>
  )
}
