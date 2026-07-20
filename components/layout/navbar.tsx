'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { type FormEvent, useEffect, useState } from 'react'
import { Grid2x2, Headphones, Home, Menu, Newspaper, Package, Phone, Search, ShoppingCart, X, type LucideIcon } from 'lucide-react'
import { useAuth } from '@/components/providers/auth-provider'
import { useCart } from '@/components/providers/cart-provider'
import { toPersianDigits } from '@/lib/products'
import { cn } from '@/lib/utils'

type NavLink = {
  href: string
  label: string
  icon: LucideIcon
}

const navigationLinks: NavLink[] = [
  { href: '/', label: 'خانه', icon: Home },
  { href: '/products', label: 'خدمات', icon: Package },
  { href: '/dashboard/orders', label: 'سفارش‌ها', icon: Grid2x2 },
  { href: '/#faq', label: 'وبلاگ', icon: Newspaper },
  { href: '/dashboard/support', label: 'پشتیبانی', icon: Headphones },
  { href: '/dashboard/support#contact', label: 'تماس با ما', icon: Phone },
]

function isActivePath(pathname: string, href: string) {
  if (href === '/') return pathname === '/'
  if (href.includes('#')) return pathname === href.split('#')[0]
  return pathname === href || pathname.startsWith(`${href}/`)
}

