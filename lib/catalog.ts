import { cache } from 'react'
import {
  categories as localCategories,
  products as localProducts,
  type Category,
  type CategoryId,
  type Product,
} from '@/lib/products'
import { resolveBackendAssetUrl } from '@/lib/media'

const DEFAULT_API_BASE =
  process.env.NEXT_PUBLIC_BACKEND_API_URL ?? process.env.BACKEND_API_URL ?? 'http://localhost:8000/api/v1'

type BackendCategory = {
  id: string
  slug: CategoryId
  title: string
  icon: string
}

type BackendProduct = {
  id: string
  slug: string
  title: string
  description: string
  price: number
  cover_image?: string | null
  options?: Array<{
    id: string
    label: string
    base_price: number
    final_price?: number | null
    sort_order: number
    is_active: boolean
  }>
  category: BackendCategory
}

function getOptionPrice(option: NonNullable<BackendProduct['options']>[number]) {
  return option.final_price ?? option.base_price
}

function mergeWithLocal(product: BackendProduct): Product {
  const local = localProducts.find((item) => item.slug === product.slug)
  const category = product.category.slug
  const fallbackCategory = localCategories.find((item) => item.id === category)
  const activeOptions = (product.options ?? []).filter((option) => option.is_active)

  return {
    slug: product.slug,
    name: local?.name ?? product.title,
    brand: local?.brand ?? product.category.title,
    category,
    icon: local?.icon ?? fallbackCategory?.icon ?? 'Sparkles',
    color: local?.color ?? '#3B82F6',
    tagline: local?.tagline ?? product.title,
    description: local?.description ?? product.description,
    rating: local?.rating ?? 4.8,
    reviews: local?.reviews ?? 0,
    delivery: local?.delivery ?? 'تحویل فوری',
    fromPrice: activeOptions.length ? Math.min(...activeOptions.map(getOptionPrice)) : product.price,
    popular: local?.popular ?? false,
    image: resolveBackendAssetUrl(product.cover_image) ?? local?.image ?? null,
    options: activeOptions.map((option) => ({
      id: option.id,
      label: option.label,
      basePrice: option.base_price,
      finalPrice: option.final_price,
      sortOrder: option.sort_order,
      isActive: option.is_active,
    })),
    plans: local?.plans ?? [],
    fields: local?.fields ?? [],
    salePrice: local?.salePrice ?? null,
    badges: local?.badges ?? [],
    features: local?.features ?? [],
    choices: local?.choices ?? local?.plans ?? [],
  }
}

function dedupeProducts(products: Product[]) {
  const seen = new Set<string>()
  return products.filter((product) => {
    if (seen.has(product.slug)) return false
    seen.add(product.slug)
    return true
  })
}

function mergeCatalogCategories(backendCategories: BackendCategory[]): Category[] {
  return backendCategories.map((category) => ({
    id: category.slug,
    name: category.title,
    description: '',
    icon: category.icon,
    image: null,
  }))
}

const fetchJSON = cache(async function fetchJSON<T>(path: string): Promise<T | null> {
  try {
    const response = await fetch(`${DEFAULT_API_BASE}${path}`, {
      next: { revalidate: 60 },
      headers: { Accept: 'application/json' },
    })
    if (!response.ok) return null
    return (await response.json()) as T
  } catch {
    return null
  }
})

export const getCatalogCategories = cache(async (): Promise<Category[]> => {
  const data = await fetchJSON<BackendCategory[]>('/categories/')
  if (!data) return localCategories
  return mergeCatalogCategories(data)
})

export const getCatalogProducts = cache(async (): Promise<Product[]> => {
  const data = await fetchJSON<BackendProduct[]>('/products/')
  if (!data) return localProducts
  return dedupeProducts(data.map(mergeWithLocal))
})

export const getCatalogProduct = cache(async (slug: string): Promise<Product | null> => {
  const data = await fetchJSON<BackendProduct>(`/products/${slug}`)
  if (!data) {
    return localProducts.find((product) => product.slug === slug) ?? null
  }
  return mergeWithLocal(data)
})
