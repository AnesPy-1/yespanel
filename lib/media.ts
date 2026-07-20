const DEFAULT_BACKEND_ORIGIN = process.env.NEXT_PUBLIC_BACKEND_API_URL ?? process.env.BACKEND_API_URL ?? 'http://localhost:8000/api/v1'

export function getBackendOrigin() {
  try {
    return new URL(DEFAULT_BACKEND_ORIGIN).origin
  } catch {
    return 'http://localhost:8000'
  }
}

export function resolveBackendAssetUrl(path?: string | null): string | null {
  if (!path) return null
  if (/^https?:\/\//i.test(path)) return path
  const normalizedPath = path.startsWith('/') ? path : `/${path}`
  return `${getBackendOrigin()}${normalizedPath}`
}
