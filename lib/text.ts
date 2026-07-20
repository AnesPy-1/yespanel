export function repairText(value: string | null | undefined): string {
  if (!value) return ''

  let current = value
  for (let i = 0; i < 2; i += 1) {
    if (!/[ÃØÙâ€]/.test(current)) return current
    try {
      const bytes = Uint8Array.from(current, (char) => char.charCodeAt(0) & 0xff)
      const decoded = new TextDecoder('utf-8').decode(bytes)
      if (!decoded || decoded === current) return current
      current = decoded
    } catch {
      return value
    }
  }

  return current
}
