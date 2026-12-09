import { request } from '../../lib/api'

export interface Product {
  id: string
  name: string
  sku: string
  price: number
  description: string | null
  barcode: string | null
  categoryId: string
  isActive: boolean
}

export interface ProductInput {
  name: string
  sku: string
  price: number
  description: string | null
  barcode: string | null
  categoryId: string
}

export const listProducts = (signal?: AbortSignal) => request<Product[]>('/api/products', { signal })

export const createProduct = (token: string, input: ProductInput) =>
  request<Product>('/api/products', { method: 'POST', body: input, token })

export const updateProduct = (token: string, id: string, input: ProductInput & { isActive: boolean }) =>
  request<Product>(`/api/products/${id}`, { method: 'PUT', body: input, token })

export const deleteProduct = (token: string, id: string) =>
  request<void>(`/api/products/${id}`, { method: 'DELETE', token })
