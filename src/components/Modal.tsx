import { useEffect } from 'react'

type Props = {
  open: boolean
  title: string
  onClose: () => void
  children: React.ReactNode
  footer?: React.ReactNode
}

export default function Modal({ open, title, onClose, children, footer }: Props) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    if (open) window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      className="modalOverlay"
      role="dialog"
      aria-modal="true"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="card modalCard">
        <div className="cardHeader modalHeader">
          <div>
            <h2 className="modalTitle">{title}</h2>
            <p className="modalSubtitle">Esc = cerrar. Click fuera = cerrar.</p>
          </div>

          <button className="btn ghost modalClose" onClick={onClose} aria-label="Cerrar">
            ✕
          </button>
        </div>

        <div className="cardBody modalBody">{children}</div>

        {footer ? (
          <div className="cardBody modalFooter">
            {footer}
          </div>
        ) : null}
      </div>
    </div>
  )
}
