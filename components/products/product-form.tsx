'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { ArrowLeft, BadgeCheck, Check, ShoppingCart, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useCart } from '@/components/providers/cart-provider'
import { useToast } from '@/components/providers/toast-provider'
import { getProductArtwork } from '@/lib/artwork'
import { cn } from '@/lib/utils'
import { formatToman, toPersianDigits, type Product } from '@/lib/products'

type PurchaseOption = {
  id: string
  label: string
  basePrice: number
  finalPrice?: number | null
  isActive?: boolean
}

function resolveOptions(product: Product): PurchaseOption[] {
  const backendOptions =
    product.options?.filter((option) => option.isActive !== false).map((option) => ({
      id: option.id,
      label: option.label,
      basePrice: option.basePrice,
      finalPrice: option.finalPrice ?? null,
      isActive: option.isActive,
    })) ?? []

  if (backendOptions.length > 0) return backendOptions

  if (product.choices?.length) {
    return product.choices.map((choice) => ({
      id: choice.id,
      label: choice.label,
      basePrice: choice.price,
      finalPrice: choice.price,
      isActive: true,
    }))
  }

  if (product.plans?.length) {
    return product.plans.map((plan) => ({
      id: plan.id,
      label: plan.label,
      basePrice: plan.price,
      finalPrice: plan.price,
      isActive: true,
    }))
  }

  return [
    {
      id: 'default',
      label: 'انتخاب پیش‌فرض',
      basePrice: product.fromPrice,
      finalPrice: product.salePrice ?? product.fromPrice,
      isActive: true,
    },
  ]
}

export function ProductForm({ product }: { product: Product }) {
  const { addItem } = useCart()
  const { toast } = useToast()
  const options = useMemo(() => resolveOptions(product), [product])
  const [selectedOptionId, setSelectedOptionId] = useState(options[0]?.id ?? '')
  const [added, setAdded] = useState(false)

  useEffect(() => {
    setSelectedOptionId(options[0]?.id ?? '')
  }, [options])

  const selectedOption = options.find((option) => option.id === selectedOptionId) ?? options[0]
  const activePrice = selectedOption?.finalPrice ?? selectedOption?.basePrice ?? product.fromPrice
  const originalPrice =
    selectedOption && selectedOption.basePrice > activePrice ? selectedOption.basePrice : null
  const discountPercent =
    originalPrice && originalPrice > activePrice
      ? Math.round(((originalPrice - activePrice) / originalPrice) * 100)
      : null

  const handleAdd = () => {
    if (!selectedOption) {
      toast('لطفاً یک گزینه را انتخاب کنید.', 'error')
      return
    }

    addItem({
      slug: product.slug,
      name: product.name,
      title: product.name,
      icon: product.icon,
      color: product.color,
      image: product.image ?? getProductArtwork(product.slug),
      optionId: selectedOption.id,
      optionLabel: selectedOption.label,
      optionBasePrice: selectedOption.basePrice,
      optionFinalPrice: selectedOption.finalPrice ?? null,
      planSlug: selectedOption.id,
      planLabel: selectedOption.label,
      variantLabel: selectedOption.label,
      unitPrice: activePrice,
      price: activePrice,
      quantity: 1,
      details: {},
      fields: {},
    })
    setAdded(true)
    toast('به سبد خرید اضافه شد.', 'success')
  }

  return (
    <div className="glass rounded-2xl p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
            <Sparkles className="size-3.5" />
            انتخاب گزینه و افزودن به سبد
          </div>
          <h2 className="text-lg font-bold">گزینه‌های خرید</h2>
          <p className="text-sm text-muted-foreground">
            با انتخاب هر گزینه، قیمت همان لحظه به‌روزرسانی می‌شود.
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-secondary/30 px-4 py-3 text-left">
          <p className="text-xs text-muted-foreground">قیمت فعلی</p>
          <div className="mt-1 flex items-center gap-2">
            <p className="text-lg font-black text-foreground">{formatToman(activePrice)}</p>
            {discountPercent ? (
              <span className="rounded-full bg-emerald-500/15 px-2 py-1 text-[11px] font-medium text-emerald-400">
                {toPersianDigits(discountPercent)}٪ تخفیف
              </span>
            ) : null}
          </div>
          {originalPrice ? (
            <p className="mt-1 text-xs text-muted-foreground line-through">{formatToman(originalPrice)}</p>
          ) : null}
        </div>
      </div>

      <div className="mt-6 grid gap-3">
        {options.map((option) => {
          const optionPrice = option.finalPrice ?? option.basePrice
          const optionDiscount =
            option.finalPrice && option.basePrice > option.finalPrice
              ? Math.round(((option.basePrice - option.finalPrice) / option.basePrice) * 100)
              : null
          const active = option.id === selectedOptionId

          return (
            <button
              key={option.id}
              type="button"
              onClick={() => setSelectedOptionId(option.id)}
              className={cn(
                'flex items-center justify-between rounded-2xl border p-4 text-right transition-all duration-200 hover:-translate-y-0.5',
                active
                  ? 'border-primary/60 bg-primary/10 shadow-[0_16px_40px_rgba(79,124,255,0.16)]'
                  : 'border-border bg-secondary/20 hover:border-primary/30 hover:bg-secondary/40',
              )}
            >
              <div className="flex min-w-0 items-center gap-3">
                <span
                  className={cn(
                    'flex size-10 items-center justify-center rounded-2xl border',
                    active ? 'border-primary/30 bg-primary/15 text-primary' : 'border-border bg-background text-muted-foreground',
                  )}
                >
                  {active ? <Check className="size-5" /> : <BadgeCheck className="size-5" />}
                </span>
                <div className="min-w-0">
                  <p className="truncate font-semibold text-foreground">{option.label}</p>
                  <p className="text-xs text-muted-foreground">پرداخت با قیمت {formatToman(optionPrice)}</p>
                </div>
              </div>

              <div className="shrink-0 text-left">
                <p className="font-black text-foreground">{formatToman(optionPrice)}</p>
                {optionDiscount ? (
                  <p className="text-xs text-emerald-400">{toPersianDigits(optionDiscount)}٪ تخفیف</p>
                ) : (
                  <p className="text-xs text-muted-foreground">{active ? 'انتخاب شده' : 'انتخاب کنید'}</p>
                )}
              </div>
            </button>
          )
        })}
      </div>

      <div className="mt-6 rounded-xl bg-secondary/40 p-4 text-sm text-muted-foreground">
        <p>پس از افزودن به سبد، می‌توانید از صفحه سبد خرید گزینه‌های بیشتری را مدیریت کنید.</p>
      </div>

      <div className="mt-5 flex flex-col gap-3 sm:flex-row">
        <Button
          type="button"
          size="lg"
          className="h-12 flex-1 rounded-2xl brand-gradient px-6 text-base font-semibold text-white shadow-lg shadow-primary/25"
          onClick={handleAdd}
        >
          <ShoppingCart className="size-5" />
          افزودن به سبد خرید
        </Button>
        <Button asChild variant="outline" size="lg" className="h-12 flex-1 rounded-2xl px-6 text-base font-semibold">
          <Link href="/cart">
            رفتن به سبد
            <ArrowLeft className="size-5" />
          </Link>
        </Button>
      </div>

      {added ? <p className="mt-3 text-center text-xs text-primary">محصول به سبد شما اضافه شد.</p> : null}
    </div>
  )
}
