import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Minus, Plus, ShoppingBag, Tag, Trash2, Truck, X } from 'lucide-react'
import { useCart } from '../context/CartContext'
import { useToast } from '../context/ToastContext'
import { BRAND_CONTACT, formatEGP } from '../utils/format'

export function CartDrawer() {
  const {
    items,
    itemCount,
    subtotal,
    discountAmount,
    appliedPromo,
    shippingFee,
    total,
    isOpen,
    closeCart,
    updateQuantity,
    removeItem,
    applyPromoCode,
    removePromoCode,
  } = useCart()
  const { showToast } = useToast()

  const [promoInput, setPromoInput] = useState('')
  const [promoLoading, setPromoLoading] = useState(false)

  if (!isOpen) return null

  const freeShippingRemaining = Math.max(0, 1000 - (subtotal - discountAmount))
  const shippingProgress = Math.min(100, ((subtotal - discountAmount) / 1000) * 100)

  const handleApplyPromo = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!promoInput.trim()) return
    setPromoLoading(true)
    const res = await applyPromoCode(promoInput)
    setPromoLoading(false)
    showToast(res.message, res.valid ? 'success' : 'error')
    if (res.valid) setPromoInput('')
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="absolute inset-0 bg-slate-900/45 backdrop-blur-xs"
        onClick={closeCart}
      />

      <aside className="relative flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-sky-50 text-[#1D8DF2]">
              <ShoppingBag className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#0F172A]">سلة التسوق</h2>
              <p className="text-xs text-slate-500">{itemCount} منتج في السلة</p>
            </div>
          </div>
          <button
            onClick={closeCart}
            className="rounded-full p-2 text-slate-500 transition hover:bg-slate-100"
            aria-label="إغلاق السلة"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Free shipping bar */}
        {items.length > 0 && (
          <div className="border-b border-slate-100 bg-sky-50/60 px-5 py-3">
            <div className="mb-1.5 flex items-center gap-2 text-xs font-semibold text-slate-700">
              <Truck className="h-4 w-4 text-[#1D8DF2]" />
              {freeShippingRemaining === 0 ? (
                <span className="text-emerald-700">مبروك! حصلتي على شحن مجاني 🎉</span>
              ) : (
                <span>
                  أضيفي {formatEGP(freeShippingRemaining)} للحصول على شحن مجاني
                </span>
              )}
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-sky-100">
              <div
                className="h-full rounded-full bg-[#1D8DF2] transition-all duration-300"
                style={{ width: `${shippingProgress}%` }}
              />
            </div>
          </div>
        )}

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-sky-50 text-[#1D8DF2]/70">
                <ShoppingBag className="h-9 w-9" />
              </div>
              <p className="text-base font-bold text-[#0F172A]">سلتك فارغة حالياً</p>
              <p className="mt-1 max-w-[240px] text-sm text-slate-500">
                اكتشفي تشكيلتنا المميزة من الإكسسوارات الهاند ميد والمجات والميداليات
              </p>
              <Link
                to="/shop"
                onClick={closeCart}
                className="mt-5 rounded-full bg-[#1D8DF2] px-6 py-2.5 text-sm font-bold text-white transition hover:bg-[#1565D8]"
              >
                ابدأ التسوق
              </Link>
            </div>
          ) : (
            <ul className="space-y-4">
              {items.map((item) => (
                <li
                  key={item.key}
                  className="flex gap-3.5 rounded-2xl border border-slate-100 bg-white p-3 shadow-xs"
                >
                  <Link
                    to={`/product/${item.slug}`}
                    onClick={closeCart}
                    className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-slate-50"
                  >
                    <img
                      src={item.image_url}
                      alt={item.name}
                      className="h-full w-full object-cover"
                    />
                  </Link>
                  <div className="flex flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <Link
                          to={`/product/${item.slug}`}
                          onClick={closeCart}
                          className="line-clamp-2 text-sm font-bold text-[#0F172A] hover:text-[#1565D8]"
                        >
                          {item.name}
                        </Link>
                        {item.variant_label && (
                          <p className="mt-0.5 text-xs text-slate-500">
                            الاختيار: {item.variant_label}
                          </p>
                        )}
                        {item.custom_note && (
                          <p className="mt-0.5 text-xs text-[#1565D8]">
                            ملاحظة/اسم: {item.custom_note}
                          </p>
                        )}
                      </div>
                      <button
                        onClick={() => removeItem(item.key)}
                        className="rounded-lg p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-500"
                        aria-label="حذف"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-2 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50">
                        <button
                          onClick={() => updateQuantity(item.key, item.quantity - 1)}
                          className="p-1.5 text-slate-600 hover:text-[#1D8DF2]"
                          aria-label="تقليل"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-7 text-center text-xs font-bold">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.key, item.quantity + 1)}
                          className="p-1.5 text-slate-600 hover:text-[#1D8DF2]"
                          aria-label="زيادة"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <span className="text-sm font-extrabold text-[#1565D8]">
                        {formatEGP(item.unit_price * item.quantity)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer / Totals */}
        {items.length > 0 && (
          <div className="border-t border-slate-100 bg-slate-50/70 px-5 py-4">
            {/* Promo input */}
            {appliedPromo ? (
              <div className="mb-3 flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-800">
                <span className="flex items-center gap-1.5">
                  <Tag className="h-3.5 w-3.5" />
                  تم تطبيق الكود {appliedPromo.code} (-{appliedPromo.percent}%)
                </span>
                <button
                  onClick={removePromoCode}
                  className="text-emerald-700 underline hover:text-emerald-900"
                >
                  إزالة
                </button>
              </div>
            ) : (
              <form onSubmit={handleApplyPromo} className="mb-3 flex gap-2">
                <input
                  type="text"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  placeholder={`كود الخصم (مثال: ${BRAND_CONTACT.promoCode})`}
                  className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-[#1D8DF2]"
                />
                <button
                  type="submit"
                  disabled={promoLoading}
                  className="rounded-xl bg-[#0F172A] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#1D8DF2] disabled:opacity-60"
                >
                  {promoLoading ? '...' : 'تطبيق'}
                </button>
              </form>
            )}

            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>المجموع الفرعي</span>
                <span>{formatEGP(subtotal)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between font-semibold text-emerald-600">
                  <span>الخصم</span>
                  <span>-{formatEGP(discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-600">
                <span>الشحن</span>
                <span>{shippingFee === 0 ? 'مجاني' : formatEGP(shippingFee)}</span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-extrabold text-[#0F172A]">
                <span>الإجمالي</span>
                <span className="text-[#1565D8]">{formatEGP(total)}</span>
              </div>
            </div>

            <Link
              to="/checkout"
              onClick={closeCart}
              className="mt-4 flex w-full items-center justify-center rounded-full bg-[#1D8DF2] px-6 py-3.5 text-sm font-bold text-white shadow-md shadow-sky-200 transition hover:bg-[#1565D8]"
            >
              إتمام الطلب الآن
            </Link>
          </div>
        )}
      </aside>
    </div>
  )
}
