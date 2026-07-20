import Image from 'next/image'
import { cn } from '@/lib/utils'

const BLUR_DATA_URL =
  'data:image/svg+xml;charset=UTF-8,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 16 16%22%3E%3Crect width=%2216%22 height=%2216%22 rx=%223%22 fill=%22%230b1020%22/%3E%3C/svg%3E'

export function ArtworkImage({
  src,
  alt,
  className,
  priority = false,
  sizes = '100vw',
}: {
  src: string
  alt: string
  className?: string
  priority?: boolean
  sizes?: string
}) {
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      placeholder="blur"
      blurDataURL={BLUR_DATA_URL}
      unoptimized={src.startsWith('data:')}
      draggable={false}
      className={cn('object-cover', className)}
    />
  )
}
