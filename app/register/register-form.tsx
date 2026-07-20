'use client'

import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useMemo, useState } from 'react'
import { Loader2, MessageSquareText, Phone, ShieldCheck, UserPlus, CheckCircle2 } from 'lucide-react'
import { AuthCard } from '@/components/auth/auth-card'
import { useAuth } from '@/components/providers/auth-provider'
import { Button } from '@/components/ui/button'
import { FieldLabel, Input } from '@/components/ui/field'
import { useToast } from '@/components/providers/toast-provider'
import { requestOtp, verifyOtp } from '@/lib/backend-client'
import { cn } from '@/lib/utils'

export function RegisterForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const redirectTo = useMemo(() => searchParams.get('redirect') || '/dashboard', [searchParams])
  const { refreshUser, isAuthenticated, loading: authLoading } = useAuth()
  const { toast } = useToast()
  const [step, setStep] = useState<'form' | 'otp'>('form')
  const [loading, setLoading] = useState(false)
  const [cooldown, setCooldown] = useState(0)
  const [form, setForm] = useState({ name: '', phone: '', code: '' })

  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      router.replace('/dashboard')
    }
  }, [authLoading, isAuthenticated, router])

  function update(key: keyof typeof form, value: string) {
    setForm((f) => ({ ...f, [key]: value }))
  }

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name.trim() || !form.phone.trim()) {
      toast('نام و شماره موبایل را کامل وارد کنید.', 'error')
      return
    }
    setLoading(true)
    try {
      const result = await requestOtp(form.phone.trim(), 'register', form.name.trim())
      setStep('otp')
      setCooldown(result.cooldown_seconds)
      toast(`کد ثبت‌نام برای ${result.phone} ارسال شد.`, 'success')
      const timer = window.setInterval(() => {
        setCooldown((current) => {
          if (current <= 1) {
            window.clearInterval(timer)
            return 0
          }
          return current - 1
        })
      }, 1000)
    } catch (error) {
      const message = error instanceof Error ? error.message : 'ارسال کد با خطا مواجه شد.'
      toast(message.includes('قبلاً ثبت شده') ? `${message} به صفحه ورود بروید.` : message, 'error')
      if (message.includes('قبلاً ثبت شده')) {
        router.push(`/login?redirect=${encodeURIComponent(redirectTo)}`)
      }
    } finally {
      setLoading(false)
    }
  }

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.code.trim()) {
      toast('کد تأیید را وارد کنید.', 'error')
      return
    }
    setLoading(true)
    try {
      await verifyOtp(form.phone.trim(), form.code.trim(), 'register', form.name.trim())
      await refreshUser()
      toast('ثبت‌نام با موفقیت انجام شد.', 'success')
      router.push(redirectTo)
    } catch (error) {
      toast(error instanceof Error ? error.message : 'تأیید کد با خطا مواجه شد.', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthCard
      title="ساخت حساب کاربری"
      subtitle="ثبت‌نام فقط با شماره موبایل و کد یک‌بارمصرف انجام می‌شود."
      footer={
        <>
          قبلا ثبت‌نام کرده‌اید؟{' '}
          <Link href={`/login?redirect=${encodeURIComponent(redirectTo)}`} className="font-medium text-primary hover:underline">
            ورود
          </Link>
        </>
      }
    >
      {step === 'form' ? (
        <form onSubmit={handleRequestOtp} className="flex flex-col gap-4">
          <div>
            <FieldLabel htmlFor="name">نام و نام خانوادگی</FieldLabel>
            <div className="relative">
              <UserPlus className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="name"
                value={form.name}
                onChange={(e) => update('name', e.target.value)}
                placeholder="نام شما"
                className="pr-10"
              />
            </div>
          </div>

          <div>
            <FieldLabel htmlFor="phone">شماره موبایل</FieldLabel>
            <div className="relative">
              <Phone className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="phone"
                dir="ltr"
                value={form.phone}
                onChange={(e) => update('phone', e.target.value)}
                placeholder="09123456789"
                className="pr-10 text-left"
              />
            </div>
          </div>

          <Button type="submit" size="lg" className="mt-2 w-full gap-2" disabled={loading}>
            {loading ? <Loader2 className="size-5 animate-spin" /> : <MessageSquareText className="size-5" />}
            <span>دریافت کد ثبت‌نام</span>
          </Button>
        </form>
      ) : (
        <form onSubmit={handleVerifyOtp} className="flex flex-col gap-4">
          <div className="flex items-center justify-between rounded-xl border border-border bg-secondary/30 px-4 py-3">
            <div className="flex items-center gap-2">
              <ShieldCheck className="size-4 text-success" />
              <span className="text-sm text-muted-foreground">کد برای {form.phone.trim()} ارسال شد</span>
            </div>
            <button
              type="button"
              onClick={() => setStep('form')}
              className="text-xs text-primary hover:underline"
            >
              تغییر اطلاعات
            </button>
          </div>

          <div>
            <FieldLabel htmlFor="code">کد تأیید</FieldLabel>
            <Input
              id="code"
              dir="ltr"
              value={form.code}
              onChange={(e) => update('code', e.target.value)}
              placeholder="123456"
              className="text-left tracking-[0.4em]"
            />
          </div>

          <Button type="submit" size="lg" className="mt-2 w-full gap-2" disabled={loading}>
            {loading ? <Loader2 className="size-5 animate-spin" /> : <CheckCircle2 className="size-5" />}
            <span>تکمیل ثبت‌نام</span>
          </Button>

          <button
            type="button"
            disabled={cooldown > 0 || loading}
            onClick={async () => {
              try {
                const result = await requestOtp(form.phone.trim(), 'register', form.name.trim())
                setCooldown(result.cooldown_seconds)
                toast('کد دوباره ارسال شد.', 'success')
              } catch (error) {
                toast(error instanceof Error ? error.message : 'ارسال مجدد کد با خطا مواجه شد.', 'error')
              }
            }}
            className={cn(
              'text-sm transition-colors',
              cooldown > 0 ? 'cursor-not-allowed text-muted-foreground' : 'text-primary hover:underline',
            )}
          >
            {cooldown > 0 ? `ارسال مجدد تا ${cooldown} ثانیه دیگر` : 'ارسال مجدد کد'}
          </button>
        </form>
      )}
    </AuthCard>
  )
}
