import { useState, type FormEvent } from 'react'
import { Modal } from '../../components/Modal'
import { SelectField, TextAreaField, TextField } from '../../components/fields'
import { ApiError } from '../../lib/api'
import { useAuth } from '../auth/useAuth'
import type { Category } from '../categories/api'
import { createProduct, updateProduct, type Product } from './api'

interface ProductFormDialogProps {
  /** Sin producto = crear; con producto = editar. */
  product?: Product
  categories: Category[]
  onClose: () => void
  onSaved: () => void
}

/** Acepta "12500", "12500.5" y "12500,5". Devuelve null si no es un número. */
function parsePrice(raw: string): number | null {
  const normalized = raw.trim().replace(',', '.')
  if (normalized === '') return null
  const value = Number(normalized)
  return Number.isFinite(value) ? value : null
}

const emptyToNull = (value: string) => (value.trim() === '' ? null : value.trim())

export function ProductFormDialog({ product, categories, onClose, onSaved }: ProductFormDialogProps) {
  const { token, signOut } = useAuth()
  const [name, setName] = useState(product?.name ?? '')
  const [sku, setSku] = useState(product?.sku ?? '')
  const [price, setPrice] = useState(product ? String(product.price) : '')
  const [barcode, setBarcode] = useState(product?.barcode ?? '')
  const [categoryId, setCategoryId] = useState(product?.categoryId ?? '')
  const [description, setDescription] = useState(product?.description ?? '')
  const [isActive, setIsActive] = useState(product?.isActive ?? true)
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})

  // Solo categorías activas; al editar se conserva la actual aunque esté inactiva para no perderla.
  const options = categories.filter((category) => category.isActive || category.id === product?.categoryId)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!token) return
    setFormError(null)

    const parsedPrice = parsePrice(price)
    if (parsedPrice === null) {
      setFieldErrors({ price: price.trim() === '' ? 'El precio del producto es obligatorio.' : 'Ingresa un precio válido.' })
      return
    }
    setFieldErrors({})
    setSubmitting(true)

    const input = {
      name,
      sku,
      price: parsedPrice,
      description: emptyToNull(description),
      barcode: emptyToNull(barcode),
      categoryId,
    }

    try {
      if (product) await updateProduct(token, product.id, { ...input, isActive })
      else await createProduct(token, input)
      onSaved()
    } catch (error) {
      setSubmitting(false)
      if (!(error instanceof ApiError)) return setFormError('Ocurrió un error inesperado.')

      if (error.status === 401) return signOut()
      if (error.status === 403) return setFormError('No tienes permiso para modificar productos.')
      if (error.status === 409) return setFieldErrors({ sku: error.message })

      const mapped = Object.fromEntries(Object.entries(error.fieldErrors).map(([key, messages]) => [key, messages[0]]))
      if (Object.keys(mapped).length > 0) setFieldErrors(mapped)
      else setFormError(error.message)
    }
  }

  return (
    <Modal title={product ? 'Editar producto' : 'Nuevo producto'} onClose={onClose}>
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        {formError && (
          <div role="alert" className="rounded-lg border border-danger/30 bg-danger-tint px-3.5 py-3 text-sm text-danger">
            {formError}
          </div>
        )}

        <TextField label="Nombre" value={name} onChange={(e) => setName(e.target.value)} error={fieldErrors.name} disabled={submitting} autoFocus />

        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="SKU" value={sku} onChange={(e) => setSku(e.target.value)} error={fieldErrors.sku} disabled={submitting} />
          <TextField
            label="Precio"
            inputMode="decimal"
            placeholder="0"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            error={fieldErrors.price}
            disabled={submitting}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <SelectField label="Categoría" value={categoryId} onChange={(e) => setCategoryId(e.target.value)} error={fieldErrors.categoryId} disabled={submitting}>
            <option value="">Seleccionar…</option>
            {options.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
                {category.isActive ? '' : ' (inactiva)'}
              </option>
            ))}
          </SelectField>
          <TextField label="Código de barras" value={barcode} onChange={(e) => setBarcode(e.target.value)} error={fieldErrors.barcode} disabled={submitting} />
        </div>

        <TextAreaField label="Descripción" value={description} onChange={(e) => setDescription(e.target.value)} error={fieldErrors.description} disabled={submitting} />

        {product && (
          <label className="flex items-center gap-2.5 text-[15px]">
            <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} disabled={submitting} className="size-[18px] accent-brand" />
            Producto activo
          </label>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="h-11 cursor-pointer rounded-lg border border-line bg-white px-4 font-medium hover:bg-surface disabled:opacity-60"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="h-11 cursor-pointer rounded-lg bg-brand px-5 font-semibold text-white hover:bg-brand-dark disabled:cursor-wait disabled:opacity-70"
          >
            {submitting ? 'Guardando…' : 'Guardar'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
