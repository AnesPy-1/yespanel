import Link from 'next/link'
import type { ReactNode } from 'react'
import { Sparkles } from 'lucide-react'
import { GlowBackground } from '@/components/ui/glow-background'

export function AuthCard({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string
  subtitle: string
  children: ReactNode
  footer: ReactNode
}) {
  return (
    <div className="relative flex min-h-[calc(100vh-4rem)] items-center justify-center overflow-hidden px-4 py-12">
      <GlowBackground />
      <div className="w-full max-w-md">
        <div className="mb-8 flex flex-col items-center text-center">
          <Link
            href="/"
            className="flex items-center gap-2 rounded-xl bg-primary/15 px-4 py-2 text-primary"
          >
            <Sparkles className="size-5" />
            <span className="font-display text-lg font-bold">Yespanel</span>
          </Link>
          <h1 className="mt-6 font-display text-2xl font-bold">{title}</h1>
          <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-6 shadow-xl shadow-black/30 sm:p-8">
          {children}
        </div>

        <p className="mt-6 text-center text-sm text-muted-foreground">{footer}</p>
      </div>
    </div>
  )
}
