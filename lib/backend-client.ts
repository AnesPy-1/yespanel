const API_BASE = process.env.NEXT_PUBLIC_BACKEND_API_URL ?? 'http://localhost:8000/api/v1'

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

function normalizeUuid(value: string | null | undefined) {
  if (!value) return null
  return UUID_RE.test(value) ? value : null
}

async function requestJSON<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...(init?.headers ?? {}),
    },
    credentials: 'include',
    ...init,
  })
  if (!response.ok) {
    const raw = await response.text()
    let message = raw
    try {
      const parsed = JSON.parse(raw) as { detail?: string; message?: string }
      message = parsed.detail ?? parsed.message ?? raw
    } catch {
      // keep raw body
    }
    throw new Error(message || `Request failed with ${response.status}`)
  }
  return (await response.json()) as T
}

export type BackendProduct = {
  id: string
  slug: string
  title: string
  description: string
  price: number
  cover_image?: string | null
  options?: Array<{
    id: string
    label: string
    base_price: number
    final_price?: number | null
    sort_order: number
    is_active: boolean
  }>
  category: {
    id: string
    slug: string
    title: string
    icon: string
  }
}

export type BackendOrderCreatePayload = {
  telegram_id: string
  items: Array<{
    product_slug: string
    product_option_id?: string | null
    quantity: number
    fields?: Record<string, string>
  }>
  notes?: string | null
  payment_method?: string | null
  coupon_code?: string | null
} | {
  product_slug: string
  telegram_id: string
  product_option_id?: string | null
  quantity?: number
  items?: never
  notes?: string | null
  payment_method?: string | null
  coupon_code?: string | null
}

export type BackendOrder = {
  id: string
  order_number: string
  telegram_id: string
  product: BackendProduct | null
  items: Array<{
    id: string
    product_slug: string
    product_title: string
    product_option_id?: string | null
    option_label_snapshot: string
    unit_price: number
    quantity: number
    line_total: number
    image?: string | null
  }>
  discount_amount: number
  coupon_code?: string | null
  total_amount: number
  status: string
  payment_method: string
  payment_status: string
  receipt_token?: string | null
  payment_url?: string | null
  payment_authority?: string | null
  created_at: string
}

export type BackendReceipt = {
  receipt_token: string
  order_number: string
  user_name: string
  telegram_id: string
  product: BackendProduct | null
  items: BackendOrder['items']
  discount_amount: number
  coupon_code?: string | null
  total_amount: number
  status: string
  payment_method: string
  payment_status: string
  created_at: string
  support_telegram_id: string
  support_bot_url: string
  instruction_text: string
  fallback_text: string
}

export type BackendConfirmPaymentOut = {
  order_id: string
  order_number: string
  gateway: string
  authority: string
  reference_id: string
  receipt_token: string
  receipt_url: string
  payment_status: string
  amount: number
  paid_at?: string | null
}

export type BackendInitiatePaymentOut = {
  gateway: string
  authority: string
  payment_url: string
}

export type BackendSiteSettings = {
  site_name: string
  site_tagline: string
  footer_text: string
  footer_description: string
  email: string
  phone: string
  address: string
  working_hours: string
  telegram_url: string
  instagram_url: string
  whatsapp_url: string
  linkedin_url: string
  youtube_url: string
  x_url: string
  support_telegram_id: string
  support_bot_url: string
  hero_banner_image?: string | null
}

export async function requestOtp(phone: string, flow: 'login' | 'register', name?: string) {
  return requestJSON<{ phone: string; cooldown_seconds: number }>('/auth/otp/request', {
    method: 'POST',
    body: JSON.stringify({ phone, flow, name: name ?? null }),
  })
}

export async function verifyOtp(phone: string, code: string, flow: 'login' | 'register', name?: string) {
  return requestJSON<{ access: string; refresh: string; user_id: string }>('/auth/otp/verify', {
    method: 'POST',
    body: JSON.stringify({ phone, code, flow, name: name ?? null }),
  })
}

