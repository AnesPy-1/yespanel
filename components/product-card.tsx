'use client'

import Link from 'next/link'
import { memo } from 'react'
import { ArrowLeft, Check, ShoppingCart, Star } from 'lucide-react'
import { ArtworkImage } from '@/components/ui/artwork-image'
import { BrandIcon } from '@/components/ui/brand-icon'
import { cn } from '@/lib/utils'
import { getProductArtwork } from '@/lib/artwork'
import { formatToman, toPersianDigits, type Product } from '@/lib/products'
import { getProductCardBadges, getProductCardFeatures, getProductChoicePrice, getProductSalePrice } from '@/lib/product-helpers'

const categoryAccent: Record<string, string> = {
  telegram: 'from-sky-500/30 via-sky-500/10 to-sky-500/0',
  ai: 'from-violet-500/30 via-violet-500/10 to-violet-500/0',
  music: 'from-emerald-500/30 via-emerald-500/10 to-emerald-500/0',
}

export const ProductCard = memo(function ProductCard({ product }: { product: Product }) {
  const badges = getProductCardBadges(product)
  const features = getProductCardFeatures(product)
  const currentPrice = getProductSalePrice(product) ?? getProductChoicePrice(product) ?? product.fromPrice ?? 0
  const basePrice = product.fromPrice ?? currentPrice
  const oldPrice = basePrice > currentPrice ? basePrice : product.plans?.[0]?.price ?? null
  const hasDiscount = Boolean(oldPrice && oldPrice > currentPrice)
  const accent = categoryAccent[product.category] ?? 'from-slate-500/30 via-slate-500/10 to-slate-500/0'

  return (
    <Link
      href={`/products/${product.slug}`}
      className="group relative flex h-full flex-col overflow-hidden rounded-[28px] border border-white/10 bg-[#0d1224] shadow-[0_18px_60px_rgba(2,6,23,0.35)] transition-transform duration-300 hover:-translate-y-1"
    >
      <div className={cn('absolute inset-x-0 top-0 h-48 bg-gradient-to-b opacity-70 blur-2xl', accent)} />

      <div className="relative aspect-[4/3] overflow-hidden border-b border-white/10 bg-[#070b19]">
        <ArtworkImage
          src={product.image ?? getProductArtwork(product.slug)}
          alt={product.name}
          className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
        />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_18%,rgba(255,255,255,0.12),transparent_34%),linear-gradient(180deg,rgba(2,6,23,0)_20%,rgba(2,6,23,0.82)_100%)]" />

        <div className="absolute right-4 top-4 flex flex-wrap items-center justify-end gap-2">
          {badges.slice(0, 2).map((badge, index) => (
            <span
              key={`${badge}-${index}`}
              className="rounded-full border border-white/10 bg-white/10 px-3 py-1 text-[11px] font-medium text-white backdrop-blur-md"
            >
              {badge}
            </span>
          ))}
        </div>

        <div className="absolute bottom-4 right-4 left-4 flex items-end justify-between gap-3">
          <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-black/40 px-3 py-2.5 backdrop-blur-xl">
            <BrandIcon name={product.icon} color={product.color} size="sm" className="rounded-2xl border-white/10 bg-white/10" />
            <div>
              <p className="text-sm font-semibold text-white">{product.brand}</p>
              <p className="text-[11px] text-white/60">{product.delivery}</p>
            </div>
          </div>

          <div className="flex size-11 items-center justify-center rounded-2xl border border-white/10 bg-white/10 text-white/80 backdrop-blur-md">
            <ArrowLeft className="size-4.5 transition-transform duration-300 group-hover:-translate-x-0.5" />
          </div>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="text-lg font-extrabold text-white">{product.name}</h3>
            <p className="mt-1 text-sm text-white/65">{product.tagline}</p>
          </div>
          <div className="flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-white/85">
            <Star className="size-3.5 fill-warning text-warning" />
            {toPersianDigits(product.rating)}
          </div>
        </div>

        <div className="mt-5 space-y-2.5">
          {features.slice(0, 3).map((feature, index) => (
            <div key={`${feature}-${index}`} className="flex items-center gap-2.5 text-sm text-white/75">
              <span className="flex size-5 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
                <Check className="size-3.5" />
              </span>
              <span className="line-clamp-1">{feature}</span>
            </div>
          ))}
        </div>

        <div className="mt-5 flex items-end justify-between gap-4 border-t border-white/10 pt-5">
          <div>
            <div className="flex items-center gap-2">
              <p className="text-xl font-black text-white">{formatToman(currentPrice)}</p>
              {hasDiscount && (
                <p className="text-sm text-white/40 line-through">{formatToman(oldPrice as number)}</p>
              )}
            </div>
            <p className="mt-1 text-xs text-white/55">
              {product.choices?.length ? `از ${toPersianDigits(product.choices.length)} انتخاب` : 'تحویل فوری'}
            </p>
          </div>

            <span className="flex items-center gap-2 rounded-2xl border border-white/10 bg-[#4f7cff] px-4 py-3 text-sm font-semibold text-white shadow-[0_14px_40px_rgba(79,124,255,0.32)] transition-colors group-hover:bg-[#5c87ff]">
            <ShoppingCart className="size-4.5" />
            خرید سریع
          </span>
        </div>
      </div>
    </Link>
  )
})

ProductCard.displayName = 'ProductCard'
