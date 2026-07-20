'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import type { ReactNode } from 'react'
import { LayoutDashboard, LifeBuoy, LogOut, ShoppingBag, User } from 'lucide-react'
import { useAuth } from '@/components/providers/auth-provider'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const NAV = [
  { href: '/dashboard', label: 'داشبورد', icon: LayoutDashboard },
  { href: '/dashboard/orders', label: 'سفارش‌های من', icon: ShoppingBag },
  { href: '/dashboard/support', label: 'پشتیبانی', icon: LifeBuoy },
]

export function DashboardShell({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const { user, logout, loading } = useAuth()
  const displayName = [user?.first_name, user?.last_name].filter(Boolean).join(' ').trim() || user?.phone || 'کاربر واردشده'

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
        <aside className="lg:sticky lg:top-24 lg:h-fit">
          <div className="rounded-2xl border border-border bg-card p-4">
            <div className="flex items-center gap-3 rounded-xl bg-secondary/60 p-3">
              <div className="flex size-11 items-center justify-center rounded-full bg-primary/15 text-primary">
                <User className="size-5" />
              </div>
              <div className="min-w-0">
                <p className="truncate font-semibold">{displayName}</p>
                <p className="truncate text-xs text-muted-foreground" dir="ltr">
                  {user?.email ?? user?.phone ?? '---'}
                </p>
              </div>
            </div>

            {user ? (
              <div className="mt-3 grid gap-2 rounded-xl border border-border bg-background/60 p-3 text-xs text-muted-foreground">
                <p>
                  <span className="font-medium text-foreground">شناسه:</span>{' '}
                  <span dir="ltr">{user.id}</span>
                </p>
                <p>
                  <span className="font-medium text-foreground">شماره:</span>{' '}
                  <span dir="ltr">{user.phone}</span>
                </p>
                {user.email ? (
                  <p>
                    <span className="font-medium text-foreground">ایمیل:</span>{' '}
                    <span dir="ltr">{user.email}</span>
                  </p>
                ) : null}
              </div>
            ) : null}

            <nav className="mt-4 flex flex-col gap-1">
              {NAV.map((item) => {
                const active =
                  item.href === '/dashboard' ? pathname === '/dashboard' : pathname.startsWith(item.href)
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                      active
                        ? 'bg-primary text-primary-foreground'
                        : 'text-muted-foreground hover:bg-secondary hover:text-foreground',
                    )}
                  >
                    <item.icon className="size-5" />
                    {item.label}
                  </Link>
                )
              })}
              <Button
                type="button"
                variant="ghost"
                className="mt-2 flex items-center justify-start gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                onClick={async () => {
                  await logout()
                  router.push('/login')
                }}
                disabled={loading}
              >
                <LogOut className="size-5" />
                خروج از حساب
              </Button>
            </nav>
          </div>
        </aside>

        <div className="min-w-0">{children}</div>
      </div>
    </div>
  )
}
