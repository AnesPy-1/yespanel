import type { ReactNode } from 'react'

type RevealTag = 'div' | 'section' | 'li' | 'span'

export function Reveal({
  children,
  className,
  as = 'div',
}: {
  children: ReactNode
  delay?: number
  className?: string
  as?: RevealTag
}) {
  const Tag = as
  return <Tag className={className}>{children}</Tag>
}

export function StaggerGroup({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  return <div className={className}>{children}</div>
}

export function StaggerItem({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  return <div className={className}>{children}</div>
}
