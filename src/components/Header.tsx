import { useEffect, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import {
  LogOut,
  Menu,
  Search,
  ShieldCheck,
  ShoppingBag,
  User,
  X,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import type { Category } from '../types'
import { ButterflyLogo } from './ButterflyLogo'

export function Header({ categories }: { categories: Category[] }) {
  const { user, profile, isAdmin, signOut } = useAuth()
  const { itemCount, openCart } = useCart()
  const navigate = useNavigate()

  const [drawerOpen, setDrawerOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [scrolled, setScrolled] = useState(false)

  const navCategories = categories.filter((c) => c.show_in_nav)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    const q = searchTerm.trim()
    setSearchOpen(false)
    setDrawerOpen(false)
    navigate(q ? `/shop?q=${encodeURIComponent(q)}` : '/shop')
  }

  const handleContact = (e: React.MouseEvent) => {
    e.preventDefault()
    setDrawerOpen(false)
    const el = document.getElementById('contact')
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' })
    } else {
      navigate('/')
      setTimeout(() => {
        document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })
      }, 250)
    }
  }

  return (
    <>
      {/* Announcement strip */}
      <div className="bg-[#0F172A] px-4 py-1.5 text-center text-xs font-medium text-white">
        <span className="opacity-90">خصم 10% على كل الطلبات أونلاين بكود </span>
        <span className="mx-1 rounded-full bg-[#1D8DF2] px-2 py-0.5 font-bold tracking-wider">
          ALAA322
        </span>
        <span className="hidden opacity-90 sm:inline"> • شحن مجاني للطلبات فوق 1,000 ج.م</span>
      </div>

      {/* Main sticky header */}
      <header
        className={`brand-header-gradient sticky top-0 z-40 transition-shadow duration-200 ${
          scrolled ? 'shadow-md' : 'border-b border-white/50'
        }`}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          {/* Right side (RTL start): Mobile menu + Logo */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setDrawerOpen(true)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/70 text-[#1565D8] transition hover:bg-white lg:hidden"
              aria-label="القائمة"
            >
              <Menu className="h-5 w-5" />
            </button>

            <Link to="/" className="group flex items-center gap-2">
              <ButterflyLogo className="h-9 w-9 transition-transform duration-300 group-hover:scale-105" />
              <div className="leading-none">
                <span className="font-display block text-2xl font-bold tracking-tight text-[#0F172A]">
                  Butterflies
                </span>
                <span className="hidden text-[10px] font-semibold text-[#1565D8] sm:block">
                  Handmade Accessories
                </span>
              </div>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-1 lg:flex">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `rounded-full px-3.5 py-1.5 text-sm font-semibold transition ${
                  isActive
                    ? 'bg-white/90 text-[#1565D8] shadow-sm'
                    : 'text-[#0F172A]/85 hover:bg-white/55 hover:text-[#1565D8]'
                }`
              }
            >
              الرئيسية
            </NavLink>
            <NavLink
              to="/shop"
              end
              className={({ isActive }) =>
                `rounded-full px-3.5 py-1.5 text-sm font-semibold transition ${
                  isActive
                    ? 'bg-white/90 text-[#1565D8] shadow-sm'
                    : 'text-[#0F172A]/85 hover:bg-white/55 hover:text-[#1565D8]'
                }`
              }
            >
              تسوق الكل
            </NavLink>
            {navCategories.map((cat) => (
              <NavLink
                key={cat.id}
                to={`/shop/${cat.slug}`}
                className={({ isActive }) =>
                  `rounded-full px-3.5 py-1.5 text-sm font-semibold transition ${
                    isActive
                      ? 'bg-white/90 text-[#1565D8] shadow-sm'
                      : 'text-[#0F172A]/85 hover:bg-white/55 hover:text-[#1565D8]'
                  }`
                }
              >
                {cat.name_ar}
              </NavLink>
            ))}
            <a
              href="#contact"
              onClick={handleContact}
              className="rounded-full px-3.5 py-1.5 text-sm font-semibold text-[#0F172A]/85 transition hover:bg-white/55 hover:text-[#1565D8]"
            >
              تواصل معنا
            </a>
          </nav>

          {/* Left side (RTL end): Actions */}
          <div className="flex items-center gap-2">
            {/* Admin shortcut (only visible when signed in as admin!) */}
            {isAdmin && (
              <Link
                to="/admin"
                className="hidden items-center gap-1.5 rounded-full bg-[#0F172A] px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-[#1565D8] sm:inline-flex"
              >
                <ShieldCheck className="h-4 w-4 text-sky-300" />
                <span>لوحة الإدارة</span>
              </Link>
            )}

            <button
              onClick={() => setSearchOpen((s) => !s)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/75 text-[#0F172A] transition hover:bg-white hover:text-[#1565D8]"
              aria-label="بحث"
            >
              <Search className="h-4.5 w-4.5" />
            </button>

            <button
              onClick={openCart}
              className="relative inline-flex h-10 items-center gap-1.5 rounded-full bg-white/85 px-3 text-[#0F172A] transition hover:bg-white hover:text-[#1565D8]"
              aria-label="سلة التسوق"
            >
              <ShoppingBag className="h-4.5 w-4.5" />
              {itemCount > 0 && (
                <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#1D8DF2] px-1 text-[11px] font-bold text-white">
                  {itemCount}
                </span>
              )}
            </button>

            {user ? (
              <Link
                to={isAdmin ? '/admin' : '/account'}
                className="inline-flex h-10 items-center gap-2 rounded-full bg-white/85 px-3 text-sm font-semibold text-[#0F172A] transition hover:bg-white hover:text-[#1565D8]"
                title={profile?.full_name || user.email}
              >
                <User className="h-4.5 w-4.5 text-[#1D8DF2]" />
                <span className="hidden max-w-[96px] truncate md:inline">
                  {profile?.full_name?.split(' ')[0] || 'حسابي'}
                </span>
              </Link>
            ) : (
              <Link
                to="/auth"
                className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#1D8DF2] px-4 text-xs font-bold text-white shadow-sm transition hover:bg-[#1565D8] sm:text-sm"
              >
                <User className="h-4 w-4" />
                <span className="hidden sm:inline">تسجيل الدخول</span>
                <span className="sm:hidden">دخول</span>
              </Link>
            )}
          </div>
        </div>

        {/* Collapsible Search bar */}
        {searchOpen && (
          <div className="border-t border-white/60 bg-white/95 px-4 py-3 backdrop-blur-md">
            <form onSubmit={handleSearch} className="mx-auto flex max-w-2xl items-center gap-2">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  autoFocus
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="ابحثي عن حلق، مج قهوة، ميدالية اسم، سبحة..."
                  className="w-full rounded-full border border-sky-200 bg-sky-50/40 py-2.5 pr-10 pl-4 text-sm text-[#0F172A] outline-none transition focus:border-[#1D8DF2] focus:bg-white"
                />
              </div>
              <button
                type="submit"
                className="rounded-full bg-[#1D8DF2] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#1565D8]"
              >
                بحث
              </button>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="rounded-full p-2 text-slate-500 hover:bg-slate-100"
                aria-label="إغلاق البحث"
              >
                <X className="h-5 w-5" />
              </button>
            </form>
          </div>
        )}
      </header>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-xs"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="absolute top-0 right-0 flex h-full w-80 max-w-[85vw] flex-col bg-white shadow-2xl">
            <div className="brand-header-gradient flex items-center justify-between px-5 py-4">
              <div className="flex items-center gap-2">
                <ButterflyLogo className="h-8 w-8" />
                <span className="font-display text-2xl font-bold text-[#0F172A]">Butterflies</span>
              </div>
              <button
                onClick={() => setDrawerOpen(false)}
                className="rounded-full bg-white/80 p-1.5 text-slate-700"
                aria-label="إغلاق"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4">
              <form onSubmit={handleSearch} className="mb-4">
                <div className="relative">
                  <Search className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="ابحث في المتجر..."
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-9 pl-3 text-sm outline-none focus:border-[#1D8DF2] focus:bg-white"
                  />
                </div>
              </form>

              {isAdmin && (
                <Link
                  to="/admin"
                  onClick={() => setDrawerOpen(false)}
                  className="mb-3 flex items-center justify-between rounded-2xl bg-[#0F172A] px-4 py-3 text-sm font-bold text-white"
                >
                  <span className="flex items-center gap-2">
                    <ShieldCheck className="h-4.5 w-4.5 text-sky-300" />
                    لوحة إدارة المتجر
                  </span>
                  <span className="rounded-full bg-[#1D8DF2] px-2 py-0.5 text-[10px]">Admin</span>
                </Link>
              )}

              <div className="space-y-1">
                <Link
                  to="/"
                  onClick={() => setDrawerOpen(false)}
                  className="block rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-sky-50 hover:text-[#1565D8]"
                >
                  الرئيسية
                </Link>
                <Link
                  to="/shop"
                  onClick={() => setDrawerOpen(false)}
                  className="block rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-sky-50 hover:text-[#1565D8]"
                >
                  تسوق الكل
                </Link>
                <div className="my-2 border-t border-slate-100" />
                <p className="px-4 py-1 text-xs font-bold text-slate-400">الأقسام</p>
                {categories.map((cat) => (
                  <Link
                    key={cat.id}
                    to={`/shop/${cat.slug}`}
                    onClick={() => setDrawerOpen(false)}
                    className="flex items-center justify-between rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-sky-50 hover:text-[#1565D8]"
                  >
                    <span>{cat.name_ar}</span>
                    <span className="font-display text-xs text-slate-400">{cat.name_en}</span>
                  </Link>
                ))}
                <div className="my-2 border-t border-slate-100" />
                <a
                  href="#contact"
                  onClick={handleContact}
                  className="block rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-sky-50 hover:text-[#1565D8]"
                >
                  تواصل معنا
                </a>
              </div>
            </div>

            <div className="border-t border-slate-100 p-4">
              {user ? (
                <div className="space-y-2">
                  <Link
                    to="/account"
                    onClick={() => setDrawerOpen(false)}
                    className="flex items-center gap-2 rounded-xl bg-sky-50 px-4 py-2.5 text-sm font-semibold text-[#1565D8]"
                  >
                    <User className="h-4 w-4" />
                    <span className="truncate">{profile?.full_name || user.email}</span>
                  </Link>
                  <button
                    onClick={async () => {
                      await signOut()
                      setDrawerOpen(false)
                      navigate('/')
                    }}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-rose-50 hover:text-rose-600"
                  >
                    <LogOut className="h-4 w-4" />
                    تسجيل الخروج
                  </button>
                </div>
              ) : (
                <Link
                  to="/auth"
                  onClick={() => setDrawerOpen(false)}
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-[#1D8DF2] px-4 py-3 text-sm font-bold text-white"
                >
                  <User className="h-4 w-4" />
                  تسجيل الدخول / إنشاء حساب
                </Link>
              )}
            </div>
          </aside>
        </div>
      )}
    </>
  )
}