export function Navbar() {
  const pathname = usePathname()
  const router = useRouter()
  const { count } = useCart()
  const { isAuthenticated } = useAuth()
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [query, setQuery] = useState('')

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    setMenuOpen(false)
    setQuery('')
  }, [pathname])

  useEffect(() => {
    if (!menuOpen) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }

    window.addEventListener('keydown', onKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [menuOpen])

  const handleSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const value = query.trim()
    router.push(value ? `/products?q=${encodeURIComponent(value)}` : '/products')
    setMenuOpen(false)
  }

  const loginHref = isAuthenticated ? '/dashboard' : '/login'
  const loginLabel = isAuthenticated ? 'داشبورد' : 'ورود'

  return (
    <header
      className={cn(
        'sticky top-0 z-50 border-b border-slate-200/70 bg-white/95 backdrop-blur-xl transition-[box-shadow,border-color,background-color] duration-200',
        scrolled ? 'shadow-[0_8px_24px_rgba(15,23,42,0.06)]' : 'shadow-none',
      )}
    >
      <nav className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8" aria-label="ناوبری اصلی">
        <div className="hidden h-[72px] items-center gap-4 lg:flex">
          <Link href="/" className="flex shrink-0 items-center gap-3 rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-violet-500/20">
            <span className="flex size-11 items-center justify-center rounded-2xl bg-slate-900 text-white shadow-[0_10px_24px_rgba(15,23,42,0.12)]">
              <span className="text-lg font-black leading-none">Y</span>
            </span>
            <span className="flex flex-col leading-tight">
              <span className="text-[15px] font-black tracking-tight text-slate-900">Yespanel</span>
              <span className="text-[11px] font-medium text-slate-500">اشتراک‌های دیجیتال با تحویل فوری</span>
            </span>
          </Link>

          <div className="flex min-w-0 flex-1 items-center justify-center">
            <div className="inline-flex max-w-full items-center gap-1 rounded-full border border-slate-200 bg-slate-50 p-1 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
              {navigationLinks.map((link) => {
                const active = isActivePath(pathname, link.href)
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-[14px] font-semibold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/20',
                      active
                        ? 'bg-slate-900 text-white shadow-[0_10px_20px_rgba(15,23,42,0.12)]'
                        : 'text-slate-600 hover:bg-white hover:text-slate-950',
                    )}
                  >
                    <link.icon className="size-4 shrink-0" />
                    <span>{link.label}</span>
                  </Link>
                )
              })}
            </div>
          </div>

          <form
            onSubmit={handleSearchSubmit}
            role="search"
            aria-label="جستجوی محصولات"
            className="hidden h-12 min-w-[420px] max-w-[520px] flex-1 items-center rounded-[16px] border border-slate-200 bg-white px-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-[border-color,box-shadow,transform] duration-200 focus-within:border-violet-300 focus-within:shadow-[0_0_0_4px_rgba(139,92,246,0.12)] xl:flex"
          >
            <Search className="size-4 shrink-0 text-slate-400" aria-hidden="true" />
            <label className="sr-only" htmlFor="desktop-navbar-search">
              جستجو در محصولات
            </label>
            <input
              id="desktop-navbar-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="جستجوی اشتراک، سرویس یا برند..."
              className="mr-3 w-full min-w-0 bg-transparent text-[14px] text-slate-900 outline-none placeholder:text-slate-400"
            />
          </form>

          <div className="flex shrink-0 items-center gap-2">
            <Link
              href={loginHref}
              className="inline-flex h-12 items-center rounded-[14px] border border-slate-200 px-4 text-[14px] font-bold text-slate-700 transition duration-200 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/20"
            >
              {loginLabel}
            </Link>

            <Link
              href="/cart"
              aria-label="سبد خرید"
              className="relative inline-flex h-12 items-center gap-2 rounded-[14px] border border-violet-200 bg-violet-50 px-4 text-[14px] font-bold text-slate-900 shadow-[0_10px_24px_rgba(139,92,246,0.08)] transition duration-200 hover:-translate-y-0.5 hover:border-violet-300 hover:bg-violet-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/20"
            >
              <ShoppingCart className="size-4 text-violet-600" aria-hidden="true" />
              <span>سبد خرید</span>
              {count > 0 ? (
                <span className="absolute -left-1 -top-1 flex size-5 items-center justify-center rounded-full bg-slate-900 text-[10px] font-bold leading-none text-white shadow-lg shadow-slate-900/20">
                  {toPersianDigits(count)}
                </span>
              ) : null}
            </Link>
          </div>
        </div>

        <div className="flex h-16 items-center justify-between gap-3 lg:hidden">
          <Link href="/" className="flex items-center gap-3 rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-violet-500/20">
            <span className="flex size-10 items-center justify-center rounded-2xl bg-slate-900 text-white shadow-[0_10px_24px_rgba(15,23,42,0.12)]">
              <span className="text-base font-black leading-none">Y</span>
            </span>
            <span className="flex flex-col leading-tight">
              <span className="text-[15px] font-black tracking-tight text-slate-900">Yespanel</span>
              <span className="text-[11px] font-medium text-slate-500">خرید اشتراک‌های دیجیتال</span>
            </span>
          </Link>

          <div className="flex items-center gap-2">
            <Link
              href="/cart"
              aria-label="سبد خرید"
              className="relative inline-flex size-11 items-center justify-center rounded-[14px] border border-violet-200 bg-violet-50 text-slate-900 transition duration-200 hover:bg-violet-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/20"
            >
              <ShoppingCart className="size-5 text-violet-600" aria-hidden="true" />
              {count > 0 ? (
                <span className="absolute -left-1 -top-1 flex size-5 items-center justify-center rounded-full bg-slate-900 text-[10px] font-bold leading-none text-white">
                  {toPersianDigits(count)}
                </span>
              ) : null}
            </Link>

            <button
              type="button"
              onClick={() => setMenuOpen((value) => !value)}
              aria-controls="mobile-navigation-drawer"
              aria-expanded={menuOpen}
              aria-label={menuOpen ? 'بستن منو' : 'باز کردن منو'}
              className="inline-flex size-11 items-center justify-center rounded-[14px] border border-slate-200 bg-white text-slate-900 transition duration-200 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/20"
            >
              {menuOpen ? <X className="size-5" aria-hidden="true" /> : <Menu className="size-5" aria-hidden="true" />}
            </button>
          </div>
        </div>
      </nav>

      <div
        id="mobile-navigation-drawer"
        className={cn(
          'fixed inset-x-0 top-16 z-40 border-t border-slate-200 bg-white shadow-[0_24px_60px_rgba(15,23,42,0.12)] transition-[transform,opacity,visibility] duration-200 lg:hidden',
          menuOpen ? 'visible translate-y-0 opacity-100' : 'invisible -translate-y-2 opacity-0',
        )}
        aria-hidden={!menuOpen}
      >
        <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-[1400px] flex-col gap-6 overflow-y-auto px-4 py-5 sm:px-6">
          <form onSubmit={handleSearchSubmit} role="search" aria-label="جستجوی محصولات" className="flex items-center gap-3 rounded-[16px] border border-slate-200 bg-slate-50 px-4 py-3">
            <Search className="size-4 shrink-0 text-slate-400" aria-hidden="true" />
            <label className="sr-only" htmlFor="mobile-navbar-search">
              جستجو در محصولات
            </label>
            <input
              id="mobile-navbar-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="جستجوی اشتراک، سرویس یا برند..."
              className="w-full min-w-0 bg-transparent text-[14px] text-slate-900 outline-none placeholder:text-slate-400"
            />
          </form>

          <nav className="grid gap-2" aria-label="منوی موبایل">
            {navigationLinks.map((link) => {
              const active = isActivePath(pathname, link.href)
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'flex min-h-11 items-center gap-3 rounded-[14px] border px-4 py-3 text-[14px] font-semibold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/20',
                    active
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-950',
                  )}
                >
                  <link.icon className="size-4 shrink-0" aria-hidden="true" />
                  <span>{link.label}</span>
                </Link>
              )
            })}
          </nav>

          <div className="grid grid-cols-2 gap-3">
            <Link
              href={loginHref}
              className="inline-flex min-h-11 items-center justify-center rounded-[14px] border border-slate-200 bg-white px-4 text-[14px] font-bold text-slate-700 transition duration-200 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/20"
            >
              {loginLabel}
            </Link>
            <Link
              href="/cart"
              className="inline-flex min-h-11 items-center justify-center rounded-[14px] border border-violet-200 bg-violet-50 px-4 text-[14px] font-bold text-slate-900 transition duration-200 hover:bg-violet-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/20"
            >
              سبد خرید
            </Link>
          </div>
        </div>
      </div>
    </header>
  )
}
