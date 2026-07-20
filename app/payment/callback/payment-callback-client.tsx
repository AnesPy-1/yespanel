'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2, ShieldCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { verifyBackendPayment } from '@/lib/backend-client'

export function PaymentCallbackClient({
  authority,
  status,
}: {
  authority: string | null
  status: string | null
}) {
  const router = useRouter()
  const [message, setMessage] = useState('در حال بررسی پرداخت...')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!authority) {
      setError('اطلاعات پرداخت ناقص است.')
      setMessage('بازگشت از درگاه انجام شد اما شناسه پرداخت یافت نشد.')
      return
    }

    let active = true

    async function verify() {
      try {
        const result = await verifyBackendPayment(authority, status)
        if (!active) return
        setMessage('پرداخت با موفقیت بررسی شد. در حال انتقال...')
        router.replace(`/order-success/${result.order_id}`)
      } catch (err) {
        if (!active) return
        setError(err instanceof Error ? err.message : 'تأیید پرداخت ناموفق بود.')
        setMessage('پرداخت در حال بررسی بود اما تأیید نهایی انجام نشد.')
      }
    }

    void verify()

    return () => {
      active = false
    }
  }, [authority, router, status])

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-2xl flex-col items-center justify-center px-4 py-16 text-center">
      <div className="flex size-20 items-center justify-center rounded-full bg-primary/15 text-primary ring-8 ring-primary/5">
        {error ? <ShieldCheck className="size-10" /> : <Loader2 className="size-10 animate-spin" />}
      </div>
      <h1 className="mt-6 text-3xl font-black">{error ? 'پرداخت نیاز به بررسی دارد' : 'در حال بررسی پرداخت'}</h1>
      <p className="mt-3 max-w-lg text-muted-foreground">{message}</p>
      {error ? <p className="mt-4 text-sm text-destructive">{error}</p> : null}
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Button asChild>
          <Link href="/dashboard">بازگشت به داشبورد</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/checkout">بازگشت به checkout</Link>
        </Button>
      </div>
    </div>
  )
}
