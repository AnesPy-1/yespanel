'use client'

import Link from 'next/link'
import { motion, type Variants } from 'framer-motion'
import {
  ArrowLeft,
  BadgeCheck,
  Clock3,
  Gem,
  Grid2x2,
  Headphones,
  LockKeyhole,
  MessageCircleMore,
  Music,
  ShieldCheck,
  Sparkles,
  Star,
  BadgeInfo,
  ShoppingCart,
  Send,
  UserRound,
  type LucideIcon,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ArtworkImage } from '@/components/ui/artwork-image'
import { ProductCard } from '@/components/product-card'
import { cn } from '@/lib/utils'
import { toPersianDigits, type Category, type Product } from '@/lib/products'
import { resolveBackendAssetUrl } from '@/lib/media'
import type { BackendSiteSettings } from '@/lib/backend-client'

type SectionProps = {
  products: Product[]
  categories: Category[]
  counts: Record<string, number>
  siteSettings?: BackendSiteSettings | null
}

type FloatingCard = {
  title: string
  subtitle: string
  icon: LucideIcon
  iconClass: string
  className: string
}

const iconMap = {
  Send,
  Sparkles,
  Music,
} as const

const sectionVariants: Variants = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.45,
      ease: 'easeOut',
      staggerChildren: 0.06,
    },
  },
}

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.35, ease: 'easeOut' } },
}

function findProduct(products: Product[], slug: string, fallbackCategory?: string) {
  return (
    products.find((product) => product.slug === slug) ??
    (fallbackCategory ? products.find((product) => product.category === fallbackCategory) : undefined) ??
    products[0]
  )
}

function formatFeatureCount(value: number) {
  return toPersianDigits(value)
}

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
        <h2 className="mt-2 text-balance text-2xl font-black tracking-[-0.03em] text-white sm:text-3xl">
          {title}
        </h2>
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

function FloatingHighlight({ title, subtitle, icon: Icon, iconClass, className }: FloatingCard) {
  return (
    <div
      className={cn(
        'absolute flex w-[170px] items-center gap-3 rounded-[22px] border border-white/10 bg-[#12192e]/90 px-4 py-3 shadow-[0_18px_45px_rgba(2,6,23,0.36)] backdrop-blur-2xl',
        className,
      )}
    >
      <span className={cn('flex size-11 items-center justify-center rounded-2xl bg-white/8', iconClass)}>
        <Icon className="size-5 text-white" />
      </span>
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold text-white">{title}</p>
        <p className="truncate text-[11px] text-white/55">{subtitle}</p>
      </div>
    </div>
  )
}

