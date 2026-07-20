'use client'

import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useMemo, useState } from 'react'
import { CheckCircle2, Loader2, MessageSquareText, Phone, ShieldCheck } from 'lucide-react'
import { AuthCard } from '@/components/auth/auth-card'
import { useAuth } from '@/components/providers/auth-provider'
import { Button } from '@/components/ui/button'
import { FieldLabel, Input } from '@/components/ui/field'
import { useToast } from '@/components/providers/toast-provider'
import { requestOtp, verifyOtp } from '@/lib/backend-client'
import { cn } from '@/lib/utils'

export function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const redirectTo = useMemo(() => searchParams.get('redirect') || '/dashboard', [searchParams])
  const { refreshUser, isAuthenticated, loading: authLoading } = useAuth()
  const { toast } = useToast()
  const [step, setStep] = useState<'phone' | 'otp'>('phone')
  const [phone, setPhone] = useState('')
  const [code, setCode] = useState('')
  const [loading, setLoading] = useState(false)
  const [cooldown, setCooldown] = useState(0)

  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      router.replace('/dashboard')
    }
  }, [authLoading, isAuthenticated, router])

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!phone.trim()) {
      toast('شماره موبایل را وارد کنید.', 'error')
      return
    }
    setLoading(true)
    try {
      const result = await requestOtp(phone.trim(), 'login')
      setStep('otp')
      setCooldown(result.cooldown_seconds)
      toast(`کد ورود برای ${result.phone} ارسال شد.`, 'success')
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
      toast(message.includes('ثبت نشده') ? `${message} به صفحه ثبت‌نام بروید.` : message, 'error')
      if (message.includes('ثبت نشده')) {
        router.push(`/register?redirect=${encodeURIComponent(redirectTo)}`)
      }
    } finally {
      setLoading(false)
    }
  }

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!code.trim()) {
      toast('کد تأیید را وارد کنید.', 'error')
      return
    }
    setLoading(true)
    try {
      await verifyOtp(phone.trim(), code.trim(), 'login')
      await refreshUser()
      toast('ورود با موفقیت انجام شد.', 'success')
      router.push(redirectTo)
    } catch (error) {
      toast(error instanceof Error ? error.message : 'تأیید کد با خطا مواجه شد.', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthCard
      title="ورود با شماره موبایل"
      subtitle="کد یک‌بارمصرف برای شما ارسال می‌شود و پس از تأیید وارد حساب می‌شوید."
      footer={
        <>
          حساب ندارید؟{' '}
          <Link href={`/register?redirect=${encodeURIComponent(redirectTo)}`} className="font-medium text-primary hover:underline">
            ثبت‌نام
          </Link>
        </>
      }
    >
      {step === 'phone' ? (
        <form onSubmit={handleRequestOtp} className="flex flex-col gap-4">
          <div>
            <FieldLabel htmlFor="phone">شماره موبایل</FieldLabel>
            <div className="relative">
              <Phone className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="phone"
                dir="ltr"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="09123456789"
                className="pr-10 text-left"
              />
            </div>
          </div>

          <Button type="submit" size="lg" className="mt-2 w-full gap-2" disabled={loading}>
            {loading ? <Loader2 className="size-5 animate-spin" /> : <MessageSquareText className="size-5" />}
            <span>دریافت کد ورود</span>
          </Button>
        </form>
      ) : (
        <form onSubmit={handleVerifyOtp} className="flex flex-col gap-4">
          <div className="flex items-center justify-between rounded-xl border border-border bg-secondary/30 px-4 py-3">
            <div className="flex items-center gap-2">
              <ShieldCheck className="size-4 text-success" />
              <span className="text-sm text-muted-foreground">کد برای {phone.trim()} ارسال شد</span>
            </div>
            <button
              type="button"
              onClick={() => setStep('phone')}
              className="text-xs text-primary hover:underline"
            >
              تغییر شماره
            </button>
          </div>

          <div>
            <FieldLabel htmlFor="code">کد تأیید</FieldLabel>
            <Input
              id="code"
              dir="ltr"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="123456"
              className="text-left tracking-[0.4em]"
            />
          </div>

          <Button type="submit" size="lg" className="mt-2 w-full gap-2" disabled={loading}>
            {loading ? <Loader2 className="size-5 animate-spin" /> : <CheckCircle2 className="size-5" />}
            <span>ورود</span>
          </Button>

          <button
            type="button"
            disabled={cooldown > 0 || loading}
            onClick={async () => {
              try {
                const result = await requestOtp(phone.trim(), 'login')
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
