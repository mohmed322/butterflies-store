import { Link } from 'react-router-dom'
import { MessageCircle } from 'lucide-react'
import { FacebookIcon, InstagramIcon, TikTokIcon } from './SocialIcons'
import type { Category } from '../types'
import { BRAND_CONTACT } from '../utils/format'
import { ButterflyLogo } from './ButterflyLogo'

export function Footer({ categories }: { categories: Category[] }) {
  return (
    <footer className="bg-[#0B0F17] text-white">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand column */}
          <div className="space-y-4">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <ButterflyLogo className="h-10 w-10" color="#5EB1FF" />
              <div>
                <p className="font-display text-3xl leading-none font-bold text-white">
                  Butterflies
                </p>
                <p className="text-[11px] font-medium text-sky-300">
                  Shine in your own way ♡
                </p>
              </div>
            </Link>
            <p className="max-w-xs text-sm leading-relaxed text-slate-400">
              متجر إكسسوارات هاند ميد فريدة مصنوعة بحب — حلقان، كولكشنز، ميداليات بالاسم، سبح، مجات 3D بالصلصال الحراري وهدايا مخصصة حسب طلبك.
            </p>
          </div>

          {/* Categories */}
          <div>
            <h3 className="mb-4 text-sm font-bold text-white">أقسام المتجر</h3>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li>
                <Link to="/shop" className="transition hover:text-sky-300">
                  تسوق الكل
                </Link>
              </li>
              {categories.map((cat) => (
                <li key={cat.id}>
                  <Link
                    to={`/shop/${cat.slug}`}
                    className="transition hover:text-sky-300"
                  >
                    {cat.name_ar}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Policies & Help */}
          <div>
            <h3 className="mb-4 text-sm font-bold text-white">معلومات وسياسات</h3>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li>
                <Link to="/policies/shipping" className="transition hover:text-sky-300">
                  سياسة الشحن والتوصيل
                </Link>
              </li>
              <li>
                <Link to="/policies/refund" className="transition hover:text-sky-300">
                  سياسة الاستبدال والاسترجاع
                </Link>
              </li>
              <li>
                <Link to="/policies/privacy" className="transition hover:text-sky-300">
                  سياسة الخصوصية
                </Link>
              </li>
              <li>
                <Link to="/policies/terms" className="transition hover:text-sky-300">
                  الشروط والأحكام
                </Link>
              </li>
              <li>
                <Link to="/policies/faq" className="transition hover:text-sky-300">
                  الأسئلة الشائعة
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact & Social */}
          <div>
            <h3 className="mb-4 text-sm font-bold text-white">تواصل معنا</h3>
            <div className="space-y-3 text-sm text-slate-300">
              <a
                href={`https://wa.me/${BRAND_CONTACT.whatsapp}`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-emerald-300 transition hover:bg-emerald-500/20"
              >
                <MessageCircle className="h-4.5 w-4.5 shrink-0" />
                <span dir="ltr">{BRAND_CONTACT.whatsappDisplay}</span>
              </a>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <a
                  href={BRAND_CONTACT.instagram}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-pink-400/50 hover:text-pink-300"
                >
                  <InstagramIcon className="h-3.5 w-3.5" />
                  <span>Instagram</span>
                </a>
                <a
                  href={BRAND_CONTACT.tiktok}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-sky-400/50 hover:text-sky-300"
                >
                  <TikTokIcon className="h-3.5 w-3.5" />
                  <span>TikTok</span>
                </a>
                <a
                  href={BRAND_CONTACT.facebook}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-blue-400/50 hover:text-blue-300"
                >
                  <FacebookIcon className="h-3.5 w-3.5" />
                  <span>Facebook</span>
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} Butterflies Handmade Accessories. جميع الحقوق محفوظة.</p>
          <p className="text-slate-400">صُنع بحب لتألقك الخاص ♡</p>
        </div>
      </div>
    </footer>
  )
}
