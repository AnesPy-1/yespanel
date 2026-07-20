'use client'

import { useDeferredValue, useMemo, useState } from 'react'
import { Search, SlidersHorizontal, PackageX } from 'lucide-react'
import { ProductCard } from '@/components/product-card'
import { Input } from '@/components/ui/field'
import { cn } from '@/lib/utils'
import type { Category, CategoryId, Product } from '@/lib/products'

type Filter = 'all' | CategoryId

export function ProductsBrowser({
  initialCategory,
  products,
  categories,
}: {
  initialCategory?: Filter
  products: Product[]
  categories: Category[]
}) {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<Filter>(initialCategory ?? 'all')
  const deferredQuery = useDeferredValue(query)

  const filtered = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase()
    return products.filter((product) => {
      const matchCat = filter === 'all' || product.category === filter
      const matchQuery =
        !q ||
        product.name.toLowerCase().includes(q) ||
        product.brand.toLowerCase().includes(q) ||
        product.tagline.toLowerCase().includes(q)
      return matchCat && matchQuery
    })
  }, [deferredQuery, filter, products])

  const tabs = useMemo(
    () => [{ id: 'all', label: 'همه' } as const, ...categories.map((category) => ({ id: category.id as Filter, label: category.name }))],
    [categories],
  )

  return (
    <div>
      <div className="glass sticky top-16 z-30 mb-8 flex flex-col gap-4 rounded-2xl p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute right-3.5 top-1/2 size-4.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="جستجوی محصول..."
            className="pr-11"
            aria-label="جستجو"
          />
        </div>
        <div className="no-scrollbar flex items-center gap-2 overflow-x-auto">
          <SlidersHorizontal className="hidden size-4 shrink-0 text-muted-foreground sm:block" />
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id)}
              className={cn(
                'shrink-0 rounded-xl px-4 py-2 text-sm font-medium transition-colors',
                filter === tab.id
                  ? 'brand-gradient text-white shadow-sm'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((product) => (
            <div key={product.slug} className="h-full">
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      ) : (
        <div className="glass flex flex-col items-center gap-3 rounded-2xl py-20 text-center">
          <PackageX className="size-12 text-muted-foreground" />
          <p className="text-lg font-semibold">محصولی یافت نشد</p>
          <p className="text-sm text-muted-foreground">عبارت جستجو یا فیلتر را تغییر دهید.</p>
        </div>
      )}
    </div>
  )
}
