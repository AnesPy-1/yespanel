'use client'

import Image from 'next/image'
import Link from 'next/link'
import { ShoppingBag, Wallet, Clock, ArrowLeft, Sparkles } from 'lucide-react'
import { DashboardShell } from '@/components/dashboard/dashboard-shell'
import { Button } from '@/components/ui/button'
import { useOrders } from '@/components/providers/orders-provider'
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

export default function DashboardPage() {
  const { orders } = useOrders()

  const totalSpent = orders.reduce((sum, o) => sum + o.total, 0)
  const activeCount = orders.filter((o) => o.status === 'completed').length
  const pendingOrders = orders.filter((order) => order.status === 'waiting')
  const recent = orders.slice(0, 4)

  const stats = [
    { label: 'کل سفارش‌ها', value: toPersianDigits(orders.length), icon: ShoppingBag },
    { label: 'اشتراک‌های فعال', value: toPersianDigits(activeCount), icon: Sparkles },
    { label: 'مجموع خرید', value: formatToman(totalSpent), icon: Wallet },
  ]

  return (
    <DashboardShell>
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="font-display text-2xl font-bold sm:text-3xl">سلام، خوش آمدید</h1>
          <p className="mt-1 text-muted-foreground">
            خلاصه‌ای از حساب کاربری و سفارش‌های شما
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          {stats.map((stat) => (
            <div key={stat.label} className="rounded-2xl border border-border bg-card p-5">
              <div className="flex size-10 items-center justify-center rounded-xl bg-primary/15 text-primary">
                <stat.icon className="size-5" />
              </div>
              <p className="mt-4 font-display text-2xl font-bold">{stat.value}</p>
              <p className="text-sm text-muted-foreground">{stat.label}</p>
            </div>
          ))}
        </div>

        <div className="rounded-2xl border border-border bg-card p-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-lg font-bold">سفارش‌های در انتظار پرداخت</h2>
              <p className="text-sm text-muted-foreground">سفارش‌هایی که هنوز پرداخت آن‌ها تکمیل نشده است</p>
            </div>
            <span className="rounded-full bg-amber-500/15 px-3 py-1 text-xs font-medium text-amber-400">
              {toPersianDigits(pendingOrders.length)}
            </span>
          </div>
          {pendingOrders.length === 0 ? (
            <p className="mt-4 text-sm text-muted-foreground">در حال حاضر سفارش معلقی ندارید.</p>
          ) : (
            <div className="mt-4 grid gap-3">
              {pendingOrders.slice(0, 3).map((order) => (
                <div key={order.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/60 p-4">
                  <div>
                    <p className="font-mono text-sm font-bold">{order.id}</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {new Date(order.date ?? order.createdAt).toLocaleDateString('fa-IR')}
                    </p>
                  </div>
                  <div className="text-left">
                    <p className="font-semibold">{formatToman(order.total)}</p>
                    {order.paymentUrl ? (
                      <Button asChild size="sm" className="mt-2 rounded-xl">
                        <a href={order.paymentUrl}>ادامه پرداخت</a>
                      </Button>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-border bg-card">
          <div className="flex items-center justify-between border-b border-border p-5">
            <h2 className="font-display text-lg font-bold">سفارش‌های اخیر</h2>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/dashboard/orders">
                مشاهده همه
                <ArrowLeft className="size-4" />
              </Link>
            </Button>
          </div>

          {recent.length === 0 ? (
            <div className="flex flex-col items-center gap-3 p-12 text-center">
              <Clock className="size-10 text-muted-foreground" />
              <p className="text-muted-foreground">هنوز سفارشی ثبت نکرده‌اید</p>
              <Button size="sm" asChild>
                <Link href="/products">شروع خرید</Link>
              </Button>
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {recent.map((order) =>
                order.items.map((item) => (
                  <li key={`${order.id}-${item.id}`} className="flex items-center gap-4 p-4">
                    <div className="relative size-11 shrink-0 overflow-hidden rounded-xl border border-border/60 bg-secondary">
                      <Image
                        src={item.image ?? getProductArtwork(item.slug)}
                        alt={repairText(item.title ?? item.name)}
                        fill
                        sizes="44px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">{repairText(item.title ?? item.name)}</p>
                      <p className="text-sm text-muted-foreground">
                        {repairText(item.variantLabel ?? item.planLabel)}
                      </p>
                    </div>
                    <span
                      className={cn(
                        'shrink-0 rounded-full px-3 py-1 text-xs font-medium',
                        STATUS_STYLES[order.status] ?? STATUS_STYLES.waiting,
                      )}
                    >
                      {STATUS_LABELS[order.status] ?? order.status}
                    </span>
                  </li>
                )),
              )}
            </ul>
          )}
        </div>
      </div>
    </DashboardShell>
  )
}
