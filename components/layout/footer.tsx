import Link from 'next/link'
import {
  BriefcaseBusiness,
  Camera,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  ShieldCheck,
  Sparkles,
  Video,
  X,
  type LucideIcon,
} from 'lucide-react'
import type { SVGProps } from 'react'
import { getPublicSiteSettings } from '@/lib/backend-client'
import { toPersianDigits } from '@/lib/products'
import { cn } from '@/lib/utils'

type FooterLinkGroup = {
  title: string
  links: Array<{ label: string; href: string }>
}

type SocialLink = {
  label: string
  href: string
  icon: LucideIcon
}

const quickLinks: FooterLinkGroup[] = [
  {
    title: 'دسترسی سریع',
    links: [
      { label: 'خانه', href: '/' },
      { label: 'خدمات', href: '/products' },
      { label: 'سفارش‌ها', href: '/dashboard/orders' },
      { label: 'وبلاگ', href: '/#faq' },
      { label: 'تماس با ما', href: '/dashboard/support#contact' },
    ],
  },
  {
    title: 'خدمات مشتریان',
    links: [
      { label: 'پشتیبانی', href: '/dashboard/support' },
      { label: 'پیگیری سفارش', href: '/dashboard/orders' },
      { label: 'قوانین', href: '/dashboard/support#rules' },
      { label: 'سوالات متداول', href: '/#faq' },
    ],
  },
]

function buildSocialLinks(settings: Awaited<ReturnType<typeof getPublicSiteSettings>>): SocialLink[] {
  return [
    { label: 'Telegram', href: settings.telegram_url, icon: Send },
    { label: 'Instagram', href: settings.instagram_url, icon: Camera },
    { label: 'WhatsApp', href: settings.whatsapp_url, icon: MessageCircle },
    { label: 'YouTube', href: settings.youtube_url, icon: Video },
    { label: 'X', href: settings.x_url, icon: X },
    { label: 'LinkedIn', href: settings.linkedin_url, icon: BriefcaseBusiness },
  ].filter((link) => Boolean(link.href))
}

export async function Footer() {
  const settings = await getPublicSiteSettings()
  const currentYear = new Date().getFullYear()
  const siteName = settings.site_name?.trim() || 'Yespanel'
  const brandDescription =
    settings.footer_description?.trim() ||
    settings.site_tagline?.trim() ||
    'مرجع خرید اشتراک‌های دیجیتال با تحویل فوری، پرداخت امن و تجربه‌ای روان برای کاربران فارسی‌زبان.'
  const trustStatement = settings.footer_text?.trim() || 'پردازش امن، تحویل سریع و پشتیبانی واقعی در تمام مراحل سفارش.'
  const socialLinks = buildSocialLinks(settings)

  return (
    <footer className="mt-24 border-t border-white/10 bg-[#0F172A] text-slate-100">
      <div className="mx-auto max-w-[1400px] px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 xl:grid-cols-4">
          <div className="xl:col-span-1">
            <Link href="/" className="inline-flex items-center gap-3 rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-violet-400/30">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-indigo-500 text-white shadow-[0_16px_36px_rgba(139,92,246,0.25)]">
                <Sparkles className="size-6" aria-hidden="true" />
              </span>
              <span className="flex flex-col leading-tight">
                <span className="text-[18px] font-black tracking-tight text-white">{siteName}</span>
                <span className="text-[12px] font-medium text-slate-400">پلتفرم اشتراک‌های دیجیتال</span>
              </span>
            </Link>

            <p className="mt-5 max-w-sm text-[14px] leading-8 text-slate-300">
              {brandDescription}
            </p>

            <div className="mt-6 inline-flex items-start gap-3 rounded-[18px] border border-white/10 bg-white/5 px-4 py-3">
              <ShieldCheck className="mt-0.5 size-5 shrink-0 text-violet-400" aria-hidden="true" />
              <p className="text-[14px] leading-7 text-slate-300">{trustStatement}</p>
            </div>
          </div>

          {quickLinks.map((group) => (
            <div key={group.title} className="min-w-0">
              <h3 className="text-[16px] font-bold text-slate-50">{group.title}</h3>
              <ul className="mt-5 space-y-3">
                {group.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="inline-flex text-[14px] font-medium text-slate-300 transition-colors duration-200 hover:text-violet-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400/30"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div className="min-w-0">
            <h3 className="text-[16px] font-bold text-slate-50">تماس با ما</h3>
            <ul className="mt-5 space-y-4 text-[14px]">
              {settings.email ? (
                <li className="flex items-start gap-3">
                  <Mail className="mt-0.5 size-4 shrink-0 text-violet-400" aria-hidden="true" />
                  <div className="flex min-w-0 flex-col gap-1">
                    <span className="text-slate-400">ایمیل</span>
                    <a href={`mailto:${settings.email}`} className="break-words font-medium text-slate-100 transition-colors hover:text-violet-400">
                      {settings.email}
                    </a>
                  </div>
                </li>
              ) : null}

              {settings.phone ? (
                <li className="flex items-start gap-3">
                  <Phone className="mt-0.5 size-4 shrink-0 text-violet-400" aria-hidden="true" />
                  <div className="flex min-w-0 flex-col gap-1">
                    <span className="text-slate-400">تلفن</span>
                    <a href={`tel:${settings.phone}`} className="font-medium text-slate-100 transition-colors hover:text-violet-400">
                      {settings.phone}
                    </a>
                  </div>
                </li>
              ) : null}

              {settings.address ? (
                <li className="flex items-start gap-3">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-violet-400" aria-hidden="true" />
                  <div className="flex min-w-0 flex-col gap-1">
                    <span className="text-slate-400">آدرس</span>
                    <span className="font-medium leading-7 text-slate-100">{settings.address}</span>
                  </div>
                </li>
              ) : null}

              {settings.working_hours ? (
                <li className="flex items-start gap-3">
                  <ClockIcon className="mt-0.5 size-4 shrink-0 text-violet-400" aria-hidden="true" />
                  <div className="flex min-w-0 flex-col gap-1">
                    <span className="text-slate-400">ساعات کاری</span>
                    <span className="font-medium leading-7 text-slate-100">{settings.working_hours}</span>
                  </div>
                </li>
              ) : null}
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-white/10 pt-8">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-col gap-3">
              <span className="text-[14px] font-medium text-slate-300">ما را در شبکه‌های اجتماعی دنبال کنید</span>
              <div className="flex flex-wrap gap-3">
                {socialLinks.map((social) => {
                  const Icon = social.icon
                  return (
                    <a
                      key={social.label}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={social.label}
                      className={cn(
                        'group inline-flex size-10 items-center justify-center rounded-full bg-white/5 text-slate-300 ring-1 ring-white/10 transition duration-200 hover:-translate-y-0.5 hover:bg-violet-500 hover:text-white hover:shadow-[0_12px_24px_rgba(139,92,246,0.22)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400/40',
                      )}
                    >
                      <Icon className="size-4" aria-hidden="true" />
                    </a>
                  )
                })}
              </div>
            </div>

            <div className="flex flex-col gap-2 text-[13px] text-slate-400 sm:flex-row sm:items-center sm:gap-4 lg:justify-end">
              <p>© {toPersianDigits(currentYear)} {siteName}</p>
              <span className="hidden h-1 w-1 rounded-full bg-slate-500 sm:inline-block" aria-hidden="true" />
              <p>تمامی حقوق محفوظ است</p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}

function ClockIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M12 7v5l3 2" />
      <circle cx="12" cy="12" r="9" />
    </svg>
  )
}
