import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle2, MessageCircle, ShoppingBag, Tag } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { useToast } from '../context/ToastContext'
import { supabase } from '../lib/supabase'
import type { PaymentMethod } from '../types'
import {
  BRAND_CONTACT,
  EGYPT_GOVERNORATES,
  formatEGP,
  SHIPPING_FEES_BY_GOVERNORATE,
} from '../utils/format'

interface OrderResult {
  order_id: string
  order_number: string
  subtotal: number
  discount_amount: number
  promo_code: string | null
  shipping_fee: number
  total: number
}

export function CheckoutPage() {
  const { user, profile } = useAuth()
  const {
    items,
    subtotal,
    discountAmount,
    appliedPromo,
    governorate,
    setGovernorate,
    shippingFee,
    total,
    clearCart,
    applyPromoCode,
    removePromoCode,
  } = useCart()
  const { showToast } = useToast()

  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [address, setAddress] = useState('')
  const [notes, setNotes] = useState('')
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod')
  const [promoInput, setPromoInput] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [orderResult, setOrderResult] = useState<OrderResult | null>(null)

  useEffect(() => {
    if (profile) {
      setFullName((v) => v || profile.full_name || '')
      setPhone((v) => v || profile.phone || '')
      setEmail((v) => v || profile.email || user?.email || '')
    } else if (user?.email) {
      setEmail((v) => v || user.email || '')
    }
  }, [profile, user])

  const handlePromo = async (e: React.FormEvent) => {
    e.preventDefault()
    const res = await applyPromoCode(promoInput)
    showToast(res.message, res.valid ? 'success' : 'error')
    if (res.valid) setPromoInput('')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (items.length === 0) return

    setSubmitting(true)
    const { data, error } = await supabase.rpc('place_order', {
      p_customer_name: fullName,
      p_customer_phone: phone,
      p_customer_email: email,
      p_shipping_address: address,
      p_governorate: governorate,
      p_notes: notes,
      p_payment_method: paymentMethod,
      p_promo_code: appliedPromo?.code ?? '',
      p_items: items.map((i) => ({
        product_id: i.product_id,
        quantity: i.quantity,
        variant_label: i.variant_label,
        custom_note: i.custom_note,
      })),
    })
    setSubmitting(false)

    if (error) {
      showToast(error.message || 'تعذر إرسال الطلب، حاول مرة أخرى', 'error')
      return
    }

    const placed = data as OrderResult
    setOrderResult(placed)
    clearCart()
    showToast('تم تسجيل طلبك بنجاح! 🎉')
    window.scrollTo({ top: 0, behavior: 'smooth' })

    // Fire-and-forget admin email notification via Supabase Edge Function
    supabase.functions
      .invoke('notify-order', { body: { order_id: placed.order_id } })
      .catch((err) => console.warn('Order notification skipped:', err))
  }

  if (orderResult) {
    const waMsg = encodeURIComponent(
      `أهلاً Butterflies! تم تسجيل طلبي رقم ${orderResult.order_number} بإجمالي ${formatEGP(
        orderResult.total
      )}. الاسم: ${fullName}`
    )
    return (
      <div className="soft-ice-section py-16">
        <div className="mx-auto max-w-xl rounded-3xl border border-white bg-white p-8 text-center shadow-lg">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <h1 className="text-2xl font-extrabold text-[#0F172A]">شكراً لطلبك من Butterflies!</h1>
          <p className="mt-2 text-sm text-slate-600">
            تم استلام طلبك بنجاح وهنتواصل معاكي لتأكيد التفاصيل والشحن.
          </p>

          <div className="my-6 rounded-2xl bg-sky-50 p-5 text-sm">
            <p className="text-slate-500">رقم الطلب</p>
            <p className="mt-1 text-2xl font-extrabold tracking-wider text-[#1565D8]">
              {orderResult.order_number}
            </p>
            <div className="mt-4 space-y-1.5 border-t border-sky-200/70 pt-3 text-slate-700">
              <div className="flex justify-between">
                <span>المجموع الفرعي</span>
                <span>{formatEGP(orderResult.subtotal)}</span>
              </div>
              {orderResult.discount_amount > 0 && (
                <div className="flex justify-between text-emerald-600">
                  <span>خصم ({orderResult.promo_code})</span>
                  <span>-{formatEGP(orderResult.discount_amount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>الشحن</span>
                <span>
                  {orderResult.shipping_fee === 0 ? 'مجاني' : formatEGP(orderResult.shipping_fee)}
                </span>
              </div>
              <div className="flex justify-between border-t border-sky-200/70 pt-2 text-base font-extrabold text-[#0F172A]">
                <span>الإجمالي</span>
                <span className="text-[#1565D8]">{formatEGP(orderResult.total)}</span>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
            <a
              href={`https://wa.me/${BRAND_CONTACT.whatsapp}?text=${waMsg}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-emerald-600 px-6 py-3 text-sm font-bold text-white hover:bg-emerald-700"
            >
              <MessageCircle className="h-4 w-4" />
              تأكيد عبر واتساب
            </a>
            <Link
              to="/shop"
              className="inline-flex items-center justify-center rounded-full border border-slate-200 px-6 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50"
            >
              متابعة التسوق
            </Link>
          </div>
        </div>
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <ShoppingBag className="mx-auto mb-4 h-12 w-12 text-sky-300" />
        <h1 className="text-2xl font-extrabold text-[#0F172A]">سلتك فارغة حالياً</h1>
        <p className="mt-2 text-sm text-slate-500">أضيفي منتجات أولاً لإتمام الطلب.</p>
        <Link
          to="/shop"
          className="mt-6 inline-block rounded-full bg-[#1D8DF2] px-7 py-3 text-sm font-bold text-white"
        >
          تصفح المنتجات
        </Link>
      </div>
    )
  }

  return (
    <div className="soft-ice-section py-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <h1 className="mb-6 text-2xl font-extrabold text-[#0F172A] sm:text-3xl">إتمام الطلب</h1>

        <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
          {/* Form */}
          <form
            onSubmit={handleSubmit}
            className="space-y-5 rounded-3xl border border-white bg-white p-6 shadow-sm sm:p-8"
          >
            <h2 className="text-lg font-extrabold text-[#0F172A]">بيانات الشحن والتواصل</h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700">
                  الاسم الكامل <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="الاسم ثلاثي"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-[#1D8DF2] focus:bg-white"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700">
                  رقم الموبايل / واتساب <span className="text-rose-500">*</span>
                </label>
                <input
                  type="tel"
                  required
                  dir="ltr"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="01xxxxxxxxx"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-right text-sm outline-none focus:border-[#1D8DF2] focus:bg-white"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700">
                  البريد الإلكتروني (اختياري)
                </label>
                <input
                  type="email"
                  dir="ltr"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-right text-sm outline-none focus:border-[#1D8DF2] focus:bg-white"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700">
                  المحافظة <span className="text-rose-500">*</span>
                </label>
                <select
                  value={governorate}
                  onChange={(e) => setGovernorate(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-[#1D8DF2] focus:bg-white"
                >
                  {EGYPT_GOVERNORATES.map((gov) => (
                    <option key={gov} value={gov}>
                      {gov} — {formatEGP(SHIPPING_FEES_BY_GOVERNORATE[gov] ?? 90)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">
                العنوان بالتفصيل <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="المنطقة، الشارع، رقم العمارة والشقة..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-[#1D8DF2] focus:bg-white"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">
                ملاحظات إضافية (اختياري)
              </label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="مواعيد التوصيل المفضلة أو تفاصيل تغليف هدية..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-[#1D8DF2] focus:bg-white"
              />
            </div>

            <div className="pt-2">
              <p className="mb-2.5 text-sm font-bold text-[#0F172A]">طريقة الدفع</p>
              <div className="grid gap-3 sm:grid-cols-3">
                {[
                  { id: 'cod' as PaymentMethod, label: 'الدفع عند الاستلام' },
                  { id: 'instapay' as PaymentMethod, label: 'InstaPay' },
                  { id: 'vodafone_cash' as PaymentMethod, label: 'فودافون كاش' },
                ].map((m) => (
                  <label
                    key={m.id}
                    className={`flex cursor-pointer items-center gap-2 rounded-2xl border p-3.5 text-sm font-bold transition ${
                      paymentMethod === m.id
                        ? 'border-[#1D8DF2] bg-sky-50 text-[#1565D8]'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-sky-200'
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment"
                      checked={paymentMethod === m.id}
                      onChange={() => setPaymentMethod(m.id)}
                      className="accent-[#1D8DF2]"
                    />
                    <span>{m.label}</span>
                  </label>
                ))}
              </div>
              {paymentMethod !== 'cod' && (
                <p className="mt-2 rounded-xl bg-amber-50 px-3.5 py-2 text-xs text-amber-800">
                  بعد تأكيد الطلب هنتواصل معاكي على واتساب لإرسال رقم التحويل وتأكيد الإيصال.
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 w-full rounded-full bg-[#1D8DF2] py-4 text-sm font-extrabold text-white shadow-lg shadow-sky-200 transition hover:bg-[#1565D8] disabled:opacity-60"
            >
              {submitting ? 'جاري تسجيل الطلب...' : `تأكيد الطلب • ${formatEGP(total)}`}
            </button>
          </form>

          {/* Summary */}
          <div className="h-fit space-y-4 rounded-3xl border border-white bg-white p-6 shadow-sm">
            <h2 className="text-lg font-extrabold text-[#0F172A]">ملخص الطلب</h2>

            <ul className="divide-y divide-slate-100">
              {items.map((item) => (
                <li key={item.key} className="flex gap-3 py-3">
                  <img
                    src={item.image_url}
                    alt={item.name}
                    className="h-16 w-16 shrink-0 rounded-xl object-cover"
                  />
                  <div className="flex-1">
                    <p className="line-clamp-1 text-sm font-bold text-[#0F172A]">{item.name}</p>
                    <p className="text-xs text-slate-500">
                      الكمية: {item.quantity}
                      {item.variant_label ? ` • ${item.variant_label}` : ''}
                    </p>
                    {item.custom_note && (
                      <p className="text-xs text-[#1565D8]">تخصيص: {item.custom_note}</p>
                    )}
                  </div>
                  <span className="text-sm font-bold text-[#0F172A]">
                    {formatEGP(item.unit_price * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>

            {appliedPromo ? (
              <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-800">
                <span className="flex items-center gap-1.5">
                  <Tag className="h-3.5 w-3.5" />
                  كود {appliedPromo.code} (-{appliedPromo.percent}%)
                </span>
                <button onClick={removePromoCode} className="underline">
                  إزالة
                </button>
              </div>
            ) : (
              <form onSubmit={handlePromo} className="flex gap-2">
                <input
                  type="text"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  placeholder={`كود الخصم (${BRAND_CONTACT.promoCode})`}
                  className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-[#1D8DF2]"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-[#0F172A] px-4 py-2 text-xs font-bold text-white"
                >
                  تطبيق
                </button>
              </form>
            )}

            <div className="space-y-2 border-t border-slate-100 pt-3 text-sm">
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
                <span>الشحن ({governorate})</span>
                <span>{shippingFee === 0 ? 'مجاني' : formatEGP(shippingFee)}</span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2 text-lg font-extrabold text-[#0F172A]">
                <span>الإجمالي</span>
                <span className="text-[#1565D8]">{formatEGP(total)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
