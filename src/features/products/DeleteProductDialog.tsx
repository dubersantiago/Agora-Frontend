import { useState } from 'react'
import { Modal } from '../../components/Modal'
import { ApiError } from '../../lib/api'
import { useAuth } from '../auth/useAuth'
import { deleteProduct, type Product } from './api'

interface DeleteProductDialogProps {
  product: Product
  onClose: () => void
  onDeleted: () => void
}

export function DeleteProductDialog({ product, onClose, onDeleted }: DeleteProductDialogProps) {
  const { token, signOut } = useAuth()
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleDelete() {
    if (!token) return
    setSubmitting(true)
    setError(null)
    try {
      await deleteProduct(token, product.id)
      onDeleted()
    } catch (err) {
      setSubmitting(false)
      if (err instanceof ApiError && err.status === 401) return signOut()
      setError(err instanceof ApiError ? err.message : 'Ocurrió un error inesperado.')
    }
  }

  return (
    <Modal title="Eliminar producto" onClose={onClose}>
      <p className="m-0 text-[15px]">
        ¿Eliminar <strong>{product.name}</strong> ({product.sku})? Esta acción no se puede deshacer.
      </p>
      {error && (
        <div role="alert" className="rounded-lg border border-danger/30 bg-danger-tint px-3.5 py-3 text-sm text-danger">
          {error}
        </div>
      )}
      <div className="flex justify-end gap-2">
        <button
          type="button"
          onClick={onClose}
          disabled={submitting}
          className="h-11 cursor-pointer rounded-lg border border-line bg-white px-4 font-medium hover:bg-surface disabled:opacity-60"
        >
          Cancelar
        </button>
        <button
          type="button"
          onClick={handleDelete}
          disabled={submitting}
          className="h-11 cursor-pointer rounded-lg bg-danger px-5 font-semibold text-white hover:bg-red-800 disabled:cursor-wait disabled:opacity-70"
        >
          {submitting ? 'Eliminando…' : 'Eliminar'}
        </button>
      </div>
    </Modal>
  )
}
