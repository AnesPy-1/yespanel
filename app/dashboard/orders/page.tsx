'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronDown, Package, Copy, ShoppingBag } from 'lucide-react'
import { DashboardShell } from '@/components/dashboard/dashboard-shell'
import { Button } from '@/components/ui/button'
import { useOrders } from '@/components/providers/orders-provider'
import { useToast } from '@/components/providers/toast-provider'
import { getProductArtwork } from '@/lib/artwork'
import { formatToman, toPersianDigits } from '@/lib/products'
import { cn } from '@/lib/utils'
import { repairText } from '@/lib/text'

const STATUS_STYLES: Record<string, string> = {
  created: 'bg-primary/15 text-primary',
  waiting: 'bg-amber-500/15 text-amber-400',
  processing: 'bg-sky-500/15 text-sky-400',
  completed: 'bg-emerald-500/15 text-emerald-400',
  failed: 'bg-red-500/15 text-red-400',
  cancelled: 'bg-slate-500/15 text-slate-300',
}

const STATUS_LABELS: Record<string, string> = {
  created: 'ثبت شد',
  waiting: 'در انتظار',
  processing: 'در حال انجام',
  completed: 'تکمیل شد',
  failed: 'ناموفق',
  cancelled: 'لغوشده',
}

export default function OrdersPage() {
  const { orders } = useOrders()
  const { toast } = useToast()
  const [open, setOpen] = useState<string | null>(orders[0]?.id ?? null)

  return (
    <DashboardShell>
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="font-display text-2xl font-bold sm:text-3xl">سفارش‌های من</h1>
          <p className="mt-1 text-muted-foreground">
            تاریخچه کامل خریدها و اطلاعات فعال‌سازی
          </p>
        </div>

        {orders.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-border bg-card p-16 text-center">
            <ShoppingBag className="size-12 text-muted-foreground" />
            <p className="text-muted-foreground">هنوز سفارشی ثبت نکرده‌اید</p>
            <Button asChild>
              <Link href="/products">رفتن به فروشگاه</Link>
            </Button>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {orders.map((order) => {
              const isOpen = open === order.id
              const items = order.items as Array<{
                id: string
                slug: string
                title?: string
                name: string
                variantLabel?: string
                planLabel?: string
                image?: string | null
                price?: number
                unitPrice?: number
                quantity: number
              }>
              const orderDate = order.date ?? order.createdAt
              const licenseKey = order.licenseKey ?? order.id

              return (
                <div key={order.id} className="overflow-hidden rounded-2xl border border-border bg-card">
                  <button
                    type="button"
                    onClick={() => setOpen(isOpen ? null : order.id)}
                    className="flex w-full items-center gap-4 p-4 text-right transition-colors hover:bg-secondary/40"
                  >
                    <div className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border/60 bg-secondary">
                      <Package className="size-5 text-primary" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-mono text-sm font-bold">{order.id}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(orderDate).toLocaleDateString('fa-IR')}
                      </p>
                    </div>
                    <span
                      className={cn(
                        'hidden shrink-0 rounded-full px-3 py-1 text-xs font-medium sm:inline',
                        STATUS_STYLES[order.status] ?? STATUS_STYLES.waiting,
                      )}
                    >
                      {STATUS_LABELS[order.status] ?? order.status}
                    </span>
                    <span className="shrink-0 font-semibold text-primary">
                      {formatToman(order.total)}
                    </span>
                    <ChevronDown
                      className={cn(
                        'size-5 shrink-0 text-muted-foreground transition-transform',
                        isOpen && 'rotate-180',
                      )}
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25 }}
                        className="overflow-hidden"
                      >
                        <div className="border-t border-border p-4">
                          <ul className="flex flex-col gap-3">
                            {items.map((item) => {
                              const price = item.price ?? item.unitPrice ?? 0
                              return (
                                <li key={item.id} className="flex items-center gap-3 rounded-xl bg-secondary/40 p-3">
                                  <div className="relative size-10 shrink-0 overflow-hidden rounded-lg border border-border/60 bg-card">
                                    <Image
                                      src={item.image ?? getProductArtwork(item.slug)}
                                      alt={repairText(item.title ?? item.name)}
                                      fill
                                      sizes="40px"
                                      className="object-cover"
                                    />
                                  </div>
                                  <div className="min-w-0 flex-1">
                                    <p className="truncate text-sm font-medium">
                                      {repairText(item.title ?? item.name)}
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                      {`${repairText(item.variantLabel ?? item.planLabel ?? 'پلن نامشخص')} • تعداد ${toPersianDigits(item.quantity)}`}
                                    </p>
                                  </div>
                                  <p className="shrink-0 text-sm font-semibold">
                                    {formatToman(price * item.quantity)}
                                  </p>
                                </li>
                              )
                            })}
                          </ul>

                          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-border p-3">
                            {order.status === 'completed' && order.licenseKey ? (
                              <>
                                <div>
                                  <p className="text-xs text-muted-foreground">کد فعال‌سازی</p>
                                  <p className="font-mono text-sm font-bold text-foreground">{licenseKey}</p>
                                </div>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => {
                                    navigator.clipboard.writeText(licenseKey)
                                    toast('کد فعال‌سازی کپی شد')
                                  }}
                                >
                                  <Copy className="size-4" />
                                  کپی کد
                                </Button>
                              </>
                            ) : (
                              <div className="flex-1">
                                <p className="text-xs text-muted-foreground">این سفارش هنوز فعال نشده است</p>
                                <p className="mt-1 text-sm text-foreground">
                                  پس از تکمیل پرداخت، جزئیات فعال‌سازی در همین بخش نمایش داده می‌شود.
                                </p>
                              </div>
                            )}
                          </div>

                          {order.status !== 'completed' && order.paymentUrl ? (
                            <div className="mt-3 flex justify-end">
                              <Button asChild size="sm" className="rounded-xl">
                                <a href={order.paymentUrl}>ادامه پرداخت</a>
                              </Button>
                            </div>
                          ) : null}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </DashboardShell>
  )
}
