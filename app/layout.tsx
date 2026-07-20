import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Vazirmatn } from 'next/font/google'
import './globals.css'
import { AuthProvider } from '@/components/providers/auth-provider'
import { CartProvider } from '@/components/providers/cart-provider'
import { OrdersProvider } from '@/components/providers/orders-provider'
import { ToastProvider } from '@/components/providers/toast-provider'
import { Navbar } from '@/components/layout/navbar'
import { Footer } from '@/components/layout/footer'

const vazir = Vazirmatn({
  subsets: ['arabic', 'latin'],
  variable: '--font-vazir',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Yespanel | فروشگاه اشتراک‌ها و سرویس‌های دیجیتال',
  description:
    'خرید سریع و مطمئن اشتراک‌های دیجیتال در Yespanel؛ تلگرام پریمیوم، استارز، اسپاتیفای، ChatGPT، Claude و Gemini با تحویل آنی و پشتیبانی ۲۴ ساعته.',
  generator: 'v0.app',
}

export const viewport: Viewport = {
  colorScheme: 'dark',
  themeColor: '#09090b',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="fa" dir="rtl" className={`${vazir.variable} bg-background`}>
      <body className="min-h-screen bg-background font-sans text-foreground antialiased">
        <ToastProvider>
          <AuthProvider>
            <OrdersProvider>
              <CartProvider>
                <div className="relative flex min-h-screen flex-col">
                  <Navbar />
                  <main className="flex-1">{children}</main>
                  <Footer />
                </div>
              </CartProvider>
            </OrdersProvider>
          </AuthProvider>
        </ToastProvider>
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}