export async function logoutBackend() {
  return requestJSON<{ ok: boolean }>('/auth/logout', {
    method: 'POST',
  })
}

export async function getCurrentUser() {
  return requestJSON<{
    id: string
    phone: string
    first_name?: string | null
    last_name?: string | null
    email?: string | null
    telegram_username?: string | null
    role: string
    status: string
    is_verified: boolean
  }>('/users/me')
}

export async function updateCurrentUser(payload: {
  phone?: string | null
  first_name?: string | null
  last_name?: string | null
  email?: string | null
}) {
  return requestJSON<{
    id: string
    phone: string
    first_name?: string | null
    last_name?: string | null
    email?: string | null
    telegram_username?: string | null
    role: string
    status: string
    is_verified: boolean
  }>('/users/me', {
    method: 'PATCH',
    body: JSON.stringify(payload),
  })
}

export async function createBackendOrder(payload: BackendOrderCreatePayload) {
  let normalizedPayload:
    | {
        telegram_id: string
        items: Array<{
          product_slug: string
          product_option_id?: string | null
          quantity: number
          fields?: Record<string, string>
        }>
        notes?: string | null
        payment_method?: string | null
        coupon_code?: string | null
      }
    | {
        telegram_id: string
        items: Array<{
          product_slug: string
          product_option_id?: string | null
          quantity: number
          fields?: Record<string, string>
        }>
        notes?: string | null
        payment_method?: string | null
        coupon_code?: string | null
      }

  if ('items' in payload && Array.isArray(payload.items)) {
    normalizedPayload = {
      telegram_id: payload.telegram_id,
      items: payload.items.map((item) => ({
        ...item,
        product_option_id: normalizeUuid(item.product_option_id),
      })),
      notes: payload.notes ?? null,
      payment_method: payload.payment_method ?? null,
      coupon_code: payload.coupon_code ?? null,
    }
  } else {
    const singlePayload = payload as Exclude<BackendOrderCreatePayload, { items: unknown }>
    normalizedPayload = {
      telegram_id: singlePayload.telegram_id,
      items: [
        {
          product_slug: singlePayload.product_slug,
          product_option_id: normalizeUuid(singlePayload.product_option_id),
          quantity: singlePayload.quantity ?? 1,
          fields: {},
        },
      ],
      notes: singlePayload.notes ?? null,
      payment_method: singlePayload.payment_method ?? null,
      coupon_code: singlePayload.coupon_code ?? null,
    }
  }

  return requestJSON<BackendOrder>('/orders/', {
    method: 'POST',
    body: JSON.stringify(normalizedPayload),
  })
}

export async function getBackendOrder(orderId: string) {
  return requestJSON<BackendOrder>(`/orders/${orderId}`)
}

export async function listBackendOrders() {
  return requestJSON<BackendOrder[]>('/orders/')
}

export async function initiateBackendPayment(orderId: string) {
  return requestJSON<BackendInitiatePaymentOut>('/payments/initiate', {
    method: 'POST',
    body: JSON.stringify({ order_id: orderId }),
  })
}

export async function verifyBackendPayment(authority: string, status?: string | null) {
  return requestJSON<BackendConfirmPaymentOut>('/payments/verify', {
    method: 'POST',
    body: JSON.stringify({ authority, status: status ?? null }),
  })
}

export async function confirmBackendOrderPayment(orderId: string, paymentReference?: string | null) {
  return requestJSON<BackendConfirmPaymentOut>('/payments/confirm', {
    method: 'POST',
    body: JSON.stringify({ order_id: orderId, payment_reference: paymentReference ?? null }),
  })
}

export async function getBackendReceipt(receiptToken: string) {
  return requestJSON<BackendReceipt>(`/orders/receipts/${receiptToken}`)
}

export async function getPublicSiteSettings() {
  return requestJSON<BackendSiteSettings>('/site-settings/public')
}
