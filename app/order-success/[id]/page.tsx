'use client'

import Image from 'next/image'
import Link from 'next/link'
import { use, useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { CheckCircle2, Copy, LayoutDashboard, MessageCircle, Package, ShieldCheck, ShoppingBag } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useOrders, type Order as LocalOrder } from '@/components/providers/orders-provider'
import { useToast } from '@/components/providers/toast-provider'
import { GlowBackground } from '@/components/ui/glow-background'
import { getProductArtwork } from '@/lib/artwork'
import { getBackendOrder, getBackendReceipt, type BackendOrder, type BackendReceipt } from '@/lib/backend-client'
import { formatToman, toPersianDigits } from '@/lib/products'
import { repairText } from '@/lib/text'

type OrderLine = {
  id: string
  productSlug: string
  productTitle: string
  optionLabel: string | null
  image: string | null
  unitPrice: number
  quantity: number
  lineTotal: number
}

type OrderView = {
  id: string
  orderNumber: string
  receiptToken: string
  paymentStatus: string
  paymentMethod: string
  status: string
  totalAmount: number
  discountAmount: number
  couponCode: string | null
  telegramId: string
  supportTelegramId?: string | null
  supportBotUrl?: string | null
  instructionText?: string
  fallbackText?: string
  items: OrderLine[]
}

function mapOrderItems(items: BackendOrder['items']): OrderLine[] {
  return items.map((item) => ({
    id: item.id,
    productSlug: item.product_slug,
    productTitle: item.product_title,
    optionLabel: item.option_label_snapshot || null,
    image: item.image ?? null,
    unitPrice: item.unit_price,
    quantity: item.quantity,
    lineTotal: item.line_total,
  }))
}

function fromBackendOrder(order: BackendOrder): OrderView {
  return {
    id: order.id,
    orderNumber: order.order_number,
    receiptToken: order.receipt_token ?? order.order_number,
    paymentStatus: order.payment_status,
    paymentMethod: order.payment_method,
    status: order.status,
    totalAmount: order.total_amount,
    discountAmount: order.discount_amount ?? 0,
    couponCode: order.coupon_code ?? null,
    telegramId: order.telegram_id,
    items: mapOrderItems(order.items),
  }
}

function fromBackendReceipt(receipt: BackendReceipt): OrderView {
  return {
    id: receipt.receipt_token,
    orderNumber: receipt.order_number,
    receiptToken: receipt.receipt_token,
    paymentStatus: receipt.payment_status,
    paymentMethod: receipt.payment_method,
    status: receipt.status,
    totalAmount: receipt.total_amount,
    discountAmount: receipt.discount_amount ?? 0,
    couponCode: receipt.coupon_code ?? null,
    telegramId: receipt.telegram_id,
    supportTelegramId: receipt.support_telegram_id,
    supportBotUrl: receipt.support_bot_url,
    instructionText: receipt.instruction_text,
    fallbackText: receipt.fallback_text,
    items: mapOrderItems(receipt.items),
  }
}

function fromLocalOrder(order: LocalOrder): OrderView {
  return {
    id: order.id,
    orderNumber: order.licenseKey ?? order.id,
    receiptToken: order.licenseKey ?? order.id,
    paymentStatus: order.status,
    paymentMethod: 'telegram_manual',
    status: order.status,
    totalAmount: order.total,
    discountAmount: order.discount,
    couponCode: order.coupon,
    telegramId: order.customer.phone,
    items: order.items.map((item) => ({
      id: item.id,
      productSlug: item.slug,
      productTitle: item.title ?? item.name,
      optionLabel: item.optionLabel ?? item.planLabel ?? item.variantLabel ?? null,
      image: item.image ?? null,
      unitPrice: item.unitPrice,
      quantity: item.quantity,
      lineTotal: item.unitPrice * item.quantity,
    })),
  }
}

const PAYMENT_STATUS_LABELS: Record<string, string> = {
  pending: 'در انتظار',
  paid: 'پرداخت شده',
  failed: 'ناموفق',
  cancelled: 'لغوشده',
}

function PaymentBadge({ label }: { label: string }) {
  const color =
    label === 'پرداخت شده'
      ? 'bg-emerald-500/15 text-emerald-400'
      : label === 'ناموفق'
        ? 'bg-red-500/15 text-red-400'
        : 'bg-amber-500/15 text-amber-400'

  return <span className={`rounded-full px-3 py-1 text-xs font-medium ${color}`}>{label}</span>
}

