'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft, BadgeCheck, CheckCircle2, Loader2, ShieldCheck, ShoppingCart } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/field'
import { useAuth } from '@/components/providers/auth-provider'
import { useCart } from '@/components/providers/cart-provider'
import { useToast } from '@/components/providers/toast-provider'
import { createBackendOrder } from '@/lib/backend-client'
import { getProductArtwork } from '@/lib/artwork'
import { formatToman, toPersianDigits } from '@/lib/products'
import { cn } from '@/lib/utils'

export default function CheckoutPage() {
  const router = useRouter()
  const { user, loading: authLoading, isAuthenticated } = useAuth()
  const { items, coupon, subtotal, discount, total, clear } = useCart()
  const { toast } = useToast()
  const [telegramId, setTelegramId] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (authLoading) return
    if (!isAuthenticated) {
      router.replace(`/login?redirect=${encodeURIComponent('/checkout')}`)
    }
  }, [authLoading, isAuthenticated, router])

  const displayName = useMemo(() => {
    const fullName = [user?.first_name, user?.last_name].filter(Boolean).join(' ').trim()
    return fullName || 'کاربر سایت'
  }, [user?.first_name, user?.last_name])

  const payloadItems = useMemo(
    () =>
      items.map((item) => ({
        product_slug: item.slug,
        product_option_id: item.optionId ?? item.planSlug ?? null,
        quantity: item.quantity,
        fields: item.fields ?? item.details ?? {},
      })),
    [items],
  )

  const handleSubmit = async () => {
    if (authLoading || !isAuthenticated) return
    if (!telegramId.trim()) {
      toast('لطفاً آیدی تلگرام را وارد کنید.', 'error')
      return
    }
    if (items.length === 0) {
      toast('سبد خرید شما خالی است.', 'error')
      return
    }

    setSubmitting(true)
    try {
      const order = await createBackendOrder({
        telegram_id: telegramId.trim(),
        items: payloadItems,
        payment_method: 'zarinpal',
        coupon_code: coupon,
      })
      if (order.payment_url) {
        clear()
        window.location.href = order.payment_url
        return
      }
      clear()
      toast('سفارش شما با موفقیت ثبت شد.', 'success')
      router.push(`/order-success/${order.id}`)
    } catch (error) {
      toast(error instanceof Error ? error.message : 'ثبت سفارش ناموفق بود.', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  if (authLoading || (!isAuthenticated && typeof window !== 'undefined')) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-2xl flex-col items-center justify-center px-4 py-16 text-center">
        <Loader2 className="size-10 animate-spin text-muted-foreground" />
        <h1 className="mt-4 text-2xl font-black">در حال بررسی حساب کاربری</h1>
        <p className="mt-2 text-muted-foreground">لطفاً چند لحظه صبر کنید.</p>
      </div>
    )
  }

  if (!isAuthenticated) {
    return null
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-4 py-16 text-center">
        <ShoppingCart className="size-12 text-muted-foreground" />
        <h1 className="mt-4 text-2xl font-black">سبد خرید شما خالی است</h1>
        <p className="mt-2 text-muted-foreground">برای ادامه خرید، ابتدا یک محصول به سبد اضافه کنید.</p>
        <Button asChild size="lg" className="mt-6 h-12 rounded-2xl brand-gradient px-6 text-white">
          <Link href="/products">
            مشاهده محصولات
            <ArrowLeft className="size-5" />
          </Link>
        </Button>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6">
        <p className="text-sm font-medium text-primary">تکمیل سفارش</p>
        <h1 className="mt-2 text-3xl font-black">فقط آیدی تلگرام را وارد کنید</h1>
        <p className="mt-2 text-muted-foreground">
          نام و شماره شما از حساب کاربری خوانده می‌شود و برای ثبت سفارش فقط آیدی تلگرام لازم است.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-6">
          <div className="glass rounded-2xl p-6">
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 size-5 text-primary" />
              <div>
                <h2 className="font-bold">اطلاعات حساب</h2>
                <p className="mt-1 text-sm text-muted-foreground">این اطلاعات از پروفایل شما خوانده شده‌اند.</p>
              </div>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-border bg-secondary/30 p-4">
                <p className="text-xs text-muted-foreground">نام</p>
                <p className="mt-1 font-semibold">{displayName}</p>
              </div>
              <div className="rounded-2xl border border-border bg-secondary/30 p-4">
                <p className="text-xs text-muted-foreground">شماره موبایل</p>
                <p className="mt-1 font-semibold" dir="ltr">{user?.phone ?? '---'}</p>
              </div>
            </div>

            <div className="mt-5">
              <label className="mb-2 block text-sm font-medium">آیدی تلگرام</label>
              <Input
                value={telegramId}
                onChange={(e) => setTelegramId(e.target.value)}
                placeholder="@yourtelegram یا شناسه عددی"
                dir="ltr"
              />
              <p className="mt-2 text-xs text-muted-foreground">
                برای ارتباط و تکمیل سفارش، آیدی معتبر تلگرام وارد کنید.
              </p>
            </div>
          </div>

          <div className="glass rounded-2xl p-6">
            <h2 className="font-bold">اقلام سفارش</h2>
            <div className="mt-4 space-y-3">
              {items.map((item) => (
                <div key={item.id} className="flex items-center gap-4 rounded-2xl border border-border bg-secondary/20 p-4">
                  <div className="relative size-14 shrink-0 overflow-hidden rounded-2xl border border-border/60">
                    <Image
                      src={item.image ?? getProductArtwork(item.slug)}
                      alt={item.name}
                      fill
                      sizes="56px"
                      placeholder="blur"
                      blurDataURL="data:image/svg+xml;charset=UTF-8,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 16 16%22%3E%3Crect width=%2216%22 height=%2216%22 rx=%223%22 fill=%22%230b1020%22/%3E%3C/svg%3E"
                      unoptimized={(item.image ?? '').startsWith('data:')}
                      className="size-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{item.name}</p>
                    <div className="mt-1 flex flex-wrap gap-2 text-xs text-muted-foreground">
                      {item.optionLabel ? <span>گزینه: {item.optionLabel}</span> : null}
                      {item.planLabel ? <span>پلن: {item.planLabel}</span> : null}
                      <span>تعداد: {toPersianDigits(item.quantity)}</span>
                    </div>
                  </div>
                  <div className="text-left">
                    <p className="font-bold">{formatToman(item.unitPrice * item.quantity)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <aside className="lg:sticky lg:top-24">
          <div className="glass rounded-2xl p-6">
            <h2 className="text-lg font-bold">خلاصه نهایی</h2>

            <div className="mt-5 space-y-3 border-t border-border pt-5 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">جمع کل</span>
                <span>{formatToman(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-success">
                  <span>تخفیف {coupon ? `(${coupon})` : ''}</span>
                  <span>−{formatToman(discount)}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-border pt-3 text-base font-bold">
                <span>مبلغ نهایی</span>
                <span>{formatToman(total)}</span>
              </div>
            </div>

            <div className="mt-5 rounded-2xl border border-primary/20 bg-primary/8 p-4 text-sm text-muted-foreground">
              <div className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 size-4 text-primary" />
                <p>
                  پرداخت فعلاً به‌صورت هماهنگی در تلگرام ثبت می‌شود. بعد از ثبت سفارش، به صفحه‌ی تأیید و راهنمای
                  پشتیبانی هدایت می‌شوید.
                </p>
              </div>
            </div>

            <Button
              size="lg"
              className={cn(
                'mt-6 h-12 w-full rounded-2xl brand-gradient text-base font-semibold text-white shadow-lg shadow-primary/25',
                submitting ? 'pointer-events-none opacity-80' : '',
              )}
              onClick={handleSubmit}
              disabled={submitting}
            >
              {submitting ? <Loader2 className="size-5 animate-spin" /> : <BadgeCheck className="size-5" />}
              {submitting ? 'در حال ثبت سفارش' : 'ثبت سفارش و ادامه'}
            </Button>

            <Link href="/cart" className="mt-3 block text-center text-sm text-muted-foreground hover:text-foreground">
              بازگشت به سبد خرید
            </Link>
          </div>
        </aside>
      </div>
    </div>
  )
}
