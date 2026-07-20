import type { Product } from '@/lib/products'

export function getProductChoicePrice(product: Product): number | null {
  if (product.options?.length) {
    return product.options.find((option) => option.isActive !== false)?.finalPrice ?? product.options.find((option) => option.isActive !== false)?.basePrice ?? null
  }
  return product.choices?.[0]?.price ?? product.plans?.[0]?.price ?? null
}

export function getProductSalePrice(product: Product): number | null {
  return product.salePrice ?? product.fromPrice ?? getProductChoicePrice(product)
}

export function getProductCardBadges(product: Product): string[] {
  const planBadges = [...(product.plans ?? []), ...(product.choices ?? [])]
    .map((choice) => choice.badge)
    .filter((badge): badge is string => Boolean(badge))

  return [...new Set([...(product.badges ?? []), ...(product.popular ? ['پرفروش'] : []), ...planBadges])].slice(0, 3)
}

export function getProductCardFeatures(product: Product): string[] {
  if (product.features?.length) return product.features.slice(0, 3)

  return product.description
    .split(/[.!?،,\n]/)
    .map((part) => part.trim())
    .filter(Boolean)
    .slice(0, 3)
}

export function getFeaturedProductPrice(product: Product): number {
  return getProductSalePrice(product) ?? getProductChoicePrice(product) ?? product.fromPrice
}

export function getSelectedOptionPrice(basePrice: number, finalPrice?: number | null) {
  return finalPrice ?? basePrice
}
