import { cn } from '@/lib/utils'

export function GlowBackground({ className }: { className?: string }) {
  return (
    <div className={cn('pointer-events-none absolute inset-0 -z-10 overflow-hidden', className)}>
      <div
        className="absolute inset-0 opacity-60"
        style={{
          backgroundImage:
            'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.06) 1px, transparent 0)',
          backgroundSize: '40px 40px',
          maskImage: 'radial-gradient(ellipse 80% 60% at 50% 0%, black 40%, transparent 100%)',
        }}
      />
      <div
        aria-hidden
        className="absolute -top-32 right-1/4 size-[36rem] animate-pulse rounded-full blur-3xl"
        style={{ background: 'radial-gradient(circle, rgba(59,130,246,0.28), transparent 65%)' }}
      />
      <div
        aria-hidden
        className="absolute -top-20 left-1/4 size-[32rem] animate-pulse rounded-full blur-3xl [animation-delay:1.25s]"
        style={{ background: 'radial-gradient(circle, rgba(99,102,241,0.24), transparent 65%)' }}
      />
    </div>
  )
}
