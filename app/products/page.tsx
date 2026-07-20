import { ProductsBrowser } from '@/components/products/products-browser'
import { GlowBackground } from '@/components/ui/glow-background'
import { getCatalogCategories, getCatalogProducts } from '@/lib/catalog'

export const metadata = {
  title: 'محصولات | Yespanel',
  description: 'مشاهده و خرید اشتراک‌های دیجیتال تلگرام، هوش مصنوعی و موسیقی.',
}

export default async function ProductsPage() {
  const [products, categories] = await Promise.all([getCatalogProducts(), getCatalogCategories()])

  return (
    <div className="relative px-4 py-14 sm:px-6 lg:px-8">
      <GlowBackground />
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 text-center">
          <span className="text-sm font-medium text-primary">فروشگاه</span>
          <h1 className="mt-2 text-balance text-4xl font-black sm:text-5xl">همه محصولات</h1>
          <p className="mx-auto mt-3 max-w-lg text-pretty text-muted-foreground">
            سرویس دلخواه خود را انتخاب کنید؛ همه با تحویل آنی و پشتیبانی ۲۴ ساعته.
          </p>
        </div>
        <ProductsBrowser initialCategory="all" products={products} categories={categories} />
      </div>
    </div>
  )
}
