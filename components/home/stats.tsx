import { CheckCircle2, Clock, Headphones, Star } from 'lucide-react'
import { Reveal, StaggerGroup, StaggerItem } from '@/components/ui/reveal'

const stats = [
  { icon: CheckCircle2, value: '۱۲٬۰۰۰+', label: 'سفارش موفق', color: '#22C55E' },
  { icon: Star, value: '۴٫۹', label: 'رضایت مشتریان', color: '#F59E0B' },
  { icon: Headphones, value: '۲۴/۷', label: 'پشتیبانی دائمی', color: '#3B82F6' },
  { icon: Clock, value: 'آنی', label: 'تحویل سفارش', color: '#6366F1' },
]

export function Stats() {
  return (
    <section className="px-4 py-12 sm:px-6 lg:px-8">
      <StaggerGroup className="mx-auto grid max-w-6xl grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s) => (
          <StaggerItem key={s.label}>
            <div className="glass flex flex-col items-center gap-3 rounded-2xl px-4 py-8 text-center">
              <span
                className="flex size-12 items-center justify-center rounded-2xl"
                style={{ background: `color-mix(in srgb, ${s.color} 16%, transparent)` }}
              >
                <s.icon className="size-6" style={{ color: s.color }} />
              </span>
              <p className="text-2xl font-black text-foreground sm:text-3xl">{s.value}</p>
              <p className="text-sm text-muted-foreground">{s.label}</p>
            </div>
          </StaggerItem>
        ))}
      </StaggerGroup>
    </section>
  )
}
