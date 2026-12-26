import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  CheckCircle2,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  Truck,
} from 'lucide-react'
import { ProductCard } from '../components/ProductCard'
import { useCart } from '../context/CartContext'
import { useToast } from '../context/ToastContext'
import type { Category, Product } from '../types'
import { BRAND_CONTACT, formatEGP, getDiscountPercent } from '../utils/format'

export function ProductDetailPage({
  products,
  categories,
}: {
  products: Product[]
  categories: Category[]
}) {
  const { slug } = useParams<{ slug: string }>()
  const navigate = useNavigate()
  const { addItem } = useCart()
  const { showToast } = useToast()

  const product = useMemo(
    () => products.find((p) => p.slug === slug) ?? null,
    [products, slug]
  )

  const category = useMemo(
    () => (product ? categories.find((c) => c.id === product.category_id) ?? null : null),
    [product, categories]
  )

  const [selectedVariant, setSelectedVariant] = useState<string>('')
  const [selectedPrice, setSelectedPrice] = useState<number>(0)
  const [quantity, setQuantity] = useState(1)
  const [customNote, setCustomNote] = useState('')
  const [activeImage, setActiveImage] = useState('')

  useEffect(() => {
    if (!product) return
    setActiveImage(product.image_url)
    setQuantity(1)
    setCustomNote('')
    const firstOpt = product.variants?.[0]?.options?.[0]
    if (firstOpt) {
      setSelectedVariant(firstOpt.name)
      setSelectedPrice(firstOpt.price ?? Number(product.price))
    } else {
      setSelectedVariant('')
      setSelectedPrice(Number(product.price))
    }
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [product])

  const related = useMemo(() => {
    if (!product) return []
    return products
      .filter((p) => p.is_active && p.category_id === product.category_id && p.id !== product.id)
      .slice(0, 4)
  }, [products, product])

  if (!product) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-24 text-center">
        <h1 className="text-2xl font-extrabold text-[#0F172A]">المنتج غير موجود</h1>
        <p className="mt-2 text-sm text-slate-500">
          ربما تم حذف هذا المنتج أو تغيير رابطه.
        </p>
        <Link
          to="/shop"
          className="mt-6 inline-block rounded-full bg-[#1D8DF2] px-6 py-3 text-sm font-bold text-white"
        >
          العودة للمتجر
        </Link>
      </div>
    )
  }

  const gallery = [product.image_url, ...(Array.isArray(product.gallery) ? product.gallery : [])].filter(
    Boolean
  )
  const discount = getDiscountPercent(selectedPrice, product.compare_at_price)
  const outOfStock = product.stock <= 0

  const handleAdd = (goCheckout = false) => {
    if (outOfStock) return
    addItem({
      product,
      quantity,
      variantLabel: selectedVariant,
      unitPriceOverride: selectedPrice,
      customNote,
      openDrawer: !goCheckout,
    })
    showToast('تمت إضافة المنتج للسلة')
    if (goCheckout) navigate('/checkout')
  }

  const whatsappText = encodeURIComponent(
    `أهلاً Butterflies، عايزة أستفسر عن المنتج: ${product.name} (${formatEGP(selectedPrice)})${
      selectedVariant ? ` - الاختيار: ${selectedVariant}` : ''
    }${customNote ? ` - ملاحظة: ${customNote}` : ''}`
  )

  return (
    <div className="soft-ice-section py-8 sm:py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav className="mb-6 flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-500">
          <Link to="/" className="hover:text-[#1565D8]">
            الرئيسية
          </Link>
          <span>/</span>
          <Link to="/shop" className="hover:text-[#1565D8]">
            المتجر
          </Link>
          {category && (
            <>
              <span>/</span>
              <Link to={`/shop/${category.slug}`} className="hover:text-[#1565D8]">
                {category.name_ar}
              </Link>
            </>
          )}
          <span>/</span>
          <span className="line-clamp-1 max-w-[200px] text-[#0F172A]">{product.name}</span>
        </nav>

        {/* Main product card */}
        <div className="grid gap-8 rounded-3xl border border-white bg-white p-5 shadow-sm sm:p-8 lg:grid-cols-2">
          {/* Image viewer */}
          <div className="space-y-3">
            <div className="relative aspect-square overflow-hidden rounded-3xl bg-slate-50">
              {activeImage ? (
                <img
                  src={activeImage}
                  alt={product.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-sky-300">
                  <Sparkles className="h-14 w-14" />
                </div>
              )}
              {discount > 0 && (
                <span className="absolute top-4 right-4 rounded-full bg-[#1D8DF2] px-3 py-1 text-xs font-bold text-white shadow-md">
                  خصم {discount}%
                </span>
              )}
            </div>

            {gallery.length > 1 && (
              <div className="flex gap-2.5 overflow-x-auto pb-1">
                {gallery.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveImage(img)}
                    className={`h-20 w-20 shrink-0 overflow-hidden rounded-2xl border-2 transition ${
                      activeImage === img ? 'border-[#1D8DF2]' : 'border-transparent opacity-75'
                    }`}
                  >
                    <img src={img} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info column */}
          <div className="flex flex-col">
            {category && (
              <Link
                to={`/shop/${category.slug}`}
                className="mb-2 w-fit rounded-full bg-sky-50 px-3 py-1 text-xs font-bold text-[#1565D8]"
              >
                {category.name_ar} • {category.name_en}
              </Link>
            )}

            <h1 className="text-2xl font-extrabold leading-snug text-[#0F172A] sm:text-3xl">
              {product.name}
            </h1>

            <div className="mt-4 flex flex-wrap items-baseline gap-3">
              <span className="text-3xl font-extrabold text-[#1565D8]">
                {formatEGP(selectedPrice)}
              </span>
              {product.compare_at_price && product.compare_at_price > selectedPrice && (
                <span className="text-lg font-medium text-slate-400 line-through">
                  {formatEGP(product.compare_at_price)}
                </span>
              )}
            </div>

            <div className="mt-3 flex items-center gap-2 text-xs font-semibold">
              {outOfStock ? (
                <span className="text-rose-600">غير متوفر حالياً</span>
              ) : (
                <span className="inline-flex items-center gap-1 text-emerald-700">
                  <CheckCircle2 className="h-4 w-4" />
                  متوفر في المخزون ({product.stock} قطعة)
                </span>
              )}
            </div>

            {product.description && (
              <p className="mt-5 whitespace-pre-line text-sm leading-relaxed text-slate-600">
                {product.description}
              </p>
            )}

            {/* Variants */}
            {Array.isArray(product.variants) &&
              product.variants.map((grp, gi) => (
                <div key={gi} className="mt-6">
                  <p className="mb-2 text-sm font-bold text-[#0F172A]">
                    {grp.label} <span className="text-rose-500">*</span>
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {grp.options.map((opt) => {
                      const active = selectedVariant === opt.name
                      return (
                        <button
                          key={opt.name}
                          onClick={() => {
                            setSelectedVariant(opt.name)
                            if (opt.price !== undefined) setSelectedPrice(Number(opt.price))
                          }}
                          className={`rounded-full border px-5 py-2 text-sm font-bold transition ${
                            active
                              ? 'border-[#1D8DF2] bg-[#1D8DF2] text-white shadow-sm'
                              : 'border-slate-200 bg-white text-slate-700 hover:border-sky-300'
                          }`}
                        >
                          {opt.name}
                          {opt.price !== undefined && ` (${formatEGP(opt.price)})`}
                        </button>
                      )
                    })}
                  </div>
                </div>
              ))}

            {/* Custom Name / Note Input */}
            {product.is_customizable && (
              <div className="mt-6 rounded-2xl border border-sky-100 bg-sky-50/50 p-4">
                <label className="mb-1.5 flex items-center gap-1.5 text-sm font-bold text-[#0F172A]">
                  <Sparkles className="h-4 w-4 text-[#1D8DF2]" />
                  اكتبي الاسم أو التفاصيل المطلوبة (اختياري)
                </label>
                <input
                  type="text"
                  maxLength={200}
                  value={customNote}
                  onChange={(e) => setCustomNote(e.target.value)}
                  placeholder="مثال: اسم آلاء باللون السماوي مع فيونكة..."
                  className="w-full rounded-xl border border-sky-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#1D8DF2]"
                />
              </div>
            )}

            {/* Quantity */}
            <div className="mt-6">
              <p className="mb-2 text-sm font-bold text-[#0F172A]">الكمية</p>
              <div className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 p-1">
                <button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-slate-700 shadow-xs hover:text-[#1D8DF2]"
                  aria-label="تقليل"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="min-w-12 text-center text-base font-extrabold">
                  {quantity}
                </span>
                <button
                  onClick={() => setQuantity((q) => Math.min(product.stock || 99, q + 1))}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-slate-700 shadow-xs hover:text-[#1D8DF2]"
                  aria-label="زيادة"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* CTAs */}
            <div className="mt-7 grid gap-3 sm:grid-cols-2">
              <button
                onClick={() => handleAdd(false)}
                disabled={outOfStock}
                className="flex items-center justify-center gap-2 rounded-full bg-[#0F172A] px-6 py-3.5 text-sm font-bold text-white transition hover:bg-[#1D8DF2] disabled:bg-slate-300"
              >
                <ShoppingBag className="h-4.5 w-4.5" />
                <span>أضف للسلة</span>
              </button>
              <button
                onClick={() => handleAdd(true)}
                disabled={outOfStock}
                className="flex items-center justify-center gap-2 rounded-full border-2 border-[#1D8DF2] bg-white px-6 py-3.5 text-sm font-bold text-[#1565D8] transition hover:bg-[#1D8DF2] hover:text-white disabled:border-slate-300 disabled:text-slate-400"
              >
                <span>اشتري الآن</span>
              </button>
            </div>

            <a
              href={`https://wa.me/${BRAND_CONTACT.whatsapp}?text=${whatsappText}`}
              target="_blank"
              rel="noreferrer"
              className="mt-3 flex items-center justify-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-6 py-3 text-sm font-bold text-emerald-700 transition hover:bg-emerald-100"
            >
              <MessageCircle className="h-4 w-4" />
              <span>اسألي عن المنتج على واتساب</span>
            </a>

            {/* Shipping note */}
            <div className="mt-6 flex items-center gap-2.5 rounded-2xl bg-slate-50 px-4 py-3 text-xs font-medium text-slate-600">
              <Truck className="h-4.5 w-4.5 shrink-0 text-[#1D8DF2]" />
              <span>
                شحن لجميع محافظات مصر • شحن مجاني للطلبات فوق 1,000 ج.م • خصم 10% بكود{' '}
                <strong className="text-[#1565D8]">{BRAND_CONTACT.promoCode}</strong>
              </span>
            </div>
          </div>
        </div>

        {/* Related */}
        {related.length > 0 && (
          <section className="mt-14">
            <h2 className="mb-6 text-xl font-extrabold text-[#0F172A]">منتجات مشابهة قد تعجبك</h2>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  )
}
