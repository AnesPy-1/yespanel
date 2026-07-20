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
import type { CartItem } from '@/components/providers/cart-provider'
import { useAuth } from '@/components/providers/auth-provider'
import { listBackendOrders, type BackendOrder } from '@/lib/backend-client'
import { repairText } from '@/lib/text'

export type OrderStatus = 'created' | 'waiting' | 'processing' | 'completed' | 'failed' | 'cancelled'

export interface Order {
  id: string
  items: CartItem[]
  subtotal: number
  discount: number
  total: number
  coupon: string | null
  status: OrderStatus
  createdAt: number
  date?: number
  licenseKey?: string
  paymentUrl?: string | null
  customer: { name: string; email: string; phone: string }
}

interface OrdersContextValue {
  orders: Order[]
  createOrder: (data: Omit<Order, 'id' | 'createdAt' | 'status'>) => Order
  getOrder: (id: string) => Order | undefined
  refreshOrders: () => Promise<void>
}

const OrdersContext = createContext<OrdersContextValue | null>(null)
const STORAGE_KEY = 'yespanel-orders'

function normalizeCartItem(item: CartItem): CartItem {
  return {
    ...item,
    name: repairText(item.name),
    title: repairText(item.title),
    planLabel: repairText(item.planLabel),
    variantLabel: repairText(item.variantLabel),
    details: Object.fromEntries(
      Object.entries(item.details).map(([key, value]) => [repairText(key), repairText(value)]),
    ),
  }
}

function normalizeOrder(order: Order): Order {
  return {
    ...order,
    items: order.items.map(normalizeCartItem),
    customer: {
      name: repairText(order.customer.name),
      email: repairText(order.customer.email),
      phone: repairText(order.customer.phone),
    },
  }
}

function mapBackendStatus(order: BackendOrder): OrderStatus {
  if (order.payment_status === 'paid' || order.status === 'paid') return 'completed'
  if (order.status === 'cancelled' || order.payment_status === 'failed' || order.status === 'failed') {
    return 'failed'
  }
  if (order.status === 'processing') return 'processing'
  return 'waiting'
}

function mapBackendOrder(order: BackendOrder): Order {
  const items: CartItem[] = order.items.map((item) => ({
    id: item.id,
    slug: item.product_slug,
    name: repairText(item.product_title),
    title: repairText(item.product_title),
    icon: '',
    color: '',
    image: item.image ?? undefined,
    quantity: item.quantity,
    unitPrice: item.unit_price,
    optionLabel: repairText(item.option_label_snapshot || ''),
    planLabel: repairText(item.option_label_snapshot || ''),
    variantLabel: repairText(item.option_label_snapshot || ''),
    details: {},
  }))

  const total = order.total_amount
  const subtotal = total + (order.discount_amount ?? 0)
  const createdAt = Date.parse(order.created_at)

  return normalizeOrder({
    id: order.id,
    items,
    subtotal,
    discount: order.discount_amount ?? 0,
    total,
    coupon: order.coupon_code ?? null,
    status: mapBackendStatus(order),
    createdAt: Number.isNaN(createdAt) ? Date.now() : createdAt,
    date: Number.isNaN(createdAt) ? Date.now() : createdAt,
    licenseKey:
      order.payment_status === 'paid'
        ? order.receipt_token ?? order.order_number
        : undefined,
    paymentUrl: order.payment_url ?? null,
    customer: {
      name: order.order_number,
      email: '',
      phone: order.telegram_id,
    },
  })
}

function loadSeedOrders(): Order[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as Order[]
    return parsed.map(normalizeOrder)
  } catch {
    return []
  }
}

function persistOrders(next: Order[]) {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next.map(normalizeOrder)))
  } catch {
    // ignore storage failures
  }
}

export function OrdersProvider({ children }: { children: ReactNode }) {
  const { user, loading: authLoading } = useAuth()
  const [orders, setOrders] = useState<Order[]>(() => loadSeedOrders())

  const refreshOrders = useCallback(async () => {
    try {
      const backendOrders = await listBackendOrders()
      const next = backendOrders.map(mapBackendOrder)
      setOrders(next)
      persistOrders(next)
    } catch {
      // Keep whatever we already have if the backend is temporarily unavailable.
    }
  }, [])

  useEffect(() => {
    if (authLoading) return
    if (user?.id) {
      void refreshOrders()
      return
    }
    setOrders(loadSeedOrders())
  }, [authLoading, user?.id, refreshOrders])

  const createOrder = useCallback<OrdersContextValue['createOrder']>(
    (data) => {
      const orderId =
        typeof crypto !== 'undefined' && 'randomUUID' in crypto
          ? crypto.randomUUID()
          : `order-${Math.random().toString(36).slice(2, 10)}`
      const order = normalizeOrder({
        ...data,
        id: orderId,
        createdAt: Date.now(),
        date: Date.now(),
        licenseKey: orderId,
        paymentUrl: null,
        status: 'created',
      })
      const next = [order, ...orders]
      setOrders(next)
      persistOrders(next)
      return order
    },
    [orders],
  )

  const getOrder = useCallback((id: string) => orders.find((o) => o.id === id), [orders])

  const value = useMemo(
    () => ({
      orders,
      createOrder,
      getOrder,
      refreshOrders,
    }),
    [orders, createOrder, getOrder, refreshOrders],
  )

  return <OrdersContext.Provider value={value}>{children}</OrdersContext.Provider>
}

export function useOrders() {
  const ctx = useContext(OrdersContext)
  if (!ctx) throw new Error('useOrders must be used within OrdersProvider')
  return ctx
}
