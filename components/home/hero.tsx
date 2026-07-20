import Link from 'next/link'
import { ArrowLeft, BadgeCheck, Headphones, ShieldCheck, Sparkles, Zap } from 'lucide-react'
import { GlowBackground } from '@/components/ui/glow-background'
import { Button } from '@/components/ui/button'

export function Hero() {
  return (
    <section dir="rtl" className="relative isolate overflow-hidden pb-[96px] pt-20">
      <GlowBackground />

      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute right-1/4 top-16 size-[34rem] rounded-full bg-[radial-gradient(circle,rgba(59,130,246,0.18),transparent_68%)] blur-3xl" />
        <div className="absolute left-1/5 top-24 size-[30rem] rounded-full bg-[radial-gradient(circle,rgba(99,102,241,0.14),transparent_68%)] blur-3xl" />
      </div>

      <div className="mx-auto grid max-w-[1280px] grid-cols-1 items-center gap-12 px-6 lg:grid-cols-[1.02fr_0.98fr] lg:gap-16 xl:gap-24">
        <div className="order-2 lg:order-1">
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              { icon: ShieldCheck, title: 'پرداخت امن', description: 'مسیر خرید شفاف و قابل پیگیری' },
              { icon: Headphones, title: 'پشتیبانی واقعی', description: 'همراهی در تمام مراحل سفارش' },
              { icon: Zap, title: 'تحویل فوری', description: 'پردازش سریع سفارش‌های آماده' },
              { icon: BadgeCheck, title: 'تجربه ساده', description: 'خرید بدون متن اضافی و شلوغی' },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-[26px] border border-white/10 bg-white/[0.04] p-5 shadow-[0_18px_50px_rgba(2,6,23,0.2)] backdrop-blur-xl"
              >
                <div className="flex items-center gap-3">
                  <span className="flex size-11 items-center justify-center rounded-2xl bg-white/8 text-[#7ea2ff]">
                    <item.icon className="size-5" />
                  </span>
                  <div>
                    <p className="font-semibold text-white">{item.title}</p>
                    <p className="mt-1 text-xs leading-6 text-white/60">{item.description}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="order-1 lg:order-2">
          <div className="mx-auto flex w-full max-w-[560px] flex-col items-center text-center lg:mr-auto lg:items-end lg:text-right">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/75 backdrop-blur-md">
              <span className="size-2 rounded-full bg-emerald-400 shadow-[0_0_18px_rgba(52,211,153,0.85)]" />
              خرید دیجیتال با مسیر کوتاه و روشن
            </div>

            <h1 className="mt-6 text-balance text-4xl font-black leading-[1.18] tracking-[-0.04em] text-white sm:text-5xl lg:text-[4.15rem]">
              اشتراک‌های دیجیتال
              <span className="block text-[#8ea7ff]">با تحویل فوری و پشتیبانی واقعی</span>
            </h1>

            <p className="mt-6 max-w-[560px] text-pretty text-base leading-8 text-white/68 sm:text-lg lg:mr-0">
              انتخاب اشتراک، پرداخت و دریافت فعال‌سازی را در یک مسیر ساده و بدون شلوغی تجربه کنید.
            </p>

            <div className="mt-8 flex w-full flex-col gap-3 sm:flex-row lg:justify-start">
              <Button asChild className="h-14 rounded-2xl bg-[#4f7cff] px-6 text-base font-semibold text-white shadow-[0_18px_40px_rgba(79,124,255,0.28)] hover:bg-[#4069e5]">
                <Link href="/products" className="inline-flex items-center gap-2">
                  مشاهده محصولات
                  <ArrowLeft className="size-5" />
                </Link>
              </Button>
              <Button asChild variant="ghost" className="h-14 rounded-2xl border border-white/10 bg-white/4 px-6 text-base font-semibold text-white hover:bg-white/8">
                <Link href="/support" className="inline-flex items-center gap-2">
                  راهنمای خرید
                  <Sparkles className="size-5" />
                </Link>
              </Button>
            </div>

            <div className="mt-8 grid gap-3 sm:grid-cols-3">
              <div className="rounded-[22px] border border-white/8 bg-white/4 p-4 text-right">
                <div className="flex items-center gap-2 text-[#4f7cff]">
                  <ShieldCheck className="size-5" />
                  <span className="text-sm font-medium text-white/70">پرداخت امن</span>
                </div>
                <p className="mt-2 text-sm text-white/50">بدون متن اضافه و تبلیغات اضافی</p>
              </div>
              <div className="rounded-[22px] border border-white/8 bg-white/4 p-4 text-right">
                <div className="flex items-center gap-2 text-[#60a5fa]">
                  <Headphones className="size-5" />
                  <span className="text-sm font-medium text-white/70">پشتیبانی ۲۴/۷</span>
                </div>
                <p className="mt-2 text-sm text-white/50">پاسخ‌گویی واقعی و سریع</p>
              </div>
              <div className="rounded-[22px] border border-white/8 bg-white/4 p-4 text-right">
                <div className="flex items-center gap-2 text-[#f59e0b]">
                  <Zap className="size-5" />
                  <span className="text-sm font-medium text-white/70">تحویل فوری</span>
                </div>
                <p className="mt-2 text-sm text-white/50">رسیدگی سریع پس از ثبت سفارش</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