export default function OrderSuccessPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = use(params)
  const { getOrder } = useOrders()
  const { toast } = useToast()
  const [order, setOrder] = useState<OrderView | null>(null)

  useEffect(() => {
    let active = true

    async function loadOrder() {
      try {
        const backendOrder = await getBackendOrder(id)
        if (active) {
          setOrder(fromBackendOrder(backendOrder))
          return
        }
      } catch {
        // try receipt token next
      }

      try {
        const receipt = await getBackendReceipt(id)
        if (active) {
          setOrder(fromBackendReceipt(receipt))
          return
        }
      } catch {
        // fall back to local order storage
      }

      const fallback = getOrder(id)
      if (fallback && active) {
        setOrder(fromLocalOrder(fallback))
      }
    }

    void loadOrder()

    return () => {
      active = false
    }
  }, [getOrder, id])

  const paymentStatusLabel = useMemo(
    () => PAYMENT_STATUS_LABELS[order?.paymentStatus ?? 'pending'] ?? order?.paymentStatus ?? 'pending',
    [order?.paymentStatus],
  )

  if (!order) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center px-4 text-center">
        <Package className="size-12 text-muted-foreground" />
        <h1 className="mt-4 text-2xl font-bold">در حال دریافت سفارش</h1>
        <p className="mt-2 text-muted-foreground">لطفاً چند لحظه صبر کنید.</p>
      </div>
    )
  }

  return (
    <div className="relative overflow-hidden">
      <GlowBackground />
      <div className="mx-auto max-w-3xl px-4 py-14 sm:py-20">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          className="flex flex-col items-center text-center"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.15, type: 'spring', stiffness: 200, damping: 14 }}
            className="flex size-20 items-center justify-center rounded-full bg-primary/15 text-primary ring-8 ring-primary/5"
          >
            <CheckCircle2 className="size-11" />
          </motion.div>
          <h1 className="mt-6 text-balance text-3xl font-black sm:text-4xl">سفارش شما ثبت شد</h1>
          <p className="mt-3 text-pretty text-muted-foreground">
            جزئیات سفارش، مبلغ نهایی و راهنمای پشتیبانی در همین صفحه قابل مشاهده است.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="mt-10 rounded-2xl border border-border bg-card p-6 shadow-lg shadow-black/20"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
            <div>
              <p className="text-sm text-muted-foreground">شماره سفارش</p>
              <p className="font-mono text-lg font-bold">{order.orderNumber}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <PaymentBadge label={paymentStatusLabel} />
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  void navigator.clipboard.writeText(order.orderNumber)
                  toast('شماره سفارش کپی شد', 'success')
                }}
              >
                <Copy className="size-4" />
                کپی
              </Button>
            </div>
          </div>

          <ul className="divide-y divide-border">
            {order.items.map((item) => (
              <li key={item.id} className="flex items-center gap-4 py-4">
                <div className="relative size-11 shrink-0 overflow-hidden rounded-xl border border-border/60">
                  <Image
                    src={item.image ?? getProductArtwork(item.productSlug)}
                    alt={repairText(item.productTitle)}
                    fill
                    sizes="44px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{repairText(item.productTitle)}</p>
                  <p className="text-sm text-muted-foreground">
                    {repairText(item.optionLabel ?? 'گزینه انتخابی')}
                  </p>
                </div>
                <div className="shrink-0 text-left">
                  <p className="text-sm font-semibold">{formatToman(item.lineTotal)}</p>
                  <p className="text-xs text-muted-foreground">
                    {toPersianDigits(item.quantity)} عدد
                  </p>
                </div>
              </li>
            ))}
          </ul>

          <div className="space-y-2 border-t border-border pt-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">جمع کل</span>
              <span>{formatToman(order.totalAmount + order.discountAmount)}</span>
            </div>
            {order.discountAmount > 0 && (
              <div className="flex items-center justify-between text-sm text-success">
                <span>تخفیف {order.couponCode ? `(${order.couponCode})` : ''}</span>
                <span>−{formatToman(order.discountAmount)}</span>
              </div>
            )}
            <div className="flex items-center justify-between border-t border-border pt-3">
              <span className="font-medium text-muted-foreground">مبلغ نهایی</span>
              <span className="text-xl font-black text-primary">{formatToman(order.totalAmount)}</span>
            </div>
          </div>

          <div className="mt-5 grid gap-3 rounded-2xl border border-border bg-secondary/20 p-4 text-sm">
            <div className="flex items-center justify-between gap-3">
              <span className="text-muted-foreground">روش پرداخت</span>
              <span>{order.paymentMethod}</span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-muted-foreground">شناسه تلگرام</span>
              <span dir="ltr">{order.telegramId}</span>
            </div>
          </div>

          <div className="mt-5 rounded-2xl border border-primary/20 bg-primary/8 p-4 text-sm text-muted-foreground">
            <div className="flex items-start gap-2">
              <ShieldCheck className="mt-0.5 size-4 text-primary" />
              <p>{order.instructionText ?? 'برای تکمیل سفارش، با پشتیبانی در تلگرام در ارتباط باشید.'}</p>
            </div>
            <div className="mt-3 flex flex-wrap gap-3">
              {order.supportTelegramId ? (
                <Button asChild size="sm" className="rounded-xl">
                  <a
                    href={`https://t.me/${order.supportTelegramId.replace(/^@/, '')}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <MessageCircle className="size-4" />
                    ارتباط با پشتیبانی
                  </a>
                </Button>
              ) : null}
              {order.supportBotUrl ? (
                <Button asChild variant="outline" size="sm" className="rounded-xl">
                  <a href={order.supportBotUrl} target="_blank" rel="noreferrer">
                    <ShoppingBag className="size-4" />
                    باز کردن ربات
                  </a>
                </Button>
              ) : null}
            </div>
            {order.fallbackText ? <p className="mt-3 text-xs text-muted-foreground">{order.fallbackText}</p> : null}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="mt-6 flex flex-col gap-3 sm:flex-row"
        >
          <Button asChild size="lg" className="flex-1">
            <Link href="/dashboard">
              <LayoutDashboard className="size-5" />
              مشاهده در داشبورد
            </Link>
          </Button>
          <Button asChild variant="outline" size="lg" className="flex-1">
            <Link href="/products">
              <Package className="size-5" />
              خرید محصول دیگر
            </Link>
          </Button>
        </motion.div>
      </div>
    </div>
  )
}
