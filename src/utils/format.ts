export function formatEGP(value: number): string {
  const num = Number(value || 0)
  return `${num.toLocaleString('en-EG', {
    minimumFractionDigits: num % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })} ج.م`
}

export function getDiscountPercent(price: number, compareAt: number | null): number {
  if (!compareAt || compareAt <= price) return 0
  return Math.round(((compareAt - price) / compareAt) * 100)
}

export function slugify(input: string): string {
  const base = input
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
  return base || `item-${Date.now().toString(36)}`
}

export const ORDER_STATUS_META: Record<
  string,
  { label: string; color: string; bg: string }
> = {
  pending: { label: 'قيد المراجعة', color: 'text-amber-700', bg: 'bg-amber-50 border-amber-200' },
  confirmed: { label: 'تم التأكيد', color: 'text-blue-700', bg: 'bg-blue-50 border-blue-200' },
  preparing: { label: 'جاري التجهيز', color: 'text-indigo-700', bg: 'bg-indigo-50 border-indigo-200' },
  shipped: { label: 'تم الشحن', color: 'text-sky-700', bg: 'bg-sky-50 border-sky-200' },
  delivered: { label: 'تم التوصيل', color: 'text-emerald-700', bg: 'bg-emerald-50 border-emerald-200' },
  cancelled: { label: 'ملغي', color: 'text-rose-700', bg: 'bg-rose-50 border-rose-200' },
}

export const PAYMENT_METHOD_LABEL: Record<string, string> = {
  cod: 'الدفع عند الاستلام',
  instapay: 'InstaPay (إنستاباي)',
  vodafone_cash: 'فودافون كاش',
}

export const SHIPPING_FEES_BY_GOVERNORATE: Record<string, number> = {
  'القاهرة': 80,
  'الجيزة': 80,
  'الإسكندرية': 90,
  'القليوبية': 90,
  'الغربية': 90,
  'الشرقية': 90,
  'المنوفية': 90,
  'كفر الشيخ': 90,
  'الدقهلية': 90,
  'البحيرة': 90,
  'دمياط': 90,
  'بورسعيد': 90,
  'الإسماعيلية': 90,
  'السويس': 90,
  'الفيوم': 110,
  'بني سويف': 110,
  'المنيا': 110,
  'أسيوط': 110,
  'سوهاج': 110,
  'قنا': 120,
  'الأقصر': 120,
  'أسوان': 120,
  'البحر الأحمر': 120,
  'مطروح': 120,
  'الساحل الشمالي': 125,
  'شمال سيناء': 150,
  'جنوب سيناء': 150,
  'الوادي الجديد': 150,
}

export const EGYPT_GOVERNORATES = Object.keys(SHIPPING_FEES_BY_GOVERNORATE)

export const FREE_SHIPPING_THRESHOLD = 1000

export function getShippingFee(governorate: string, afterDiscount: number): number {
  if (afterDiscount >= FREE_SHIPPING_THRESHOLD) return 0
  return SHIPPING_FEES_BY_GOVERNORATE[governorate] ?? 90
}

export const BRAND_CONTACT = {
  name: 'Butterflies',
  whatsapp: '201126784094',
  whatsappDisplay: '+20 112 678 4094',
  instagram: 'https://www.instagram.com/alaa.hosny91',
  instagramHandle: '@alaa.hosny91',
  tiktok: 'https://www.tiktok.com/@alaa.hosny77',
  tiktokHandle: '@alaa.hosny77',
  facebook: 'https://www.facebook.com/profile.php?id=61590207317336',
  heroImage: '/images/hero-banner.jpg',
  promoEarringsImage: '/images/711ae7_a73501e513434d50a1dac047d59e0c85.jpg',
  promoMugImage: '/images/711ae7_61457fe5a05646e398af92cefea78f2d.jpeg',
  promoCode: 'ALAA322',
}
