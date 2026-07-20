export type FieldType = 'text' | 'email' | 'password' | 'select' | 'number' | 'plan'

export interface PlanOption {
  id: string
  label: string
  price: number
  badge?: string
}

export interface ProductOption {
  id: string
  label: string
  basePrice: number
  finalPrice?: number | null
  sortOrder?: number
  isActive?: boolean
}

export interface SelectOption {
  value: string
  label: string
}

export interface FormField {
  id: string
  type: FieldType
  label: string
  placeholder?: string
  required?: boolean
  helper?: string
  options?: SelectOption[]
  min?: number
  max?: number
}

export interface Product {
  slug: string
  name: string
  brand: string
  category: CategoryId
  icon: string // lucide icon name
  color: string // brand color hex for accents
  tagline: string
  description: string
  rating: number
  reviews: number
  delivery: string
  fromPrice: number
  popular?: boolean
  image?: string | null
  options?: ProductOption[]
  plans?: PlanOption[]
  choices?: PlanOption[]
  salePrice?: number | null
  badges?: string[]
  features?: string[]
  fields: FormField[]
}

export type CategoryId = 'telegram' | 'ai' | 'music'

export interface Category {
  id: CategoryId
  name: string
  description: string
  icon: string
  image?: string | null
}

export const categories: Category[] = [
  {
    id: 'telegram',
    name: 'تلگرام',
    description: 'پرمیوم، استارز، ممبر و بوست',
    icon: 'Send',
  },
  {
    id: 'ai',
    name: 'هوش مصنوعی',
    description: 'ChatGPT، Claude و Gemini',
    icon: 'Sparkles',
  },
  {
    id: 'music',
    name: 'موسیقی',
    description: 'اسپاتیفای پرمیوم',
    icon: 'Music',
  },
]

const usernameField: FormField = {
  id: 'username',
  type: 'text',
  label: 'آیدی تلگرام',
  placeholder: '@example',
  required: true,
  helper: 'تا پایان انجام سفارش به هیچ عنوان آیدی تلگرام خود را تغییر ندهید.',
}

const emailField: FormField = {
  id: 'email',
  type: 'email',
  label: 'ایمیل حساب',
  placeholder: 'you@example.com',
  required: true,
}

