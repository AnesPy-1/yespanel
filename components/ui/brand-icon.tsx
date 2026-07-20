import {
  Send,
  Star,
  Users,
  Rocket,
  Sparkles,
  Crown,
  Bot,
  Zap,
  Gem,
  Music,
  type LucideIcon,
} from 'lucide-react'
import { cn } from '@/lib/utils'

const iconMap: Record<string, LucideIcon> = {
  Send,
  Star,
  Users,
  Rocket,
  Sparkles,
  Crown,
  Bot,
  Zap,
  Gem,
  Music,
}

export function BrandIcon({
  name,
  color,
  className,
  size = 'md',
}: {
  name: string
  color?: string
  className?: string
  size?: 'sm' | 'md' | 'lg'
}) {
  const Icon = iconMap[name] ?? Sparkles
  const box = size === 'lg' ? 'size-14' : size === 'sm' ? 'size-9' : 'size-11'
  const inner = size === 'lg' ? 'size-7' : size === 'sm' ? 'size-4.5' : 'size-5.5'

  return (
    <div
      className={cn(
        'flex shrink-0 items-center justify-center rounded-2xl border border-border',
        box,
        className,
      )}
      style={{
        background: color ? `color-mix(in srgb, ${color} 16%, transparent)` : undefined,
      }}
    >
      <Icon className={inner} style={{ color: color ?? undefined }} strokeWidth={1.75} />
    </div>
  )
}
