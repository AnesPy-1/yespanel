import Image from 'next/image'
import Link from 'next/link'
import { ArrowLeft, Send, Sparkles, Music } from 'lucide-react'
import { Reveal, StaggerGroup, StaggerItem } from '@/components/ui/reveal'
import type { Category, CategoryId } from '@/lib/products'
import { toPersianDigits } from '@/lib/products'
import { getCategoryArtwork } from '@/lib/artwork'

const iconMap = { Send, Sparkles, Music }

export function CategoriesSection({
  categories,
  counts,
}: {
  categories: Category[]
  counts: Record<CategoryId, number>
}) {
  return (
    <section className="px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <Reveal className="mb-10 text-center">
          <span className="text-sm font-medium text-primary">دسته‌بندی‌ها</span>
          <h2 className="mt-2 text-balance text-3xl font-bold sm:text-4xl">
            هر آنچه نیاز دارید، یکجا
          </h2>
        </Reveal>

        <StaggerGroup className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {categories.map((cat) => {
            const Icon = iconMap[cat.icon as keyof typeof iconMap] ?? Sparkles
            const count = counts[cat.id] ?? 0
            return (
              <StaggerItem key={cat.id} className="h-full">
                <Link href="/products" className="block h-full">
                  <div className="glass group flex h-full flex-col overflow-hidden rounded-2xl transition-colors hover:border-primary/40">
                    <div className="relative aspect-[16/10] overflow-hidden border-b border-border/60">
                      <Image
                        src={getCategoryArtwork(cat.id)}
                        alt={cat.name}
                        fill
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-black/5 to-transparent" />
                      <span className="absolute left-4 top-4 flex items-center gap-2 rounded-full bg-black/30 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-md">
                        <Icon className="size-3.5" strokeWidth={2} />
                        {toPersianDigits(count)} محصول
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col gap-4 p-6">
                      <div className="flex items-start gap-3">
                        <span className="brand-gradient flex size-12 shrink-0 items-center justify-center rounded-2xl shadow-lg shadow-primary/20">
                          <Icon className="size-6 text-white" strokeWidth={1.75} />
                        </span>
                        <div>
                          <h3 className="text-xl font-bold">{cat.name}</h3>
                          <p className="mt-1.5 text-sm text-muted-foreground">{cat.description}</p>
                        </div>
                      </div>

                      <div className="mt-auto flex items-center justify-between border-t border-border pt-4">
                        <span className="text-sm text-muted-foreground">
                          {toPersianDigits(count)} محصول
                        </span>
                        <ArrowLeft className="size-4 text-primary transition-transform group-hover:-translate-x-1" />
                      </div>
                    </div>
                  </div>
                </Link>
              </StaggerItem>
            )
          })}
        </StaggerGroup>
      </div>
    </section>
  )
}
