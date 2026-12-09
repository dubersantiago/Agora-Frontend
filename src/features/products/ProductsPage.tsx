import { useEffect, useMemo, useState } from 'react'
import { PencilIcon, PlusIcon, SearchIcon, TrashIcon } from '../../components/icons'
import { formatPrice, normalizeText } from '../../lib/format'
import { useAuth } from '../auth/useAuth'
import { ROLES } from '../auth/roles'
import { listCategories, type Category } from '../categories/api'
import { listProducts, type Product } from './api'
import { DeleteProductDialog } from './DeleteProductDialog'
import { ProductFormDialog } from './ProductFormDialog'

const PAGE_SIZE = 10

type StatusFilter = 'all' | 'active' | 'inactive'

type Data =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; products: Product[]; categories: Category[] }

type Dialog = { kind: 'create' } | { kind: 'edit'; product: Product } | { kind: 'delete'; product: Product } | null

const controlClass =
  'h-11 rounded-lg border border-line bg-white px-3 text-[15px] text-ink focus:outline-2 focus:outline-offset-1 focus:outline-brand'

export function ProductsPage() {
  const { user } = useAuth()
  const isAdmin = user?.roles.includes(ROLES.Admin) ?? false

  const [data, setData] = useState<Data>({ status: 'loading' })
  const [reloadKey, setReloadKey] = useState(0)
  const [search, setSearch] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [page, setPage] = useState(1)
  const [dialog, setDialog] = useState<Dialog>(null)

  useEffect(() => {
    const controller = new AbortController()
    Promise.all([listProducts(controller.signal), listCategories(controller.signal)])
      .then(([products, categories]) => setData({ status: 'ready', products, categories }))
      .catch(() => {
        if (!controller.signal.aborted) setData({ status: 'error' })
      })
    return () => controller.abort()
  }, [reloadKey])

  const reload = () => setReloadKey((key) => key + 1)

  const categoryNames = useMemo(
    () => new Map(data.status === 'ready' ? data.categories.map((category) => [category.id, category.name]) : []),
    [data],
  )

  const filtered = useMemo(() => {
    if (data.status !== 'ready') return []
    const query = normalizeText(search.trim())
    return data.products.filter((product) => {
      if (categoryId && product.categoryId !== categoryId) return false
      if (statusFilter === 'active' && !product.isActive) return false
      if (statusFilter === 'inactive' && product.isActive) return false
      if (!query) return true
      return [product.name, product.sku, product.barcode ?? ''].some((text) => normalizeText(text).includes(query))
    })
  }, [data, search, categoryId, statusFilter])

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const currentPage = Math.min(page, pageCount)
  const first = (currentPage - 1) * PAGE_SIZE
  const visible = filtered.slice(first, first + PAGE_SIZE)

  // Cada cambio de filtro vuelve a la primera página.
  const onFilter = <T,>(setter: (value: T) => void) => (value: T) => {
    setter(value)
    setPage(1)
  }

  const columns = isAdmin ? 7 : 6

  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h1 className="m-0 text-[26px] font-bold tracking-tight">Productos</h1>
          <p className="m-0 text-sm text-muted">Catálogo con precio, categoría y estado.</p>
        </div>
        {isAdmin && (
          <button
            type="button"
            onClick={() => setDialog({ kind: 'create' })}
            disabled={data.status !== 'ready'}
            className="flex h-11 cursor-pointer items-center gap-2 rounded-lg bg-brand px-4 font-semibold text-white hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-60"
          >
            <PlusIcon size={18} />
            Nuevo producto
          </button>
        )}
      </header>

      <div className="flex flex-wrap items-center gap-3">
        <label className="flex h-11 flex-[1_1_320px] items-center gap-2.5 rounded-lg border border-line bg-white px-3.5 focus-within:outline-2 focus-within:outline-offset-1 focus-within:outline-brand">
          <SearchIcon size={18} />
          <span className="sr-only">Buscar</span>
          <input
            type="search"
            value={search}
            onChange={(e) => onFilter(setSearch)(e.target.value)}
            placeholder="Buscar por nombre, SKU o código de barras"
            className="min-w-0 flex-1 border-0 bg-transparent text-[15px] outline-none placeholder:text-muted"
          />
        </label>
        <label>
          <span className="sr-only">Categoría</span>
          <select value={categoryId} onChange={(e) => onFilter(setCategoryId)(e.target.value)} className={controlClass}>
            <option value="">Todas las categorías</option>
            {data.status === 'ready' &&
              data.categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
          </select>
        </label>
        <label>
          <span className="sr-only">Estado</span>
          <select
            value={statusFilter}
            onChange={(e) => onFilter(setStatusFilter)(e.target.value as StatusFilter)}
            className={controlClass}
          >
            <option value="all">Todos los estados</option>
            <option value="active">Activos</option>
            <option value="inactive">Inactivos</option>
          </select>
        </label>
      </div>

      <div className="overflow-x-auto rounded-[10px] border border-line bg-white">
        <table className="w-full min-w-[760px] border-collapse text-sm">
          <thead>
            <tr className="bg-surface text-left text-[13px] text-muted">
              <th scope="col" className="px-4 py-3 font-semibold">SKU</th>
              <th scope="col" className="px-4 py-3 font-semibold">Nombre</th>
              <th scope="col" className="px-4 py-3 font-semibold">Categoría</th>
              <th scope="col" className="px-4 py-3 font-semibold">Código de barras</th>
              <th scope="col" className="px-4 py-3 text-right font-semibold">Precio</th>
              <th scope="col" className="px-4 py-3 font-semibold">Estado</th>
              {isAdmin && (
                <th scope="col" className="px-4 py-3">
                  <span className="sr-only">Acciones</span>
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {data.status === 'loading' && (
              <tr>
                <td colSpan={columns} className="px-4 py-10 text-center text-muted" role="status">
                  Cargando productos…
                </td>
              </tr>
            )}
            {data.status === 'error' && (
              <tr>
                <td colSpan={columns} className="px-4 py-10 text-center" role="alert">
                  <p className="m-0 text-danger">No se pudieron cargar los productos.</p>
                  <button
                    type="button"
                    onClick={() => {
                      setData({ status: 'loading' })
                      reload()
                    }}
                    className="mt-3 h-10 cursor-pointer rounded-lg border border-line bg-white px-4 font-medium hover:bg-surface"
                  >
                    Reintentar
                  </button>
                </td>
              </tr>
            )}
            {data.status === 'ready' && visible.length === 0 && (
              <tr>
                <td colSpan={columns} className="px-4 py-10 text-center text-muted">
                  {data.products.length === 0 ? 'Aún no hay productos.' : 'Ningún producto coincide con la búsqueda.'}
                </td>
              </tr>
            )}
            {visible.map((product) => (
              <tr key={product.id} className="border-t border-line">
                <td className="px-4 py-3 whitespace-nowrap text-muted tabular-nums">{product.sku}</td>
                <td className="px-4 py-3 font-semibold">{product.name}</td>
                <td className="px-4 py-3">{categoryNames.get(product.categoryId) ?? '—'}</td>
                <td className="px-4 py-3 text-muted tabular-nums">{product.barcode ?? '—'}</td>
                <td className="px-4 py-3 text-right tabular-nums">{formatPrice(product.price)}</td>
                <td className="px-4 py-3">
                  <span
                    className={`inline-flex rounded-full px-2.5 py-1 text-[13px] ${
                      product.isActive ? 'bg-stone-100 font-medium text-stone-700' : 'bg-amber-100 font-semibold text-amber-900'
                    }`}
                  >
                    {product.isActive ? 'Activo' : 'Inactivo'}
                  </span>
                </td>
                {isAdmin && (
                  <td className="px-2 py-2">
                    <div className="flex justify-end gap-1">
                      <button
                        type="button"
                        aria-label={`Editar ${product.name}`}
                        onClick={() => setDialog({ kind: 'edit', product })}
                        className="flex size-9 cursor-pointer items-center justify-center rounded-lg border-0 bg-transparent text-muted hover:bg-surface hover:text-ink"
                      >
                        <PencilIcon size={18} />
                      </button>
                      <button
                        type="button"
                        aria-label={`Eliminar ${product.name}`}
                        onClick={() => setDialog({ kind: 'delete', product })}
                        className="flex size-9 cursor-pointer items-center justify-center rounded-lg border-0 bg-transparent text-muted hover:bg-danger-tint hover:text-danger"
                      >
                        <TrashIcon size={18} />
                      </button>
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {data.status === 'ready' && filtered.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-muted">
          <span className="tabular-nums">
            Mostrando {first + 1}–{first + visible.length} de {filtered.length} productos
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setPage(currentPage - 1)}
              disabled={currentPage === 1}
              className="h-10 cursor-pointer rounded-lg border border-line bg-white px-3.5 text-ink hover:bg-surface disabled:cursor-not-allowed disabled:text-stone-400 disabled:hover:bg-white"
            >
              Anterior
            </button>
            <button
              type="button"
              onClick={() => setPage(currentPage + 1)}
              disabled={currentPage === pageCount}
              className="h-10 cursor-pointer rounded-lg border border-line bg-white px-3.5 text-ink hover:bg-surface disabled:cursor-not-allowed disabled:text-stone-400 disabled:hover:bg-white"
            >
              Siguiente
            </button>
          </div>
        </div>
      )}

      {data.status === 'ready' && (dialog?.kind === 'create' || dialog?.kind === 'edit') && (
        <ProductFormDialog
          product={dialog.kind === 'edit' ? dialog.product : undefined}
          categories={data.categories}
          onClose={() => setDialog(null)}
          onSaved={() => {
            setDialog(null)
            reload()
          }}
        />
      )}
      {dialog?.kind === 'delete' && (
        <DeleteProductDialog
          product={dialog.product}
          onClose={() => setDialog(null)}
          onDeleted={() => {
            setDialog(null)
            reload()
          }}
        />
      )}
    </div>
  )
}
