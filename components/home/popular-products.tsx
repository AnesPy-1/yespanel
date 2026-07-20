import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { ProductCard } from '@/components/product-card'
import { Reveal, StaggerGroup, StaggerItem } from '@/components/ui/reveal'
import type { Product } from '@/lib/products'

export function PopularProducts({ products }: { products: Product[] }) {
  return (
    <section className="px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <Reveal className="mb-10 flex items-end justify-between gap-4">
          <div>
            <span className="text-sm font-medium text-primary">پرفروش</span>
            <h2 className="mt-2 text-balance text-3xl font-bold sm:text-4xl">محصولات محبوب</h2>
            <p className="mt-2 text-muted-foreground">محصولات منتخب و آماده خرید با مسیر ساده و سریع</p>
          </div>
          <Link
            href="/products"
            className="hidden shrink-0 items-center gap-1.5 text-sm font-medium text-primary transition-colors hover:text-primary/80 sm:flex"
          >
            همه محصولات
            <ArrowLeft className="size-4" />
          </Link>
        </Reveal>

        <StaggerGroup className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {products.map((p) => (
            <StaggerItem key={p.slug} className="h-full">
              <ProductCard product={p} />
            </StaggerItem>
          ))}
        </StaggerGroup>
      </div>
    </section>
  )
}
