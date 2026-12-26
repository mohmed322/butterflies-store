import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Lock, Mail, Phone, ShieldCheck, User } from 'lucide-react'
import { ButterflyLogo } from '../components/ButterflyLogo'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'

export function AuthPage() {
  const { signIn, signUp } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()

  const [mode, setMode] = useState<'signin' | 'signup'>('signin')
  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<{ type: 'error' | 'success'; text: string } | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setMessage(null)
    setLoading(true)

    if (mode === 'signin') {
      const { error, profile } = await signIn(email, password)
      setLoading(false)
      if (error) {
        setMessage({ type: 'error', text: error })
        return
      }
      if (profile?.role === 'admin') {
        showToast('أهلاً بك يا أدمن! زر "لوحة الإدارة" ظاهر الآن في أعلى الموقع', 'success')
      } else {
        showToast('تم تسجيل الدخول بنجاح!', 'success')
      }
      navigate('/')
    } else {
      const { error, needsEmailConfirmation } = await signUp({
        email,
        password,
        fullName,
        phone,
      })
      setLoading(false)
      if (error) {
        setMessage({ type: 'error', text: error })
        return
      }
      if (needsEmailConfirmation) {
        setMessage({
          type: 'success',
          text: 'تم إنشاء حسابك! يرجى تأكيد بريدك الإلكتروني من الرسالة المرسلة لك ثم تسجيل الدخول.',
        })
      } else {
        showToast('تم إنشاء حسابك وتسجيل الدخول بنجاح!', 'success')
        navigate('/')
      }
    }
  }

  return (
    <div className="soft-ice-section flex min-h-[80vh] items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-white bg-white p-7 shadow-xl shadow-sky-100 sm:p-9">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-50">
            <ButterflyLogo className="h-9 w-9" />
          </div>
          <h1 className="font-display text-3xl font-bold text-[#0F172A]">Butterflies</h1>
          <p className="mt-1 text-sm text-slate-500">
            {mode === 'signin'
              ? 'سجّل الدخول لمتابعة طلباتك أو إدارة المتجر'
              : 'أنشئ حساباً جديداً لتسريع طلباتك ومتابعتها'}
          </p>
        </div>

        {/* Switch tabs */}
        <div className="mb-6 grid grid-cols-2 rounded-full bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => {
              setMode('signin')
              setMessage(null)
            }}
            className={`rounded-full py-2 text-sm font-bold transition ${
              mode === 'signin' ? 'bg-white text-[#1565D8] shadow-xs' : 'text-slate-500'
            }`}
          >
            تسجيل الدخول
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('signup')
              setMessage(null)
            }}
            className={`rounded-full py-2 text-sm font-bold transition ${
              mode === 'signup' ? 'bg-white text-[#1565D8] shadow-xs' : 'text-slate-500'
            }`}
          >
            حساب جديد
          </button>
        </div>

        {message && (
          <div
            className={`mb-4 rounded-2xl border px-4 py-3 text-xs font-semibold ${
              message.type === 'error'
                ? 'border-rose-200 bg-rose-50 text-rose-700'
                : 'border-emerald-200 bg-emerald-50 text-emerald-700'
            }`}
          >
            {message.text}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'signup' && (
            <>
              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700">الاسم الكامل</label>
                <div className="relative">
                  <User className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="مثال: آلاء حسني"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-10 pl-3.5 text-sm outline-none focus:border-[#1D8DF2] focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700">
                  رقم الهاتف (اختياري)
                </label>
                <div className="relative">
                  <Phone className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="tel"
                    dir="ltr"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="01xxxxxxxxx"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-10 pl-3.5 text-right text-sm outline-none focus:border-[#1D8DF2] focus:bg-white"
                  />
                </div>
              </div>
            </>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-700">البريد الإلكتروني</label>
            <div className="relative">
              <Mail className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="email"
                required
                dir="ltr"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-10 pl-3.5 text-right text-sm outline-none focus:border-[#1D8DF2] focus:bg-white"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-700">كلمة المرور</label>
            <div className="relative">
              <Lock className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="password"
                required
                minLength={6}
                dir="ltr"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-10 pl-3.5 text-right text-sm outline-none focus:border-[#1D8DF2] focus:bg-white"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-2 w-full rounded-full bg-[#1D8DF2] py-3.5 text-sm font-bold text-white shadow-md shadow-sky-200 transition hover:bg-[#1565D8] disabled:opacity-60"
          >
            {loading
              ? 'جاري المعالجة...'
              : mode === 'signin'
                ? 'تسجيل الدخول'
                : 'إنشاء الحساب'}
          </button>
        </form>

        <div className="mt-6 flex items-start gap-2 rounded-2xl bg-sky-50/70 p-3.5 text-xs text-slate-600">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#1D8DF2]" />
          <p>
            الحسابات الجديدة تُنشأ كحساب عميل عادي تلقائياً. لو حسابك <strong>Admin</strong> هيظهرلك زر <strong>لوحة الإدارة</strong> مباشرة بعد تسجيل الدخول.
          </p>
        </div>
      </div>
    </div>
  )
}
