'use client'

import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Send, MessageCircle, ChevronDown, LifeBuoy, Mail, Phone } from 'lucide-react'
import { DashboardShell } from '@/components/dashboard/dashboard-shell'
import { Button } from '@/components/ui/button'
import { FieldLabel, Input, Textarea } from '@/components/ui/field'
import { useToast } from '@/components/providers/toast-provider'
import { cn } from '@/lib/utils'

const FAQ = [
  {
    q: 'بعد از خرید چقدر طول می‌کشد تا اشتراک فعال شود؟',
    a: 'اکثر محصولات به صورت آنی و حداکثر تا ۱۵ دقیقه پس از پرداخت فعال می‌شوند. برخی سرویس‌ها ممکن است تا ۲ ساعت زمان ببرند.',
  },
  {
    q: 'آیا اشتراک‌ها گارانتی دارند؟',
    a: 'بله، تمام محصولات دارای گارانتی بازگشت وجه و پشتیبانی کامل در طول مدت اشتراک هستند.',
  },
  {
    q: 'روش‌های پرداخت چیست؟',
    a: 'پرداخت از طریق درگاه‌های بانکی معتبر و همچنین کیف پول داخلی سایت امکان‌پذیر است.',
  },
  {
    q: 'اگر با مشکل مواجه شدم چه کنم؟',
    a: 'از همین صفحه می‌توانید تیکت ثبت کنید یا با پشتیبانی ۲۴ ساعته تماس بگیرید.',
  },
]

export default function SupportPage() {
  const { toast } = useToast()
  const [openFaq, setOpenFaq] = useState<number | null>(0)
  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState('')

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!subject.trim() || !message.trim()) {
      toast('لطفا موضوع و متن پیام را وارد کنید.', 'error')
      return
    }
    toast('تیکت شما با موفقیت ثبت شد.', 'success')
    setSubject('')
    setMessage('')
  }

  return (
    <DashboardShell>
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="font-display text-2xl font-bold sm:text-3xl">پشتیبانی</h1>
          <p className="mt-1 text-muted-foreground">
            سوال دارید؟ تیکت ثبت کنید یا سوالات متداول را ببینید
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          {[
            { icon: Mail, label: 'ایمیل', value: 'support@yespanel.ir' },
            { icon: Phone, label: 'تلفن', value: '۰۲۱-۱۲۳۴۵۶۷۸' },
            { icon: MessageCircle, label: 'چت آنلاین', value: '۲۴ ساعته' },
          ].map((c) => (
            <div key={c.label} className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4">
              <div className="flex size-10 items-center justify-center rounded-xl bg-primary/15 text-primary">
                <c.icon className="size-5" />
              </div>
              <div className="min-w-0">
                <p className="text-xs text-muted-foreground">{c.label}</p>
                <p className="truncate text-sm font-medium">{c.value}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <form onSubmit={handleSubmit} className="rounded-2xl border border-border bg-card p-6">
            <div className="flex items-center gap-2">
              <LifeBuoy className="size-5 text-primary" />
              <h2 className="font-display text-lg font-bold">ثبت تیکت جدید</h2>
            </div>
            <div className="mt-5 flex flex-col gap-4">
              <div>
                <FieldLabel htmlFor="subject">موضوع</FieldLabel>
                <Input
                  id="subject"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="مثلا: مشکل در فعال‌سازی اشتراک"
                />
              </div>
              <div>
                <FieldLabel htmlFor="message">متن پیام</FieldLabel>
                <Textarea
                  id="message"
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="توضیحات خود را بنویسید..."
                />
              </div>
              <Button type="submit" size="lg" className="w-full">
                <Send className="size-5" />
                ارسال تیکت
              </Button>
            </div>
          </form>

          <div className="rounded-2xl border border-border bg-card p-6">
            <h2 className="font-display text-lg font-bold">سوالات متداول</h2>
            <div className="mt-4 flex flex-col gap-2">
              {FAQ.map((item, i) => {
                const isOpen = openFaq === i
                return (
                  <div key={item.q} className="overflow-hidden rounded-xl border border-border">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : i)}
                      className="flex w-full items-center gap-3 p-4 text-right transition-colors hover:bg-secondary/40"
                    >
                      <span className="flex-1 text-sm font-medium">{item.q}</span>
                      <ChevronDown
                        className={cn(
                          'size-4 shrink-0 text-muted-foreground transition-transform',
                          isOpen && 'rotate-180',
                        )}
                      />
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          className="overflow-hidden"
                        >
                          <p className="border-t border-border p-4 text-sm leading-relaxed text-muted-foreground">
                            {item.a}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </DashboardShell>
  )
}
