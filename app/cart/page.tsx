'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Minus, Plus, Trash2, Tag, ShoppingCart, ArrowLeft, X, Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/field'
import { useCart } from '@/components/providers/cart-provider'
import { useToast } from '@/components/providers/toast-provider'
import { getProductArtwork } from '@/lib/artwork'
import { formatToman, toPersianDigits } from '@/lib/products'

export default function CartPage() {
  const {
    items,
    removeItem,
    updateQuantity,
    subtotal,
    discount,
    total,
    coupon,
    applyCoupon,
    removeCoupon,
    count,
  } = useCart()
  const { toast } = useToast()
  const [code, setCode] = useState('')

  const handleCoupon = () => {
    if (!code.trim()) return
    if (applyCoupon(code)) {
      toast('کد تخفیف با موفقیت اعمال شد.', 'success')
      setCode('')
    } else {
      toast('کد تخفیف نامعتبر است.', 'error')
    }
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto flex max-w-lg flex-col items-center gap-5 px-4 py-24 text-center">
        <span className="glass flex size-20 items-center justify-center rounded-3xl">
          <ShoppingCart className="size-9 text-muted-foreground" />
        </span>
        <h1 className="text-2xl font-bold">سبد خرید شما خالی است</h1>
        <p className="text-muted-foreground">
          هنوز محصولی اضافه نکرده‌اید. از فروشگاه ما دیدن کنید.
        </p>
        <Link href="/products">
          <Button size="lg" className="h-12 rounded-2xl brand-gradient px-7 text-white">
            مشاهده محصولات
            <ArrowLeft className="size-5" />
          </Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="mb-8 text-3xl font-black">
        سبد خرید <span className="text-base font-normal text-muted-foreground">({toPersianDigits(count)} مورد)</span>
      </h1>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <AnimatePresence mode="popLayout">
            {items.map((item) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -40 }}
                className="glass flex gap-4 rounded-2xl p-4"
              >
                <div className="relative size-20 shrink-0 overflow-hidden rounded-2xl border border-border/60">
                  <Image
                    src={item.image ?? getProductArtwork(item.slug)}
                    alt={item.name}
                    fill
                    sizes="80px"
                    className="object-cover"
                  />
                </div>
                <div className="flex-1">
                  <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-semibold">{item.name}</h3>
                      {item.optionLabel && (
                        <span className="text-xs text-muted-foreground">گزینه: {item.optionLabel}</span>
                      )}
                      {item.planLabel && (
                        <span className="text-xs text-muted-foreground">پلن: {item.planLabel}</span>
                      )}
                      </div>
                    <button
                      onClick={() => removeItem(item.id)}
                      className="text-muted-foreground transition-colors hover:text-destructive"
                      aria-label="حذف"
                    >
                      <Trash2 className="size-4.5" />
                    </button>
                  </div>

                  {Object.entries(item.details).length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {Object.entries(item.details).map(([k, v]) => (
                        <span
                          key={k}
                          className="rounded-md bg-secondary/60 px-2 py-0.5 text-[11px] text-muted-foreground"
                        >
                          {k}: <span dir="ltr" className="text-foreground">{v}</span>
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="mt-3 flex items-center justify-between">
                    <div className="flex items-center gap-1 rounded-xl border border-border bg-secondary/40 p-1">
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="flex size-7 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                        aria-label="کاهش"
                      >
                        <Minus className="size-3.5" />
                      </button>
                      <span className="w-7 text-center text-sm font-semibold">
                        {toPersianDigits(item.quantity)}
                      </span>
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="flex size-7 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                        aria-label="افزایش"
                      >
                        <Plus className="size-3.5" />
                      </button>
                    </div>
                    <span className="font-bold">{formatToman(item.unitPrice * item.quantity)}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        <div className="lg:col-span-1">
          <div className="glass sticky top-24 rounded-2xl p-6">
            <h2 className="text-lg font-bold">خلاصه سفارش</h2>

            <div className="mt-5">
              {coupon ? (
                <div className="flex items-center justify-between rounded-xl border border-success/30 bg-success/10 px-3 py-2.5">
                  <span className="flex items-center gap-2 text-sm text-success">
                    <Check className="size-4" />
                    کد {coupon} فعال است
                  </span>
                  <button onClick={removeCoupon} aria-label="حذف کد">
                    <X className="size-4 text-muted-foreground hover:text-foreground" />
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      value={code}
                      onChange={(e) => setCode(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.nativeEvent.isComposing) handleCoupon()
                      }}
                      placeholder="کد تخفیف"
                      className="pr-10"
                      dir="ltr"
                    />
                  </div>
                  <Button variant="secondary" onClick={handleCoupon} className="rounded-xl px-4">
                    اعمال
                  </Button>
                </div>
              )}
              <p className="mt-2 text-xs text-muted-foreground">
                کدهای فعال: YES10، WELCOME، VIP20
              </p>
            </div>

            <div className="mt-5 space-y-3 border-t border-border pt-5 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">جمع کل</span>
                <span>{formatToman(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-success">
                  <span>تخفیف</span>
                  <span>−{formatToman(discount)}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-border pt-3 text-base font-bold">
                <span>مبلغ نهایی</span>
                <span>{formatToman(total)}</span>
              </div>
            </div>

            <Link href="/checkout" className="mt-6 block">
              <Button
                size="lg"
                className="h-12 w-full rounded-2xl brand-gradient text-base font-semibold text-white shadow-lg shadow-primary/25"
              >
                ادامه و پرداخت
                <ArrowLeft className="size-5" />
              </Button>
            </Link>
            <Link href="/products" className="mt-3 block text-center text-sm text-muted-foreground hover:text-foreground">
              ادامه خرید
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