export function Homepage({ products, categories, counts, siteSettings }: SectionProps) {
  const heroImage = resolveBackendAssetUrl(siteSettings?.hero_banner_image) ?? '/hero/phone.png'

  const telegram = findProduct(products, 'telegram-premium', 'telegram')
  const spotify = findProduct(products, 'spotify-premium', 'music')
  const chatgpt = findProduct(products, 'chatgpt-plus', 'ai')
  const gemini = findProduct(products, 'gemini', 'ai')

  const promoCards = [
    {
      product: products.find((product) => product.slug === 'telegram-premium'),
      title: 'تلگرام پریمیوم',
      subtitle: 'تحویل زیر ۲ دقیقه',
      gradient: 'from-[#1f4fff] via-[#0d49ff] to-[#1437a8]',
      glow: 'shadow-[0_24px_60px_rgba(31,79,255,0.24)]',
      icon: Send,
    },
    {
      product: products.find((product) => product.slug === 'spotify-premium'),
      title: 'Spotify Premium',
      subtitle: 'پلن خانوادگی اقتصادی',
      gradient: 'from-[#15803d] via-[#16a34a] to-[#0f5d2f]',
      glow: 'shadow-[0_24px_60px_rgba(21,128,61,0.24)]',
      icon: Music,
    },
    {
      product: products.find((product) => product.slug === 'chatgpt-plus'),
      title: 'ChatGPT Plus',
      subtitle: 'اکانت اختصاصی و سریع',
      gradient: 'from-[#6c2bd9] via-[#7c3aed] to-[#3b1b80]',
      glow: 'shadow-[0_24px_60px_rgba(124,58,237,0.24)]',
      icon: Sparkles,
    },
  ].filter((card): card is { product: Product; title: string; subtitle: string; gradient: string; glow: string; icon: LucideIcon } => Boolean(card.product))

  const featuredProducts = products.filter((product) => product.popular).slice(0, 4)
  const featuredProductsFallback = featuredProducts.length > 0 ? featuredProducts : products.slice(0, 4)

  const categoriesWithCounts = [
    ...categories.map((category) => ({
      id: category.id,
      name: category.name,
      description: category.description || 'محصولات مرتبط و محبوب',
      icon: iconMap[category.icon as keyof typeof iconMap] ?? Sparkles,
      count: counts[category.id] ?? 0,
      tone:
        category.id === 'telegram'
          ? 'from-sky-500/20 via-sky-500/10 to-transparent'
          : category.id === 'ai'
            ? 'from-violet-500/20 via-violet-500/10 to-transparent'
            : 'from-emerald-500/20 via-emerald-500/10 to-transparent',
    })),
    {
      id: 'virtual',
      name: 'شماره مجازی',
      description: 'شماره‌های آماده و تحویل سریع',
      icon: MessageCircleMore,
      count: 5,
      tone: 'from-indigo-500/20 via-indigo-500/10 to-transparent',
    },
    {
      id: 'more',
      name: 'سایر اشتراک‌ها',
      description: 'دسترسی به همه دسته‌ها',
      icon: Grid2x2,
      count: 12,
      tone: 'from-slate-500/20 via-slate-500/10 to-transparent',
    },
  ]

  const trustItems = [
    {
      icon: ShieldCheck,
      title: 'ضمانت فعال‌سازی',
      description: 'در صورت مشکل، جایگزینی با بازگشت وجه',
      color: '#34d399',
    },
    {
      icon: Headphones,
      title: 'پشتیبانی واقعی',
      description: 'پاسخگویی در تمام ساعات شبانه‌روز',
      color: '#38bdf8',
    },
    {
      icon: LockKeyhole,
      title: 'پرداخت امن',
      description: 'کلید پرداخت با امنیت بالا',
      color: '#60a5fa',
    },
    {
      icon: BadgeCheck,
      title: 'بهترین قیمت',
      description: 'ارزان‌ترین قیمت با اصالت سرویس',
      color: '#f59e0b',
    },
  ]

  return (
    <div dir="rtl" className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute right-0 top-[-8rem] size-[30rem] rounded-full bg-[radial-gradient(circle,rgba(79,124,255,0.18),transparent_68%)] blur-3xl" />
        <div className="absolute left-[-8rem] top-[20rem] size-[26rem] rounded-full bg-[radial-gradient(circle,rgba(124,92,255,0.15),transparent_68%)] blur-3xl" />
      </div>

      <section className="mx-auto max-w-[1400px] px-4 pb-10 pt-8 sm:px-6 lg:px-8">
        <motion.div
          variants={sectionVariants}
          initial="hidden"
          animate="visible"
          className="grid items-center gap-10 lg:grid-cols-[1.02fr_0.98fr] lg:gap-12"
        >
          <motion.div variants={itemVariants} className="order-2 lg:order-1">
            <div className="relative mx-auto aspect-[0.92/1] w-full max-w-[620px] overflow-hidden rounded-[34px] border border-white/8 bg-[#0a0f1f] p-4 shadow-[0_24px_80px_rgba(2,6,23,0.45)] sm:p-6">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(79,124,255,0.22),transparent_38%),radial-gradient(circle_at_20%_20%,rgba(124,92,255,0.14),transparent_26%),linear-gradient(180deg,rgba(255,255,255,0.05),rgba(255,255,255,0))]" />
              <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent" />

              <div className="absolute left-4 top-10 size-11 rounded-full border border-white/12 bg-white/5 shadow-[0_0_0_1px_rgba(79,124,255,0.15)] backdrop-blur-md sm:left-6" />
              <div className="absolute right-8 top-8 size-3 rounded-full bg-[#4f7cff] shadow-[0_0_30px_rgba(79,124,255,0.8)]" />
              <div className="absolute bottom-16 left-8 size-4 rounded-full bg-[#7c5cff] shadow-[0_0_30px_rgba(124,92,255,0.8)]" />

              <div className="relative h-full min-h-[560px] overflow-hidden rounded-[28px] border border-white/8 bg-[#070b18]">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_25%,rgba(255,255,255,0.1),transparent_25%),radial-gradient(circle_at_50%_50%,rgba(79,124,255,0.1),transparent_55%)]" />
                <ArtworkImage
                  src={heroImage}
                  alt="بنر هیرو"
                  className="object-contain object-center opacity-95"
                />

                <FloatingHighlight
                  title={telegram.name}
                  subtitle={telegram.tagline}
                  icon={Send}
                  iconClass="bg-sky-500/20 text-sky-400"
                  className="right-12 top-8 rotate-[2deg] sm:right-14"
                />
                <FloatingHighlight
                  title={chatgpt.name}
                  subtitle="تحویل آنی و فعال‌سازی"
                  icon={Sparkles}
                  iconClass="bg-emerald-500/20 text-emerald-400"
                  className="left-8 top-[7.5rem] rotate-[-3deg] sm:left-12"
                />
                <FloatingHighlight
                  title={spotify.name}
                  subtitle="پلن خانوادگی"
                  icon={Music}
                  iconClass="bg-emerald-500/20 text-emerald-300"
                  className="right-4 top-[16rem] rotate-[4deg] sm:right-8"
                />
                <FloatingHighlight
                  title={gemini.name}
                  subtitle="اکانت اختصاصی"
                  icon={Gem}
                  iconClass="bg-violet-500/20 text-violet-300"
                  className="left-10 bottom-12 rotate-[-2deg] sm:left-14"
                />
                <FloatingHighlight
                  title="شماره مجازی"
                  subtitle="تحویل سریع"
                  icon={MessageCircleMore}
                  iconClass="bg-fuchsia-500/20 text-fuchsia-300"
                  className="right-14 bottom-24 rotate-[3deg] sm:right-16"
                />
              </div>
            </div>
          </motion.div>

          <motion.div variants={itemVariants} className="order-1 lg:order-2">
            <div className="mx-auto max-w-[640px] text-center lg:mr-auto lg:text-right">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/75 backdrop-blur-md">
                <span className="size-2 rounded-full bg-emerald-400 shadow-[0_0_18px_rgba(52,211,153,0.85)]" />
                تحویل آنی و ضمانت فعال‌سازی
              </div>

              <h1 className="mt-6 text-balance text-4xl font-black leading-[1.18] tracking-[-0.04em] text-white sm:text-5xl lg:text-[4.15rem]">
                اشتراک‌های دیجیتال
                <span className="block text-[#8ea7ff]">با تحویل آنی و ضمانت فعال‌سازی</span>
              </h1>

              <p className="mt-6 max-w-[560px] text-pretty text-base leading-8 text-white/68 sm:text-lg lg:mr-0">
                تلگرام پریمیوم، ChatGPT Plus، اسپاتیفای، جمنای و شماره مجازی را با بهترین قیمت و پشتیبانی واقعی تهیه کنید.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row lg:justify-start">
                <Button asChild className="h-14 rounded-2xl bg-[#4f7cff] px-6 text-base font-semibold text-white shadow-[0_18px_40px_rgba(79,124,255,0.28)] hover:bg-[#4069e5]">
                  <Link href="/products" className="inline-flex items-center gap-2">
                    مشاهده محصولات
                    <ArrowLeft className="size-5" />
                  </Link>
                </Button>
                <Button asChild variant="ghost" className="h-14 rounded-2xl border border-white/10 bg-white/4 px-6 text-base font-semibold text-white hover:bg-white/8">
                  <Link href="/support" className="inline-flex items-center gap-2">
                    راهنمای خرید
                    <BadgeInfo className="size-5" />
                  </Link>
                </Button>
              </div>

              <div className="mt-8 grid gap-3 sm:grid-cols-3">
                <div className="rounded-[22px] border border-white/8 bg-white/4 p-4 text-right">
                  <div className="flex items-center gap-2 text-[#4f7cff]">
                    <ShieldCheck className="size-5" />
                    <span className="text-sm font-medium text-white/70">ضمانت فعال‌سازی</span>
                  </div>
                  <p className="mt-2 text-sm text-white/50">جایگزینی یا بازگشت وجه</p>
                </div>
                <div className="rounded-[22px] border border-white/8 bg-white/4 p-4 text-right">
                  <div className="flex items-center gap-2 text-[#60a5fa]">
                    <Headphones className="size-5" />
                    <span className="text-sm font-medium text-white/70">پشتیبانی ۲۴/۷</span>
                  </div>
                  <p className="mt-2 text-sm text-white/50">پاسخگویی واقعی و سریع</p>
                </div>
                <div className="rounded-[22px] border border-white/8 bg-white/4 p-4 text-right">
                  <div className="flex items-center gap-2 text-[#f59e0b]">
                    <Clock3 className="size-5" />
                    <span className="text-sm font-medium text-white/70">تحویل آنی</span>
                  </div>
                  <p className="mt-2 text-sm text-white/50">۱ تا ۵ دقیقه</p>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </section>

      <section className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6 lg:px-8">
        <motion.div
          variants={sectionVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-80px' }}
          className="grid grid-cols-2 gap-4 rounded-[30px] border border-white/8 bg-[#0b1021]/95 p-4 shadow-[0_18px_60px_rgba(2,6,23,0.35)] lg:grid-cols-4 lg:gap-0 lg:p-3"
        >
          {[
            { icon: Star, value: '4.9/5', label: 'رضایت مشتریان', color: '#fbbf24' },
            { icon: ShoppingCart, value: '+12,400', label: 'سفارش موفق', color: '#34d399' },
            { icon: UserRound, value: '+8,200', label: 'مشتری فعال', color: '#4f7cff' },
            { icon: Clock3, value: '1 تا 5 دقیقه', label: 'میانگین تحویل', color: '#8b5cf6' },
          ].map((stat, index) => (
            <motion.div
              key={stat.label}
              variants={itemVariants}
              className={cn(
                'flex flex-col items-center gap-3 rounded-[24px] px-4 py-5 text-center lg:py-8',
                index < 3 ? 'lg:border-l lg:border-white/8' : '',
              )}
            >
              <span className="flex size-12 items-center justify-center rounded-2xl bg-white/4" style={{ color: stat.color }}>
                <stat.icon className="size-6" />
              </span>
              <p className="text-2xl font-black tracking-[-0.03em] text-white sm:text-[2rem]">{stat.value}</p>
              <p className="text-sm text-white/55">{stat.label}</p>
            </motion.div>
          ))}
        </motion.div>
      </section>

      <section className="mx-auto max-w-[1400px] px-4 py-10 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="پیشنهاد ویژه"
          title="سه بنر تبلیغاتی با هویت رنگی مشخص"
          description="بنرها به صورت پویا از محصولات موجود انتخاب می‌شوند و ظاهر آن‌ها برای هر دسته به رنگ برند همان سرویس تنظیم شده است."
        />

        <motion.div
          variants={sectionVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-80px' }}
          className="mt-6 grid gap-4 lg:grid-cols-3"
        >
          {promoCards.map((card) => {
            const Icon = card.icon
            return (
              <motion.div key={card.title} variants={itemVariants} className="h-full">
                <Link
                  href={`/products/${card.product.slug}`}
                  className={cn(
                    'group flex h-full min-h-[210px] flex-col justify-between overflow-hidden rounded-[28px] border border-white/8 p-6 transition-transform hover:-translate-y-1',
                    card.glow,
                    `bg-gradient-to-br ${card.gradient}`,
                  )}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex size-20 items-center justify-center rounded-[28px] bg-white/12 shadow-inner shadow-black/15 backdrop-blur-md">
                      <Icon className="size-10 text-white" />
                    </div>
                    <div className="rounded-full border border-white/12 bg-black/15 px-3 py-1.5 text-xs font-medium text-white/80 backdrop-blur-md">
                      {card.product.delivery}
                    </div>
                  </div>

                  <div className="mt-8">
                    <h3 className="text-2xl font-black text-white">{card.title}</h3>
                    <p className="mt-2 text-sm leading-7 text-white/75">{card.subtitle}</p>
                    <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-black/18 px-3 py-2 text-sm font-medium text-white">
                      <ShoppingCart className="size-4" />
                      مشاهده و خرید
                      <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-0.5" />
                    </div>
                  </div>
                </Link>
              </motion.div>
            )
          })}
        </motion.div>
      </section>

      <section className="mx-auto max-w-[1400px] px-4 py-10 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="محصولات"
          title="محصولات پرفروش"
          description="کارت‌ها از داده‌های محصول پر می‌شوند و تصویر، قیمت، ویژگی‌ها و برچسب‌ها را به صورت خودکار نمایش می‌دهند."
          href="/products"
        />

        <motion.div
          variants={sectionVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-80px' }}
          className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
        >
          {featuredProductsFallback.map((product, index) => (
            <motion.div key={`${product.slug}-${index}`} variants={itemVariants} className="h-full">
              <ProductCard product={product} />
            </motion.div>
          ))}
        </motion.div>
      </section>

      <section className="mx-auto max-w-[1400px] px-4 py-10 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="دسته‌بندی"
          title="دسته‌بندی محصولات"
          description="ساختار دسته‌ها ساده و خوانا نگه داشته شده تا همان شبکه کارت‌های پرقدرت موجود در تصویر بازسازی شود."
          href="/products"
        />

        <motion.div
          variants={sectionVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-80px' }}
          className="mt-6 grid grid-cols-2 gap-4 xl:grid-cols-5"
        >
          {categoriesWithCounts.map((category) => {
            const Icon = category.icon
            return (
              <motion.div key={category.id} variants={itemVariants}>
                <Link
                  href="/products"
                  className="group flex h-full min-h-[210px] flex-col justify-between rounded-[26px] border border-white/8 bg-[#0c1120] p-5 transition-transform hover:-translate-y-1"
                >
                  <div className={cn('rounded-[22px] bg-gradient-to-b p-4', category.tone)}>
                    <div className="flex items-center justify-between">
                      <span className="flex size-14 items-center justify-center rounded-2xl bg-white/8">
                        <Icon className="size-7 text-white" />
                      </span>
                      <span className="rounded-full border border-white/10 bg-white/6 px-3 py-1 text-xs font-medium text-white/70">
                        {formatFeatureCount(category.count)} محصول
                      </span>
                    </div>
                  </div>

                  <div className="mt-5">
                    <h3 className="text-xl font-bold text-white">{category.name}</h3>
                    <p className="mt-2 text-sm leading-7 text-white/55">{category.description}</p>
                  </div>
                </Link>
              </motion.div>
            )
          })}
        </motion.div>
      </section>

      <section className="mx-auto max-w-[1400px] px-4 py-10 pb-14 sm:px-6 lg:px-8">
        <motion.div
          variants={sectionVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-80px' }}
          className="rounded-[30px] border border-white/8 bg-[#0b1020]/95 p-4 shadow-[0_18px_60px_rgba(2,6,23,0.35)] sm:p-5"
        >
          <div className="grid gap-3 md:grid-cols-4">
            {trustItems.map((item) => {
              const Icon = item.icon
              return (
                <motion.div
                  key={item.title}
                  variants={itemVariants}
                  className="flex items-center gap-4 rounded-[24px] px-4 py-4"
                >
                  <span className="flex size-12 items-center justify-center rounded-2xl bg-white/5" style={{ color: item.color }}>
                    <Icon className="size-6" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-white">{item.title}</p>
                    <p className="mt-1 text-xs leading-6 text-white/55">{item.description}</p>
                  </div>
                </motion.div>
              )
            })}
          </div>
        </motion.div>
      </section>
    </div>
  )
}
