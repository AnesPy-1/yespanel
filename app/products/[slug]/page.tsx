import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ChevronLeft, Star, ShieldCheck, Zap, Headphones } from 'lucide-react'
import { ProductForm } from '@/components/products/product-form'
import { BrandIcon } from '@/components/ui/brand-icon'
import { GlowBackground } from '@/components/ui/glow-background'
import { ArtworkImage } from '@/components/ui/artwork-image'
import { getCatalogCategories, getCatalogProduct, getCatalogProducts } from '@/lib/catalog'
import { getProductArtwork } from '@/lib/artwork'
import { toPersianDigits } from '@/lib/products'

export async function generateStaticParams() {
  const products = await getCatalogProducts()
  return products.map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const product = await getCatalogProduct(slug)
  if (!product) return { title: 'محصول یافت نشد | Yespanel' }
  return { title: `${product.name} | Yespanel`, description: product.description }
}

const guarantees = [
  { icon: ShieldCheck, label: 'ضمانت اصالت', color: '#22C55E' },
  { icon: Zap, label: 'فعال‌سازی خودکار', color: '#F59E0B' },
  { icon: Headphones, label: 'پشتیبانی ۲۴/۷', color: '#3B82F6' },
]

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const [product, categories] = await Promise.all([getCatalogProduct(slug), getCatalogCategories()])
  if (!product) notFound()

  const category = categories.find((c) => c.id === product.category)

  return (
    <div className="relative px-4 py-10 sm:px-6 lg:px-8">
      <GlowBackground />
      <div className="mx-auto max-w-6xl">
        <nav className="mb-6 flex items-center gap-1.5 text-sm text-muted-foreground">
          <Link href="/products" className="transition-colors hover:text-foreground">
            محصولات
          </Link>
          <ChevronLeft className="size-4" />
          <Link
            href="/products"
            className="transition-colors hover:text-foreground"
          >
            {category?.name}
          </Link>
          <ChevronLeft className="size-4" />
          <span className="text-foreground">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          <div>
            <div className="glass relative overflow-hidden rounded-3xl">
              <div className="relative aspect-[5/4] w-full">
                <ArtworkImage
                  src={product.image ?? getProductArtwork(product.slug)}
                  alt={product.name}
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-black/0 to-transparent" />
                <div className="absolute left-4 top-4 flex items-center gap-2 rounded-full bg-black/30 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-md">
                  <Star className="size-3.5 fill-warning text-warning" />
                  {toPersianDigits(product.rating)}
                </div>
                <div className="absolute right-4 top-4 rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-md">
                  {category?.name}
                </div>
                <div className="absolute bottom-4 left-4 rounded-2xl bg-black/30 px-4 py-2 backdrop-blur-md">
                  <p className="text-[11px] text-white/70">تحویل</p>
                  <p className="text-sm font-semibold text-white">{product.delivery}</p>
                </div>
                <div className="absolute bottom-4 right-4">
                  <span className="brand-gradient inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium text-white shadow-lg shadow-black/20">
                    <BrandIcon name={product.icon} className="size-4 rounded-full border-0 bg-transparent" />
                    {product.tagline}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div>
              <p className="text-sm font-medium text-primary">{category?.name}</p>
              <h1 className="mt-2 text-3xl font-black sm:text-4xl">{product.name}</h1>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{product.description}</p>
            </div>

            <ProductForm product={product} />
          </div>
        </div>
      </div>
    </div>
  )
}
