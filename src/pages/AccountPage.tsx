import { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { LogOut, Package, ShieldCheck, User } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { supabase } from '../lib/supabase'
import type { Order } from '../types'
import { formatEGP, ORDER_STATUS_META, PAYMENT_METHOD_LABEL } from '../utils/format'

export function AccountPage() {
  const { user, profile, isAdmin, loading, signOut, refreshProfile } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()

  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [saving, setSaving] = useState(false)
  const [orders, setOrders] = useState<Order[]>([])
  const [ordersLoading, setOrdersLoading] = useState(true)

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name || '')
      setPhone(profile.phone || '')
    }
  }, [profile])

  useEffect(() => {
    if (!user) return
    setOrdersLoading(true)
    supabase
      .from('orders')
      .select('*, order_items(*)')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        setOrders((data as Order[]) ?? [])
        setOrdersLoading(false)
      })
  }, [user])

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-sky-200 border-t-[#1D8DF2]" />
      </div>
    )
  }

  if (!user) return <Navigate to="/auth" replace />

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    const { error } = await supabase
      .from('profiles')
      .update({ full_name: fullName.trim(), phone: phone.trim() })
      .eq('id', user.id)
    setSaving(false)
    if (error) {
      showToast('تعذر حفظ البيانات', 'error')
      return
    }
    await refreshProfile()
    showToast('تم تحديث بياناتك بنجاح')
  }

  return (
    <div className="soft-ice-section py-10">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-[#0F172A]">حسابي</h1>
            <p className="text-sm text-slate-500">{user.email}</p>
          </div>
          <div className="flex items-center gap-2">
            {isAdmin && (
              <Link
                to="/admin"
                className="inline-flex items-center gap-2 rounded-full bg-[#0F172A] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#1565D8]"
              >
                <ShieldCheck className="h-4 w-4 text-sky-300" />
                <span>لوحة الإدارة</span>
              </Link>
            )}
            <button
              onClick={async () => {
                await signOut()
                navigate('/')
              }}
              className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-2.5 text-sm font-bold text-slate-700 hover:bg-rose-50 hover:text-rose-600"
            >
              <LogOut className="h-4 w-4" />
              خروج
            </button>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
          {/* Profile */}
          <form
            onSubmit={handleSave}
            className="h-fit space-y-4 rounded-3xl border border-white bg-white p-6 shadow-sm"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-50 text-[#1D8DF2]">
                <User className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-bold text-[#0F172A]">البيانات الشخصية</h2>
                <span
                  className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                    isAdmin
                      ? 'bg-[#0F172A] text-sky-300'
                      : 'bg-sky-50 text-[#1565D8]'
                  }`}
                >
                  {isAdmin ? 'حساب أدمن (Admin)' : 'حساب عميل (Normal)'}
                </span>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">الاسم الكامل</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-[#1D8DF2] focus:bg-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">رقم الهاتف</label>
              <input
                type="tel"
                dir="ltr"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-right text-sm outline-none focus:border-[#1D8DF2] focus:bg-white"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full rounded-full bg-[#1D8DF2] py-2.5 text-sm font-bold text-white transition hover:bg-[#1565D8] disabled:opacity-60"
            >
              {saving ? 'جاري الحفظ...' : 'حفظ التعديلات'}
            </button>
          </form>

          {/* Orders */}
          <div className="rounded-3xl border border-white bg-white p-6 shadow-sm">
            <h2 className="mb-4 flex items-center gap-2 text-lg font-extrabold text-[#0F172A]">
              <Package className="h-5 w-5 text-[#1D8DF2]" />
              طلباتي السابقة
            </h2>

            {ordersLoading ? (
              <div className="py-12 text-center text-sm text-slate-400">جاري التحميل...</div>
            ) : orders.length === 0 ? (
              <div className="py-12 text-center">
                <p className="text-sm font-semibold text-slate-600">لسه مفيش طلبات مسجلة</p>
                <Link
                  to="/shop"
                  className="mt-4 inline-block rounded-full bg-[#1D8DF2] px-6 py-2.5 text-xs font-bold text-white"
                >
                  ابدأ التسوق
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map((order) => {
                  const st = ORDER_STATUS_META[order.status] ?? ORDER_STATUS_META.pending
                  return (
                    <div
                      key={order.id}
                      className="rounded-2xl border border-slate-100 bg-slate-50/50 p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="text-sm font-extrabold text-[#0F172A]">
                            طلب #{order.order_number}
                          </p>
                          <p className="text-xs text-slate-500">
                            {new Date(order.created_at).toLocaleDateString('ar-EG', {
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric',
                            })}{' '}
                            • {PAYMENT_METHOD_LABEL[order.payment_method] ?? order.payment_method}
                          </p>
                        </div>
                        <span
                          className={`rounded-full border px-3 py-1 text-xs font-bold ${st.bg} ${st.color}`}
                        >
                          {st.label}
                        </span>
                      </div>

                      {order.order_items && order.order_items.length > 0 && (
                        <ul className="mt-3 space-y-1.5 border-t border-slate-200/70 pt-3 text-xs text-slate-600">
                          {order.order_items.map((item) => (
                            <li key={item.id} className="flex justify-between gap-2">
                              <span>
                                {item.product_name} × {item.quantity}
                                {item.variant_label ? ` (${item.variant_label})` : ''}
                              </span>
                              <span className="font-bold text-slate-800">
                                {formatEGP(item.line_total)}
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}

                      <div className="mt-3 flex justify-between border-t border-slate-200/70 pt-2.5 text-sm font-extrabold">
                        <span>الإجمالي</span>
                        <span className="text-[#1565D8]">{formatEGP(order.total)}</span>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
