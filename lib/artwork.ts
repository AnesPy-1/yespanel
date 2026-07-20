import { categories, formatToman, getProduct, type CategoryId } from '@/lib/products'

function escapeXml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;')
}

function truncate(value: string, max: number) {
  if (value.length <= max) return value
  return `${value.slice(0, max - 1)}…`
}

function toDataUri(svg: string) {
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`
}

function buildArtwork({
  title,
  subtitle,
  badge,
  accent,
  secondary,
  accentSoft,
  kind,
}: {
  title: string
  subtitle: string
  badge: string
  accent: string
  secondary: string
  accentSoft: string
  kind: 'product' | 'category'
}) {
  const safeTitle = escapeXml(truncate(title, 28))
  const safeSubtitle = escapeXml(truncate(subtitle, 60))
  const safeBadge = escapeXml(truncate(badge, 24))
  const kindLabel = kind === 'product' ? 'PRODUCT' : 'CATEGORY'

  return toDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900" fill="none">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${secondary}" />
          <stop offset="55%" stop-color="${accentSoft}" />
          <stop offset="100%" stop-color="${accent}" />
        </linearGradient>
        <linearGradient id="panel" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="rgba(255,255,255,0.18)" />
          <stop offset="100%" stop-color="rgba(255,255,255,0.05)" />
        </linearGradient>
        <filter id="blur" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="36" />
        </filter>
      </defs>

      <rect width="1200" height="900" rx="48" fill="url(#bg)" />

      <circle cx="170" cy="150" r="150" fill="rgba(255,255,255,0.16)" filter="url(#blur)" />
      <circle cx="1010" cy="130" r="180" fill="rgba(255,255,255,0.12)" filter="url(#blur)" />
      <circle cx="1010" cy="780" r="210" fill="rgba(15,23,42,0.28)" filter="url(#blur)" />

      <rect x="64" y="64" width="1072" height="772" rx="40" fill="rgba(7,10,24,0.42)" stroke="rgba(255,255,255,0.18)" />

      <rect x="104" y="112" width="420" height="620" rx="34" fill="rgba(8,15,32,0.66)" stroke="rgba(255,255,255,0.1)" />
      <rect x="136" y="146" width="356" height="34" rx="17" fill="rgba(255,255,255,0.14)" />
      <text x="136" y="238" fill="#ffffff" font-size="54" font-family="Inter, ui-sans-serif, system-ui, sans-serif" font-weight="800">${safeTitle}</text>
      <text x="136" y="296" fill="rgba(255,255,255,0.78)" font-size="24" font-family="Inter, ui-sans-serif, system-ui, sans-serif" font-weight="500">${safeSubtitle}</text>

      <rect x="136" y="344" width="220" height="48" rx="24" fill="${accent}" opacity="0.24" />
      <text x="156" y="377" fill="#ffffff" font-size="20" font-family="Inter, ui-sans-serif, system-ui, sans-serif" font-weight="700">${safeBadge}</text>

      <rect x="136" y="428" width="356" height="110" rx="28" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.12)" />
      <rect x="160" y="458" width="180" height="16" rx="8" fill="rgba(255,255,255,0.88)" />
      <rect x="160" y="490" width="280" height="12" rx="6" fill="rgba(255,255,255,0.28)" />
      <rect x="160" y="510" width="210" height="12" rx="6" fill="rgba(255,255,255,0.2)" />

      <rect x="136" y="564" width="356" height="132" rx="28" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.12)" />
      <rect x="160" y="596" width="120" height="14" rx="7" fill="rgba(255,255,255,0.8)" />
      <rect x="160" y="626" width="250" height="12" rx="6" fill="rgba(255,255,255,0.24)" />
      <rect x="160" y="648" width="190" height="12" rx="6" fill="rgba(255,255,255,0.18)" />

      <rect x="584" y="132" width="504" height="572" rx="36" fill="url(#panel)" stroke="rgba(255,255,255,0.12)" />
      <rect x="626" y="174" width="420" height="190" rx="30" fill="rgba(8,15,32,0.72)" />
      <circle cx="682" cy="230" r="26" fill="${accent}" opacity="0.88" />
      <rect x="736" y="214" width="232" height="16" rx="8" fill="rgba(255,255,255,0.84)" />
      <rect x="736" y="246" width="184" height="12" rx="6" fill="rgba(255,255,255,0.24)" />
      <rect x="682" y="282" width="286" height="22" rx="11" fill="rgba(255,255,255,0.1)" />
      <rect x="682" y="318" width="156" height="22" rx="11" fill="rgba(255,255,255,0.08)" />

      <rect x="626" y="392" width="198" height="122" rx="26" fill="rgba(255,255,255,0.1)" />
      <rect x="842" y="392" width="204" height="122" rx="26" fill="rgba(255,255,255,0.08)" />
      <rect x="656" y="420" width="120" height="14" rx="7" fill="rgba(255,255,255,0.86)" />
      <rect x="656" y="450" width="78" height="12" rx="6" fill="rgba(255,255,255,0.24)" />
      <rect x="872" y="420" width="128" height="14" rx="7" fill="rgba(255,255,255,0.84)" />
      <rect x="872" y="450" width="92" height="12" rx="6" fill="rgba(255,255,255,0.22)" />

      <rect x="626" y="540" width="420" height="124" rx="28" fill="rgba(8,15,32,0.65)" stroke="rgba(255,255,255,0.12)" />
      <rect x="656" y="572" width="154" height="14" rx="7" fill="rgba(255,255,255,0.82)" />
      <rect x="656" y="600" width="282" height="12" rx="6" fill="rgba(255,255,255,0.24)" />
      <rect x="656" y="620" width="214" height="12" rx="6" fill="rgba(255,255,255,0.18)" />

      <rect x="84" y="758" width="180" height="44" rx="22" fill="rgba(255,255,255,0.15)" />
      <text x="104" y="788" fill="#ffffff" font-size="18" font-family="Inter, ui-sans-serif, system-ui, sans-serif" font-weight="700">${kindLabel}</text>
    </svg>
  `)
}

export function getProductArtwork(slug: string) {
  const product = getProduct(slug)
  if (!product) {
    return buildArtwork({
      title: 'Yespanel',
      subtitle: 'Premium digital products',
      badge: 'Curated catalog',
      accent: '#3B82F6',
      secondary: '#0F172A',
      accentSoft: '#1D4ED8',
      kind: 'product',
    })
  }

  return buildArtwork({
    title: product.name,
    subtitle: `${product.brand} · ${product.tagline}`,
    badge: `شروع از ${formatToman(product.fromPrice)}`,
    accent: product.color,
    secondary: '#0F172A',
    accentSoft: '#111827',
    kind: 'product',
  })
}

export function getCategoryArtwork(categoryId: CategoryId) {
  const category = categories.find((c) => c.id === categoryId)
  if (!category) {
    return buildArtwork({
      title: 'Category',
      subtitle: 'Browse products',
      badge: 'Collections',
      accent: '#8B5CF6',
      secondary: '#111827',
      accentSoft: '#312E81',
      kind: 'category',
    })
  }

  return buildArtwork({
    title: category.name,
    subtitle: truncate(category.description, 60),
    badge: 'دسته‌بندی',
    accent: category.id === 'telegram' ? '#3B82F6' : category.id === 'ai' ? '#8B5CF6' : '#22C55E',
    secondary: '#111827',
    accentSoft: '#1F2937',
    kind: 'category',
  })
}
