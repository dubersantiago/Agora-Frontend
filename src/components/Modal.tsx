import { useEffect, useId, useRef, type ReactNode } from 'react'

interface ModalProps {
  title: string
  onClose: () => void
  children: ReactNode
}

/** Diálogo modal nativo (<dialog>): maneja foco, Escape y fondo bloqueado. Se monta solo mientras está abierto. */
export function Modal({ title, onClose, children }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = ref.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [])

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(event) => {
        // Clic en el fondo (fuera del contenido) cierra.
        if (event.target === event.currentTarget) onClose()
      }}
      className="m-auto w-[calc(100%-32px)] max-w-lg rounded-xl border border-line bg-white p-0 text-ink shadow-xl backdrop:bg-black/40"
    >
      <div className="flex flex-col gap-5 p-6">
        <h2 id={titleId} className="m-0 text-xl font-bold tracking-tight">
          {title}
        </h2>
        {children}
      </div>
    </dialog>
  )
}
