import Link from 'next/link'
import { Home, Search, Compass } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { GlowBackground } from '@/components/ui/glow-background'

export default function NotFound() {
  return (
    <div className="relative flex min-h-[calc(100vh-4rem)] items-center justify-center overflow-hidden px-4 py-16">
      <GlowBackground />
      <div className="flex max-w-lg flex-col items-center text-center">
        <div className="flex size-20 items-center justify-center rounded-2xl bg-primary/15 text-primary">
          <Compass className="size-10" />
        </div>
        <p className="mt-8 font-display text-7xl font-black tracking-tight text-primary sm:text-8xl">
          ۴۰۴
        </p>
        <h1 className="mt-4 font-display text-2xl font-bold text-balance sm:text-3xl">
          صفحه مورد نظر پیدا نشد
        </h1>
        <p className="mt-3 text-pretty text-muted-foreground">
          به نظر می‌رسد صفحه‌ای که دنبال آن هستید حذف شده یا آدرس آن تغییر کرده است.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Button asChild size="lg">
            <Link href="/">
              <Home className="size-5" />
              بازگشت به خانه
            </Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link href="/products">
              <Search className="size-5" />
              مشاهده محصولات
            </Link>
          </Button>
        </div>
      </div>
    </div>
  )
}