export const products: Product[] = [
  {
    slug: 'telegram-premium',
    name: 'تلگرام پرمیوم',
    brand: 'Telegram Premium',
    category: 'telegram',
    icon: 'Send',
    color: '#3B82F6',
    tagline: 'امکانات ویژه تلگرام',
    description:
      'با تلگرام پرمیوم از حجم آپلود دو برابری، دانلود سریع‌تر، استیکرها و ایموجی‌های ویژه، تبدیل صوت به متن و تجربه‌ای بدون تبلیغ لذت ببرید. فعال‌سازی تنها با آیدی تلگرام شما انجام می‌شود.',
    rating: 4.9,
    reviews: 2140,
    delivery: 'کمتر از ۳۰ دقیقه',
    fromPrice: 320000,
    popular: true,
    plans: [
      { id: '1m', label: '۱ ماهه', price: 320000 },
      { id: '3m', label: '۳ ماهه', price: 820000, badge: 'محبوب' },
      { id: '6m', label: '۶ ماهه', price: 1450000 },
      { id: '12m', label: '۱۲ ماهه', price: 2600000, badge: 'اقتصادی' },
    ],
    fields: [usernameField],
  },
  {
    slug: 'telegram-stars',
    name: 'تلگرام استارز',
    brand: 'Telegram Stars',
    category: 'telegram',
    icon: 'Star',
    color: '#F59E0B',
    tagline: 'ارز داخلی تلگرام',
    description:
      'استارز تلگرام برای خرید محتوای دیجیتال، هدیه دادن و پرداخت در ربات‌ها و مینی‌اپ‌ها استفاده می‌شود. تعداد دلخواه خود را انتخاب کنید و آنی دریافت کنید.',
    rating: 4.8,
    reviews: 980,
    delivery: 'کمتر از ۱۵ دقیقه',
    fromPrice: 95000,
    popular: true,
    plans: [
      { id: '50', label: '۵۰ استار', price: 95000 },
      { id: '100', label: '۱۰۰ استار', price: 180000, badge: 'محبوب' },
      { id: '500', label: '۵۰۰ استار', price: 850000 },
      { id: '1000', label: '۱۰۰۰ استار', price: 1650000 },
    ],
    fields: [
      {
        id: 'quantity',
        type: 'number',
        label: 'تعداد بسته',
        placeholder: '۱',
        required: true,
        min: 1,
        max: 50,
        helper: 'تعداد بسته‌ای که می‌خواهید دریافت کنید.',
      },
      usernameField,
    ],
  },
  {
    slug: 'telegram-members',
    name: 'ممبر فیک تلگرام',
    brand: 'Telegram Members',
    category: 'telegram',
    icon: 'Users',
    color: '#22C55E',
    tagline: 'افزایش اعضای کانال',
    description:
      'افزایش تعداد اعضای کانال یا گروه تلگرام برای تقویت اعتبار و دیده‌شدن بیشتر. سرعت تحویل را متناسب با نیاز خود انتخاب کنید.',
    rating: 4.5,
    reviews: 610,
    delivery: '۱ تا ۶ ساعت',
    fromPrice: 250000,
    plans: [
      { id: '1k', label: '۱۰۰۰ ممبر', price: 250000 },
      { id: '5k', label: '۵۰۰۰ ممبر', price: 1100000, badge: 'محبوب' },
      { id: '10k', label: '۱۰۰۰۰ ممبر', price: 2000000 },
    ],
    fields: [
      {
        id: 'channel',
        type: 'text',
        label: 'لینک کانال',
        placeholder: 'https://t.me/yourchannel',
        required: true,
      },
      {
        id: 'speed',
        type: 'select',
        label: 'سرعت تحویل',
        required: true,
        options: [
          { value: 'slow', label: 'تدریجی (طبیعی)' },
          { value: 'normal', label: 'معمولی' },
          { value: 'fast', label: 'سریع' },
        ],
      },
    ],
  },
  {
    slug: 'telegram-boost',
    name: 'بوست تلگرام',
    brand: 'Telegram Boost',
    category: 'telegram',
    icon: 'Rocket',
    color: '#6366F1',
    tagline: 'ارتقای سطح کانال',
    description:
      'با بوست کانال تلگرام، سطح کانال خود را ارتقا دهید و امکانات ویژه مانند استوری و استیکر اختصاصی را فعال کنید.',
    rating: 4.7,
    reviews: 430,
    delivery: 'کمتر از ۱ ساعت',
    fromPrice: 480000,
    fields: [
      {
        id: 'boostCount',
        type: 'number',
        label: 'تعداد بوست',
        placeholder: '۱۰',
        required: true,
        min: 1,
        max: 100,
      },
      {
        id: 'channel',
        type: 'text',
        label: 'لینک کانال',
        placeholder: 'https://t.me/yourchannel',
        required: true,
      },
    ],
  },
  {
    slug: 'chatgpt-plus',
    name: 'ChatGPT Plus',
    brand: 'OpenAI',
    category: 'ai',
    icon: 'Sparkles',
    color: '#22C55E',
    tagline: 'دسترسی به GPT پیشرفته',
    description:
      'اشتراک ChatGPT Plus با دسترسی به جدیدترین مدل‌ها، سرعت پاسخ بالاتر، حالت صوتی پیشرفته و امکانات انحصاری. روی حساب شما فعال می‌شود.',
    rating: 4.9,
    reviews: 1720,
    delivery: '۱ تا ۳ ساعت',
    fromPrice: 1250000,
    popular: true,
    plans: [
      { id: '1m', label: '۱ ماهه', price: 1250000, badge: 'محبوب' },
      { id: '3m', label: '۳ ماهه', price: 3500000 },
    ],
    fields: [emailField],
  },
  {
    slug: 'chatgpt-pro',
    name: 'ChatGPT Pro',
    brand: 'OpenAI',
    category: 'ai',
    icon: 'Crown',
    color: '#3B82F6',
    tagline: 'حداکثر توان هوش مصنوعی',
    description:
      'نسخه Pro با دسترسی نامحدود به قدرتمندترین مدل‌ها و حالت‌های استدلالی پیشرفته برای کاربران حرفه‌ای.',
    rating: 4.8,
    reviews: 540,
    delivery: '۱ تا ۳ ساعت',
    fromPrice: 9800000,
    plans: [{ id: '1m', label: '۱ ماهه', price: 9800000 }],
    fields: [emailField],
  },
  {
    slug: 'claude-pro',
    name: 'Claude Pro',
    brand: 'Anthropic',
    category: 'ai',
    icon: 'Bot',
    color: '#F59E0B',
    tagline: 'دستیار هوشمند Anthropic',
    description:
      'اشتراک Claude Pro با دسترسی به مدل‌های پیشرفته، سقف استفاده بالاتر و اولویت در ساعات پرترافیک.',
    rating: 4.8,
    reviews: 690,
    delivery: '۱ تا ۳ ساعت',
    fromPrice: 1300000,
    plans: [
      { id: '1m', label: '۱ ماهه', price: 1300000, badge: 'محبوب' },
      { id: '3m', label: '۳ ماهه', price: 3600000 },
    ],
    fields: [emailField],
  },
  {
    slug: 'claude-max',
    name: 'Claude Max',
    brand: 'Anthropic',
    category: 'ai',
    icon: 'Zap',
    color: '#EF4444',
    tagline: 'بالاترین سطح دسترسی Claude',
    description:
      'پلن Max برای کاربران حرفه‌ای با بیشترین سقف مصرف و دسترسی کامل به تمام قابلیت‌ها.',
    rating: 4.7,
    reviews: 210,
    delivery: '۱ تا ۳ ساعت',
    fromPrice: 5200000,
    plans: [
      { id: '5x', label: 'پلن ۵×', price: 5200000 },
      { id: '20x', label: 'پلن ۲۰×', price: 12500000, badge: 'حرفه‌ای' },
    ],
    fields: [emailField],
  },
  {
    slug: 'gemini',
    name: 'Gemini Advanced',
    brand: 'Google',
    category: 'ai',
    icon: 'Gem',
    color: '#6366F1',
    tagline: 'هوش مصنوعی گوگل',
    description:
      'دسترسی به مدل‌های پیشرفته Gemini همراه با فضای ذخیره‌سازی و امکانات یکپارچه گوگل.',
    rating: 4.6,
    reviews: 380,
    delivery: '۱ تا ۳ ساعت',
    fromPrice: 1150000,
    plans: [
      { id: '1m', label: '۱ ماهه', price: 1150000 },
      { id: '3m', label: '۳ ماهه', price: 3200000, badge: 'محبوب' },
    ],
    fields: [emailField],
  },
  {
    slug: 'spotify-premium',
    name: 'اسپاتیفای پرمیوم',
    brand: 'Spotify',
    category: 'music',
    icon: 'Music',
    color: '#22C55E',
    tagline: 'موسیقی بدون محدودیت',
    description:
      'اسپاتیفای پرمیوم با پخش بدون تبلیغ، کیفیت بالا، دانلود آفلاین و امکان رد کردن نامحدود آهنگ‌ها. روی حساب شما فعال می‌شود.',
    rating: 4.9,
    reviews: 1540,
    delivery: '۱ تا ۶ ساعت',
    fromPrice: 890000,
    popular: true,
    plans: [
      { id: '1m', label: '۱ ماهه', price: 890000 },
      { id: '3m', label: '۳ ماهه', price: 2400000, badge: 'محبوب' },
      { id: '6m', label: '۶ ماهه', price: 4500000 },
    ],
    fields: [
      emailField,
      {
        id: 'password',
        type: 'password',
        label: 'رمز عبور حساب',
        placeholder: '••••••••',
        required: true,
        helper: 'اطلاعات شما کاملاً محرمانه باقی می‌ماند.',
      },
      {
        id: 'country',
        type: 'select',
        label: 'کشور حساب',
        required: true,
        options: [
          { value: 'ir', label: 'ایران' },
          { value: 'tr', label: 'ترکیه' },
          { value: 'us', label: 'آمریکا' },
          { value: 'de', label: 'آلمان' },
        ],
      },
    ],
  },
]

export function getProduct(slug: string): Product | undefined {
  return products.find((p) => p.slug === slug)
}

export function getProductsByCategory(category: CategoryId): Product[] {
  return products.filter((p) => p.category === category)
}

export function getPopularProducts(): Product[] {
  return products.filter((p) => p.popular)
}

export function formatToman(amount: number | null | undefined): string {
  if (typeof amount !== 'number' || Number.isNaN(amount)) {
    return '—'
  }
  return amount.toLocaleString('fa-IR') + ' تومان'
}

export function toPersianDigits(input: string | number): string {
  return String(input).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[Number(d)])
}
