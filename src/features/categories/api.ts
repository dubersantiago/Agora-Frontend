import { request } from '../../lib/api'

export interface Category {
  id: string
  name: string
  description: string | null
  isActive: boolean
}

export const listCategories = (signal?: AbortSignal) =>
  request<Category[]>('/api/categories', { signal })
