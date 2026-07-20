'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { useAuth } from '@/components/providers/auth-provider'

export interface CartItem {
  id: string
  slug: string
  name: string
  title?: string
  icon: string
  color: string
  image?: string | null
  optionId?: string | null
  optionLabel?: string | null
  optionBasePrice?: number | null
  optionFinalPrice?: number | null
  planSlug?: string
  planLabel?: string
  variantLabel?: string
  unitPrice: number
  price?: number
  quantity: number
  details: Record<string, string>
  fields?: Record<string, string>
}

interface CartContextValue {
  items: CartItem[]
  addItem: (item: Omit<CartItem, 'id'>) => void
  removeItem: (id: string) => void
  updateQuantity: (id: string, quantity: number) => void
  clear: () => void
  count: number
  subtotal: number
  coupon: string | null
  discount: number
  applyCoupon: (code: string) => boolean
  removeCoupon: () => void
  total: number
}

const COUPONS: Record<string, number> = {
  YES10: 0.1,
  WELCOME: 0.15,
  VIP20: 0.2,
}

const GUEST_STORAGE_KEY = 'yespanel-cart-guest'

const CartContext = createContext<CartContextValue | null>(null)

function getUserStorageKey(userId: string) {
  return `yespanel-cart-user:${userId}`
}

function buildItemKey(item: Omit<CartItem, 'id'>) {
  return JSON.stringify({
    slug: item.slug,
    optionId: item.optionId ?? item.planSlug ?? null,
    fields: Object.fromEntries(Object.entries(item.fields ?? {}).sort(([a], [b]) => a.localeCompare(b))),
  })
}

function mergeItems(items: CartItem[]) {
  const merged: CartItem[] = []
  for (const item of items) {
    const key = buildItemKey(item)
    const existing = merged.find((current) => buildItemKey(current) === key)
    if (existing) {
      existing.quantity += item.quantity
      continue
    }
    merged.push(item)
  }
  return merged
}

function readStorage(storage: Storage, key: string) {
  const raw = storage.getItem(key)
  if (!raw) return null
  try {
    return JSON.parse(raw) as { items?: CartItem[]; coupon?: string | null }
  } catch {
    return null
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const { user, loading: authLoading } = useAuth()
  const [items, setItems] = useState<CartItem[]>([])
  const [coupon, setCoupon] = useState<string | null>(null)
  const [hydrated, setHydrated] = useState(false)
  const [scope, setScope] = useState<'guest' | 'user'>('guest')
  const [loadedUserId, setLoadedUserId] = useState<string | null>(null)

  useEffect(() => {
    if (authLoading) return

    if (user?.id) {
      const userKey = getUserStorageKey(user.id)
      const guestState = typeof window !== 'undefined' ? readStorage(window.localStorage, GUEST_STORAGE_KEY) : null
      const userState = typeof window !== 'undefined' ? readStorage(window.localStorage, userKey) : null
      const mergedItems = mergeItems([...(userState?.items ?? []), ...(guestState?.items ?? [])])
      setItems(mergedItems)
      setCoupon(userState?.coupon ?? guestState?.coupon ?? null)
      setScope('user')
      setLoadedUserId(user.id)
      setHydrated(true)

      try {
        window.localStorage.setItem(userKey, JSON.stringify({ items: mergedItems, coupon: userState?.coupon ?? guestState?.coupon ?? null }))
        window.localStorage.removeItem(GUEST_STORAGE_KEY)
      } catch {
        // ignore persistence errors
      }
      return
    }

    const guestState = typeof window !== 'undefined' ? readStorage(window.localStorage, GUEST_STORAGE_KEY) : null
    setItems(mergeItems(guestState?.items ?? []))
    setCoupon(guestState?.coupon ?? null)
    setScope('guest')
    setLoadedUserId(null)
    setHydrated(true)
  }, [authLoading, user?.id])

  useEffect(() => {
    if (!hydrated) return

    const storageKey = scope === 'user' && loadedUserId ? getUserStorageKey(loadedUserId) : GUEST_STORAGE_KEY
    try {
      window.localStorage.setItem(storageKey, JSON.stringify({ items, coupon }))
    } catch {
      // ignore persistence errors
    }
  }, [items, coupon, hydrated, scope, loadedUserId])

  const addItem = useCallback((item: Omit<CartItem, 'id'>) => {
    setItems((prev) => {
      const key = buildItemKey(item)
      const existing = prev.find((current) => buildItemKey(current) === key)
      if (existing) {
        return prev.map((current) =>
          current.id === existing.id ? { ...current, quantity: current.quantity + item.quantity } : current,
        )
      }
      return [...prev, { ...item, id: `${item.slug}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}` }]
    })
  }, [])

  const removeItem = useCallback((id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id))
  }, [])

  const updateQuantity = useCallback((id: string, quantity: number) => {
    setItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, quantity: Math.max(1, quantity) } : i)),
    )
  }, [])

  const clear = useCallback(() => {
    setItems([])
    setCoupon(null)
  }, [])

  const subtotal = useMemo(
    () => items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0),
    [items],
  )

  const discount = useMemo(() => {
    if (!coupon) return 0
    return Math.round(subtotal * (COUPONS[coupon] ?? 0))
  }, [coupon, subtotal])

  const applyCoupon = useCallback((code: string) => {
    const normalized = code.trim().toUpperCase()
    if (COUPONS[normalized] !== undefined) {
      setCoupon(normalized)
      return true
    }
    return false
  }, [])

  const removeCoupon = useCallback(() => setCoupon(null), [])

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      addItem,
      removeItem,
      updateQuantity,
      clear,
      count: items.reduce((sum, i) => sum + i.quantity, 0),
      subtotal,
      coupon,
      discount,
      applyCoupon,
      removeCoupon,
      total: Math.max(0, subtotal - discount),
    }),
    [items, addItem, removeItem, updateQuantity, clear, subtotal, coupon, discount, applyCoupon, removeCoupon],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used within CartProvider')
  return ctx
}
