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

export const EGYPT_GOVERNORATES = [
  'القاهرة',
  'الجيزة',
  'الإسكندرية',
  'الدقهلية',
  'الشرقية',
  'القليوبية',
  'الغربية',
  'المنوفية',
  'البحيرة',
  'كفر الشيخ',
  'دمياط',
  'بورسعيد',
  'الإسماعيلية',
  'السويس',
  'الفيوم',
  'بني سويف',
  'المنيا',
  'أسيوط',
  'سوهاج',
  'قنا',
  'الأقصر',
  'أسوان',
  'البحر الأحمر',
  'مطروح',
  'شمال سيناء',
  'جنوب سيناء',
  'الوادي الجديد',
]

export const BRAND_CONTACT = {
  name: 'Butterflies',
  whatsapp: '201126784094',
  whatsappDisplay: '+20 112 678 4094',
  instagram: 'https://www.instagram.com/alaa.hosny91',
  instagramHandle: '@alaa.hosny91',
  tiktok: 'https://www.tiktok.com/@alaa.hosny77',
  tiktokHandle: '@alaa.hosny77',
  facebook: 'https://www.facebook.com/profile.php?id=61590207317336',
  heroImage:
    'https://static.wixstatic.com/media/711ae7_c67be2dcb0394f44912646e5f24a75fdf000.jpg/v1/fill/w_1400,h_900,fp_0.50_0.50,lg_1,q_85,enc_auto/711ae7_c67be2dcb0394f44912646e5f24a75fdf000.jpg',
  promoEarringsImage:
    'https://static.wixstatic.com/media/711ae7_a73501e513434d50a1dac047d59e0c85~mv2.jpg',
  promoMugImage:
    'https://static.wixstatic.com/media/711ae7_61457fe5a05646e398af92cefea78f2d~mv2.jpeg',
  promoCode: 'ALAA322',
}
