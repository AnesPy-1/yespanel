import Link from 'next/link'
import { ArrowLeft, BadgeCheck, Headphones, LockKeyhole, ShieldCheck, type LucideIcon } from 'lucide-react'
import { Hero } from '@/components/home/hero'
import { Stats } from '@/components/home/stats'
import { PopularProducts } from '@/components/home/popular-products'
import { CategoriesSection } from '@/components/home/categories-cta'
import { getCatalogCategories, getCatalogProducts } from '@/lib/catalog'
import type { CategoryId } from '@/lib/products'

type TrustItem = {
  icon: LucideIcon
  title: string
  description: string
  color: string
}

const trustItems: TrustItem[] = [
  {
    icon: ShieldCheck,
    title: 'ضمانت فعال‌سازی',
    description: 'در صورت مشکل، جایگزینی یا بازگشت وجه',
    color: '#34d399',
  },
  {
    icon: Headphones,
    title: 'پشتیبانی واقعی',
    description: 'پاسخ‌گویی در تمام ساعات شبانه‌روز',
    color: '#38bdf8',
  },
  {
    icon: LockKeyhole,
    title: 'پرداخت امن',
    description: 'پردازش امن و قابل پیگیری سفارش‌ها',
    color: '#60a5fa',
  },
  {
    icon: BadgeCheck,
    title: 'بهترین قیمت',
    description: 'قیمت رقابتی همراه با تجربه خرید ساده',
    color: '#f59e0b',
  },
]

function SectionHeading({
  eyebrow,
  title,
  description,
  href,
}: {
  eyebrow?: string
  title: string
  description?: string
  href?: string
}) {
  return (
    <div className="flex items-end justify-between gap-4">
      <div className="max-w-2xl">
        {eyebrow ? <p className="text-sm font-medium text-[#7ea2ff]">{eyebrow}</p> : null}
        <h2 className="mt-2 text-balance text-2xl font-black tracking-[-0.03em] text-white sm:text-3xl">{title}</h2>
        {description ? <p className="mt-2 text-sm leading-7 text-white/60 sm:text-base">{description}</p> : null}
      </div>
      {href ? (
        <Link href={href} className="hidden items-center gap-1.5 text-sm font-medium text-[#7ea2ff] hover:text-white sm:inline-flex">
          مشاهده همه
          <ArrowLeft className="size-4" />
        </Link>
      ) : null}
    </div>
  )
}

export default async function HomePage() {
  const [products, categories] = await Promise.all([getCatalogProducts(), getCatalogCategories()])

  const counts = categories.reduce(
    (acc, category) => {
      acc[category.id as CategoryId] = 0
      return acc
    },
    { telegram: 0, ai: 0, music: 0 } as Record<CategoryId, number>,
  )

  for (const product of products) {
    if (product.category in counts) {
      counts[product.category as CategoryId] += 1
    }
  }

  const featuredProducts = products.filter((product) => product.popular).slice(0, 4)
  const featuredProductsFallback = featuredProducts.length > 0 ? featuredProducts : products.slice(0, 4)

  return (
    <div dir="rtl" className="relative overflow-hidden">
      <Hero />
      <Stats />

      <section className="mx-auto max-w-[1400px] px-4 py-10 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="محصولات"
          title="پرفروش"
          description="محصولات محبوب و آماده خرید را یکجا ببینید."
          href="/products"
        />
        <div className="mt-6">
          <PopularProducts products={featuredProductsFallback} />
        </div>
      </section>

      <section className="mx-auto max-w-[1400px] px-4 py-10 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="دسته‌بندی"
          title="دسته‌بندی محصولات"
          description="ساختار دسته‌ها ساده و خوانا نگه داشته شده تا سریع‌تر به محصول برسید."
          href="/products"
        />
        <div className="mt-6">
          <CategoriesSection categories={categories} counts={counts} />
        </div>
      </section>

      <section className="mx-auto max-w-[1400px] px-4 py-10 pb-14 sm:px-6 lg:px-8">
        <div className="rounded-[30px] border border-white/8 bg-[#0b1020]/95 p-4 shadow-[0_18px_60px_rgba(2,6,23,0.35)] sm:p-5">
          <div className="grid gap-3 md:grid-cols-4">
            {trustItems.map((item) => {
              const Icon = item.icon
              return (
                <div key={item.title} className="flex items-center gap-4 rounded-[24px] px-4 py-4">
                  <span className="flex size-12 items-center justify-center rounded-2xl bg-white/5" style={{ color: item.color }}>
                    <Icon className="size-6" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-white">{item.title}</p>
                    <p className="mt-1 text-xs leading-6 text-white/55">{item.description}</p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>
    </div>
  )
}
