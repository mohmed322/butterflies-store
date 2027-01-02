import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowUpLeft,
  Check,
  Copy,
  Gift,
  HeartHandshake,
  MessageCircle,
  Sparkles,
  Truck,
} from 'lucide-react'
import { FacebookIcon, InstagramIcon, TikTokIcon } from '../components/SocialIcons'
import { ButterflyLogo } from '../components/ButterflyLogo'
import { ProductCarousel } from '../components/ProductCarousel'
import { useToast } from '../context/ToastContext'
import type { Category, Product } from '../types'
import { BRAND_CONTACT } from '../utils/format'

export function HomePage({
  categories,
  products,
  loading,
}: {
  categories: Category[]
  products: Product[]
  loading: boolean
}) {
  const { showToast } = useToast()
  const [copied, setCopied] = useState(false)

  const featuredCategories = useMemo(() => {
    const featured = categories.filter((c) => c.is_featured)
    return featured.length > 0 ? featured : categories.slice(0, 3)
  }, [categories])

  const productsByCategory = useMemo(() => {
    const map = new Map<string, Product[]>()
    for (const p of products) {
      if (!p.is_active) continue
      const arr = map.get(p.category_id) ?? []
      arr.push(p)
      map.set(p.category_id, arr)
    }
    return map
  }, [products])

  const handleCopyPromo = async () => {
    try {
      await navigator.clipboard.writeText(BRAND_CONTACT.promoCode)
      setCopied(true)
      showToast(`تم نسخ كود الخصم ${BRAND_CONTACT.promoCode}`)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      showToast(`كود الخصم: ${BRAND_CONTACT.promoCode}`, 'info')
    }
  }

  return (
    <div>
      {/* Hero Banner */}
      <section className="relative min-h-[76vh] w-full overflow-hidden bg-[#0F172A]">
        <img
          src={BRAND_CONTACT.heroImage}
          alt="Butterflies Handmade Accessories"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-slate-900/45 via-slate-900/35 to-slate-900/60" />

        <div className="relative mx-auto flex min-h-[76vh] max-w-5xl flex-col items-center justify-center px-4 py-20 text-center text-white">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/15 px-4 py-1.5 text-xs font-semibold tracking-wide backdrop-blur-md">
            <Sparkles className="h-3.5 w-3.5 text-sky-300" />
            <span>صناعة يدوية بحب • هدايا مخصصة بالاسم</span>
          </div>

          <h1 className="font-display text-5xl font-bold leading-[0.95] tracking-tight drop-shadow-md sm:text-7xl lg:text-8xl">
            welcome
            <span className="block text-[#8CD0FF]">Butterflies</span>
          </h1>

          <p
            dir="ltr"
            className="mt-5 max-w-full text-[11px] font-bold tracking-[0.12em] text-white/90 uppercase sm:text-sm sm:tracking-[0.26em]"
          >
            THE PERFECT PLACE FOR UNIQUE ACCESSORIES
          </p>

          <p className="mt-3 max-w-xl text-sm text-white/85 sm:text-base">
            إكسسوارات هاند ميد، ميداليات بالاسم، سبح، ومجات 3D بالصلصال الحراري مصنوعة مخصوص علشان تتألقي بطريقتك الخاصة.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 rounded-full bg-[#1D8DF2] px-8 py-3.5 text-sm font-bold text-white shadow-xl shadow-sky-900/30 transition hover:-translate-y-0.5 hover:bg-[#1565D8]"
            >
              <span>ابدأ التسوق</span>
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <a
              href="#featured-categories"
              className="inline-flex items-center gap-2 rounded-full border border-white/50 bg-white/15 px-6 py-3.5 text-sm font-bold text-white backdrop-blur-md transition hover:bg-white/25"
            >
              تصفح الأقسام
            </a>
          </div>
        </div>
      </section>

      {/* Value props strip */}
      <section className="border-b border-sky-100 bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-4 px-4 py-6 sm:px-6 md:grid-cols-4 lg:px-8">
          {[
            { icon: Sparkles, title: 'هاند ميد 100%', desc: 'كل قطعة مصنوعة يدوياً بحب' },
            { icon: Gift, title: 'تخصيص بالاسم', desc: 'مجات وميداليات حسب طلبك' },
            { icon: Truck, title: 'شحن لجميع المحافظات', desc: 'مجاني فوق 1,000 ج.م' },
            { icon: HeartHandshake, title: 'تواصل مباشر واتساب', desc: 'دعم سريع لتفاصيل طلبك' },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-sky-50 text-[#1D8DF2]">
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-bold text-[#0F172A] sm:text-sm">{title}</p>
                <p className="text-[11px] text-slate-500">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Featured 3 Category Cards */}
      <section id="featured-categories" className="soft-ice-section py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 text-center">
            <p className="font-display text-lg font-semibold text-[#1D8DF2]">Shop by Category</p>
            <h2 className="mt-1 text-2xl font-extrabold text-[#0F172A] sm:text-3xl">
              الأقسام المميزة
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {featuredCategories.map((cat) => (
              <Link
                key={cat.id}
                to={`/shop/${cat.slug}`}
                className="group overflow-hidden rounded-3xl border border-white bg-white p-4 shadow-[0_18px_45px_-20px_rgba(29,141,242,0.25)] transition duration-300 hover:-translate-y-1.5"
              >
                <div className="aspect-[4/3] w-full overflow-hidden rounded-2xl bg-sky-50">
                  <img
                    src={cat.image_url}
                    alt={cat.name_ar}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="px-2 pt-5 pb-2 text-center">
                  <h3 className="text-xl font-extrabold text-[#0F172A]">{cat.name_ar}</h3>
                  <p className="mt-1 line-clamp-1 text-xs text-slate-500">{cat.description}</p>
                  <span className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-[#1D8DF2] bg-white px-6 py-2 text-xs font-bold text-[#1565D8] transition group-hover:bg-[#1D8DF2] group-hover:text-white">
                    <span>تسوق {cat.name_ar}</span>
                    <ArrowLeft className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 3-Column Split Promo Banner */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid overflow-hidden rounded-3xl shadow-xl shadow-sky-100 md:grid-cols-3">
          {/* Right/Left Card 1: Accessories */}
          <Link
            to="/shop/accessories"
            className="group relative flex min-h-[280px] items-end justify-center overflow-hidden bg-[#1565D8] p-8 md:min-h-[360px]"
          >
            <img
              src={BRAND_CONTACT.promoEarringsImage}
              alt="الاكسسوارات"
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent transition group-hover:from-black/55" />
            <div className="relative text-center text-white">
              <p className="font-display text-lg text-sky-100">Accessories</p>
              <h3 className="text-3xl font-extrabold tracking-tight">الاكسسوارات</h3>
              <span className="mt-2 inline-flex items-center gap-1 text-xs font-bold underline-offset-4 group-hover:underline">
                استكشفي التشكيلة <ArrowLeft className="h-3.5 w-3.5" />
              </span>
            </div>
          </Link>

          {/* Center Card: 10% Off Promo */}
          <div className="promo-card-gradient flex min-h-[300px] flex-col items-center justify-center p-8 text-center md:min-h-[360px]">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-white/80 shadow-md">
              <ButterflyLogo className="h-9 w-9" />
            </div>
            <h3 className="font-display text-4xl font-bold leading-tight text-[#0F172A]">
              Buy Online Now
              <span className="block text-[#1565D8]">And Get 10% Off</span>
            </h3>
            <p className="mt-3 text-sm font-medium text-slate-700">
              استخدمي كود الخصم عند إتمام الطلب أونلاين
            </p>
            <button
              onClick={handleCopyPromo}
              className="mt-4 inline-flex items-center gap-2 rounded-xl border-2 border-dashed border-[#1565D8]/60 bg-white/90 px-4 py-2 text-base font-extrabold tracking-widest text-[#1565D8] transition hover:bg-white"
            >
              <span>{BRAND_CONTACT.promoCode}</span>
              {copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
            </button>
            <Link
              to="/shop"
              className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-[#1565D8] px-7 py-3 text-sm font-bold text-white shadow-lg shadow-blue-300/60 transition hover:bg-[#0F4C9C]"
            >
              <span>تسوقي الآن</span>
              <ArrowUpLeft className="h-4 w-4" />
            </Link>
          </div>

          {/* Card 3: Mugs */}
          <Link
            to="/shop/mugs"
            className="group relative flex min-h-[280px] items-end justify-center overflow-hidden bg-[#1565D8] p-8 md:min-h-[360px]"
          >
            <img
              src={BRAND_CONTACT.promoMugImage}
              alt="المجات"
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent transition group-hover:from-black/55" />
            <div className="relative text-center text-white">
              <p className="font-display text-lg text-sky-100">Custom 3D Mugs</p>
              <h3 className="text-3xl font-extrabold tracking-tight">المجات</h3>
              <span className="mt-2 inline-flex items-center gap-1 text-xs font-bold underline-offset-4 group-hover:underline">
                صممي مجك بالاسم <ArrowLeft className="h-3.5 w-3.5" />
              </span>
            </div>
          </Link>
        </div>
      </section>

      {/* Category Carousels */}
      <div className="divide-y divide-slate-100 bg-white py-6">
        {loading ? (
          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="animate-pulse rounded-2xl border border-slate-100 p-3">
                  <div className="aspect-square rounded-xl bg-slate-100" />
                  <div className="mt-3 h-4 w-3/4 rounded bg-slate-100" />
                  <div className="mt-2 h-4 w-1/2 rounded bg-slate-100" />
                  <div className="mt-3 h-8 rounded-xl bg-slate-100" />
                </div>
              ))}
            </div>
          </div>
        ) : (
          categories.map((cat) => (
            <ProductCarousel
              key={cat.id}
              category={cat}
              products={productsByCategory.get(cat.id) ?? []}
            />
          ))
        )}
      </div>

      {/* Real Contact Section (fixes broken #contact link!) */}
      <section id="contact" className="soft-ice-section border-t border-sky-100 py-16">
        <div className="mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-white shadow-sm">
            <ButterflyLogo className="h-8 w-8" />
          </div>
          <p className="font-display text-xl font-semibold text-[#1D8DF2]">Get in Touch</p>
          <h2 className="mt-1 text-2xl font-extrabold text-[#0F172A] sm:text-3xl">
            تواصلي معنا أو اطلبي تصميمك الخاص
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate-600">
            عندك فكرة مج أو ميدالية باسم معين أو هدية مناسبة؟ كلمينا مباشرة على واتساب أو تابعينا على السوشيال ميديا وهنساعدك تختاري أجمل تفاصيل.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <a
              href={`https://wa.me/${BRAND_CONTACT.whatsapp}?text=${encodeURIComponent('أهلاً Butterflies، عايزة أستفسر عن طلب هاند ميد')}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex max-w-full items-center justify-center gap-2 rounded-full bg-emerald-600 px-5 py-3 text-center text-xs font-bold text-white shadow-lg shadow-emerald-200 transition hover:bg-emerald-700 sm:px-7 sm:py-3.5 sm:text-sm"
            >
              <MessageCircle className="h-4.5 w-4.5" />
              <span>
                واتساب مباشر (
                <span dir="ltr" className="inline-block">
                  {BRAND_CONTACT.whatsappDisplay}
                </span>
                )
              </span>
            </a>

            <a
              href={BRAND_CONTACT.instagram}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-3.5 text-sm font-bold text-slate-800 shadow-xs transition hover:border-pink-300 hover:text-pink-600"
            >
              <InstagramIcon className="h-4 w-4" />
              <span dir="ltr" className="inline-block">
                {BRAND_CONTACT.instagramHandle}
              </span>
            </a>

            <a
              href={BRAND_CONTACT.tiktok}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-3.5 text-sm font-bold text-slate-800 shadow-xs transition hover:border-sky-300 hover:text-[#1565D8]"
            >
              <TikTokIcon className="h-4 w-4" />
              <span>TikTok</span>
            </a>

            <a
              href={BRAND_CONTACT.facebook}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-3.5 text-sm font-bold text-slate-800 shadow-xs transition hover:border-blue-300 hover:text-blue-700"
            >
              <FacebookIcon className="h-4 w-4" />
              <span>Facebook</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  )
}
