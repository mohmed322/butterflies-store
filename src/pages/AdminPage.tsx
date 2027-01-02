import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import {
  Edit3,
  Eye,
  EyeOff,
  FolderKanban,
  LayoutDashboard,
  MessageCircle,
  Package,
  Plus,
  Search,
  ShieldAlert,
  ShoppingCart,
  Star,
  Tag,
  Trash2,
  Upload,
} from 'lucide-react'
import { ProductModal } from '../components/admin/ProductModal'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { PRODUCT_IMAGES_BUCKET, supabase } from '../lib/supabase'
import type { Category, Order, OrderStatus, Product, PromoCode } from '../types'
import {
  formatEGP,
  ORDER_STATUS_META,
  PAYMENT_METHOD_LABEL,
  slugify,
} from '../utils/format'

type AdminTab = 'overview' | 'products' | 'categories' | 'orders' | 'promos'

export function AdminPage({
  onCatalogChanged,
}: {
  onCatalogChanged: () => void
}) {
  const { user, isAdmin, loading: authLoading } = useAuth()
  const { showToast } = useToast()

  const [tab, setTab] = useState<AdminTab>('products')
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [orders, setOrders] = useState<Order[]>([])
  const [promos, setPromos] = useState<PromoCode[]>([])
  const [dataLoading, setDataLoading] = useState(true)

  // Products filters & modal
  const [productSearch, setProductSearch] = useState('')
  const [filterCat, setFilterCat] = useState('all')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)

  // Category form (add / edit)
  const [editingCategory, setEditingCategory] = useState<Category | null>(null)
  const [newCatAr, setNewCatAr] = useState('')
  const [newCatEn, setNewCatEn] = useState('')
  const [newCatSlug, setNewCatSlug] = useState('')
  const [newCatDesc, setNewCatDesc] = useState('')
  const [newCatImg, setNewCatImg] = useState('')
  const [newCatOrder, setNewCatOrder] = useState('')
  const [newCatFeatured, setNewCatFeatured] = useState(false)
  const [newCatNav, setNewCatNav] = useState(true)
  const [catImgUploading, setCatImgUploading] = useState(false)

  // New Promo form
  const [newPromoCode, setNewPromoCode] = useState('')
  const [newPromoPercent, setNewPromoPercent] = useState('10')
  const [newPromoMin, setNewPromoMin] = useState('0')

  const fetchAll = useCallback(async () => {
    setDataLoading(true)
    const [pRes, cRes, oRes, prRes] = await Promise.all([
      supabase.from('products').select('*').order('created_at', { ascending: false }),
      supabase.from('categories').select('*').order('sort_order', { ascending: true }),
      supabase.from('orders').select('*, order_items(*)').order('created_at', { ascending: false }),
      supabase.from('promo_codes').select('*').order('created_at', { ascending: false }),
    ])
    setProducts((pRes.data as Product[]) ?? [])
    setCategories((cRes.data as Category[]) ?? [])
    setOrders((oRes.data as Order[]) ?? [])
    setPromos((prRes.data as PromoCode[]) ?? [])
    setDataLoading(false)
  }, [])

  useEffect(() => {
    if (isAdmin) {
      fetchAll()
    }
  }, [isAdmin, fetchAll])

  const filteredProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase()
    return products.filter((p) => {
      if (filterCat !== 'all' && p.category_id !== filterCat) return false
      if (q && !`${p.name} ${p.slug} ${p.description}`.toLowerCase().includes(q)) return false
      return true
    })
  }, [products, productSearch, filterCat])

  const stats = useMemo(() => {
    const activeProducts = products.filter((p) => p.is_active).length
    const pendingOrders = orders.filter((o) => o.status === 'pending').length
    const totalRevenue = orders
      .filter((o) => o.status !== 'cancelled')
      .reduce((sum, o) => sum + Number(o.total || 0), 0)
    return {
      totalProducts: products.length,
      activeProducts,
      totalCategories: categories.length,
      totalOrders: orders.length,
      pendingOrders,
      totalRevenue,
    }
  }, [products, categories, orders])

  const catName = (id: string) => categories.find((c) => c.id === id)?.name_ar ?? '—'

  if (authLoading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <div className="h-9 w-9 animate-spin rounded-full border-4 border-sky-200 border-t-[#1D8DF2]" />
      </div>
    )
  }

  if (!user) return <Navigate to="/auth" replace />

  if (!isAdmin) {
    return (
      <div className="soft-ice-section flex min-h-[75vh] items-center justify-center px-4 py-12">
        <div className="max-w-md rounded-3xl border border-white bg-white p-8 text-center shadow-lg">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
            <ShieldAlert className="h-8 w-8" />
          </div>
          <h1 className="text-xl font-extrabold text-[#0F172A]">غير مصرح بالدخول</h1>
          <p className="mt-2 text-sm text-slate-600">
            حسابك الحالي مسجل كحساب عميل عادي (<strong>normal</strong>). لوحة إدارة المتجر متاحة فقط لحسابات الأدمن (<strong>admin</strong>).
          </p>
          <Link
            to="/"
            className="mt-6 inline-flex rounded-full bg-[#1D8DF2] px-6 py-2.5 text-sm font-bold text-white"
          >
            العودة إلى المتجر
          </Link>
        </div>
      </div>
    )
  }

  const toggleProductActive = async (p: Product) => {
    const { error } = await supabase
      .from('products')
      .update({ is_active: !p.is_active })
      .eq('id', p.id)
    if (error) {
      showToast('تعذر تحديث حالة المنتج', 'error')
      return
    }
    showToast(p.is_active ? 'تم إخفاء المنتج من المتجر' : 'تم تفعيل المنتج في المتجر')
    fetchAll()
    onCatalogChanged()
  }

  const toggleProductFeatured = async (p: Product) => {
    const { error } = await supabase
      .from('products')
      .update({ is_featured: !p.is_featured })
      .eq('id', p.id)
    if (error) {
      showToast('تعذر التحديث', 'error')
      return
    }
    fetchAll()
    onCatalogChanged()
  }

  const deleteProduct = async (p: Product) => {
    if (!window.confirm(`هل أنت متأكد من حذف المنتج "${p.name}"؟`)) return
    const { error } = await supabase.from('products').delete().eq('id', p.id)
    if (error) {
      showToast(`تعذر حذف المنتج: ${error.message}`, 'error')
      return
    }
    showToast('تم حذف المنتج بنجاح')
    fetchAll()
    onCatalogChanged()
  }

  const resetCategoryForm = () => {
    setEditingCategory(null)
    setNewCatAr('')
    setNewCatEn('')
    setNewCatSlug('')
    setNewCatDesc('')
    setNewCatImg('')
    setNewCatOrder('')
    setNewCatFeatured(false)
    setNewCatNav(true)
  }

  const startEditCategory = (cat: Category) => {
    setEditingCategory(cat)
    setNewCatAr(cat.name_ar)
    setNewCatEn(cat.name_en)
    setNewCatSlug(cat.slug)
    setNewCatDesc(cat.description || '')
    setNewCatImg(cat.image_url || '')
    setNewCatOrder(String(cat.sort_order ?? 0))
    setNewCatFeatured(cat.is_featured)
    setNewCatNav(cat.show_in_nav)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleUploadCategoryImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (file.size > 5 * 1024 * 1024) {
      showToast('حجم الصورة يجب أن يكون أقل من 5 ميجابايت', 'error')
      return
    }
    setCatImgUploading(true)
    const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg'
    const filePath = `categories/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`

    const { error } = await supabase.storage
      .from(PRODUCT_IMAGES_BUCKET)
      .upload(filePath, file, { upsert: true })

    if (error) {
      setCatImgUploading(false)
      showToast(`فشل رفع صورة القسم: ${error.message}`, 'error')
      return
    }

    const { data } = supabase.storage.from(PRODUCT_IMAGES_BUCKET).getPublicUrl(filePath)
    setNewCatImg(data.publicUrl)
    setCatImgUploading(false)
    showToast('تم رفع صورة القسم بنجاح إلى Supabase Storage!')
  }

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newCatAr.trim() || !newCatEn.trim()) return
    const payload = {
      name_ar: newCatAr.trim(),
      name_en: newCatEn.trim(),
      slug: newCatSlug.trim() || slugify(newCatEn),
      description: newCatDesc.trim(),
      image_url: newCatImg.trim(),
      sort_order: newCatOrder.trim() ? Number(newCatOrder) : categories.length + 1,
      is_featured: newCatFeatured,
      show_in_nav: newCatNav,
    }

    const { error } = editingCategory
      ? await supabase.from('categories').update(payload).eq('id', editingCategory.id)
      : await supabase.from('categories').insert(payload)

    if (error) {
      showToast(
        `${editingCategory ? 'تعذر تعديل القسم' : 'تعذر إضافة القسم'}: ${error.message}`,
        'error'
      )
      return
    }

    showToast(editingCategory ? 'تم تعديل القسم بنجاح!' : 'تمت إضافة القسم بنجاح!')
    resetCategoryForm()
    fetchAll()
    onCatalogChanged()
  }

  const handleDeleteCategory = async (cat: Category) => {
    if (!window.confirm(`هل تريد حذف القسم "${cat.name_ar}"؟ (يجب ألا يحتوي على منتجات)`)) return
    const { error } = await supabase.from('categories').delete().eq('id', cat.id)
    if (error) {
      showToast('لا يمكن حذف قسم يحتوي على منتجات حالياً', 'error')
      return
    }
    showToast('تم حذف القسم')
    fetchAll()
    onCatalogChanged()
  }

  const updateOrderStatus = async (orderId: string, status: OrderStatus) => {
    const { error } = await supabase.from('orders').update({ status }).eq('id', orderId)
    if (error) {
      showToast('تعذر تحديث حالة الطلب', 'error')
      return
    }
    showToast('تم تحديث حالة الطلب')
    fetchAll()
  }

  const deleteOrder = async (order: Order) => {
    if (!window.confirm(`هل أنت متأكد من حذف الطلب رقم #${order.order_number}؟`)) return
    const { error } = await supabase.from('orders').delete().eq('id', order.id)
    if (error) {
      showToast(`تعذر حذف الطلب: ${error.message}`, 'error')
      return
    }
    setOrders((prev) => prev.filter((o) => o.id !== order.id))
    showToast(`تم حذف الطلب #${order.order_number}`)
  }

  const deleteCancelledOrders = async () => {
    const cancelled = orders.filter((o) => o.status === 'cancelled')
    if (cancelled.length === 0) return
    if (!window.confirm(`هل تريد حذف جميع الطلبات الملغية (${cancelled.length} طلب) نهائياً؟`)) return
    const ids = cancelled.map((o) => o.id)
    const { error } = await supabase.from('orders').delete().in('id', ids)
    if (error) {
      showToast(`تعذر حذف الطلبات الملغية: ${error.message}`, 'error')
      return
    }
    setOrders((prev) => prev.filter((o) => o.status !== 'cancelled'))
    showToast(`تم حذف ${cancelled.length} طلب ملغي`)
  }

  const handleAddPromo = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newPromoCode.trim()) return
    const { error } = await supabase.from('promo_codes').insert({
      code: newPromoCode.trim().toUpperCase(),
      discount_percent: Number(newPromoPercent || 10),
      min_order_amount: Number(newPromoMin || 0),
      is_active: true,
    })
    if (error) {
      showToast(`تعذر إضافة الكود: ${error.message}`, 'error')
      return
    }
    setNewPromoCode('')
    showToast('تمت إضافة كود الخصم')
    fetchAll()
  }

  const togglePromo = async (promo: PromoCode) => {
    const { error } = await supabase
      .from('promo_codes')
      .update({ is_active: !promo.is_active })
      .eq('id', promo.id)
    if (error) {
      showToast('تعذر التحديث', 'error')
      return
    }
    fetchAll()
  }

  const deletePromo = async (promo: PromoCode) => {
    if (!window.confirm(`حذف كود الخصم ${promo.code}؟`)) return
    const { error } = await supabase.from('promo_codes').delete().eq('id', promo.id)
    if (error) {
      showToast('تعذر الحذف', 'error')
      return
    }
    fetchAll()
  }

  const tabs: { id: AdminTab; label: string; icon: typeof Package; badge?: number }[] = [
    { id: 'overview', label: 'نظرة عامة', icon: LayoutDashboard },
    { id: 'products', label: 'المنتجات', icon: Package, badge: stats.totalProducts },
    { id: 'orders', label: 'الطلبات', icon: ShoppingCart, badge: stats.pendingOrders || undefined },
    { id: 'categories', label: 'الأقسام', icon: FolderKanban, badge: stats.totalCategories },
    { id: 'promos', label: 'أكواد الخصم', icon: Tag },
  ]

  return (
    <div className="soft-ice-section min-h-[82vh] py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Admin header */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-[#0F172A] p-6 text-white shadow-lg">
          <div>
            <p className="text-xs font-bold text-sky-300">Butterflies Admin Panel</p>
            <h1 className="mt-0.5 text-2xl font-extrabold">لوحة إدارة المتجر</h1>
            <p className="mt-1 text-xs text-slate-300">
              أي إضافة أو تعديل أو حذف هنا ينعكس مباشرة على المتجر عبر Supabase
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to="/shop"
              className="rounded-full border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-white/20"
            >
              معاينة المتجر
            </Link>
            <button
              onClick={() => {
                setEditingProduct(null)
                setModalOpen(true)
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#1D8DF2] px-5 py-2.5 text-xs font-bold text-white shadow-md transition hover:bg-[#1565D8]"
            >
              <Plus className="h-4 w-4" />
              إضافة منتج جديد
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="no-scrollbar mb-6 flex gap-2 overflow-x-auto pb-1">
          {tabs.map(({ id, label, icon: Icon, badge }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`inline-flex shrink-0 items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold transition ${
                tab === id
                  ? 'bg-[#1D8DF2] text-white shadow-sm'
                  : 'border border-slate-200 bg-white text-slate-700 hover:border-sky-300'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{label}</span>
              {badge !== undefined && badge > 0 && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] ${
                    tab === id ? 'bg-white/25 text-white' : 'bg-sky-50 text-[#1565D8]'
                  }`}
                >
                  {badge}
                </span>
              )}
            </button>
          ))}
        </div>

        {dataLoading ? (
          <div className="rounded-3xl bg-white py-20 text-center text-sm text-slate-500 shadow-sm">
            جاري تحميل بيانات المتجر من Supabase...
          </div>
        ) : (
          <>
            {/* OVERVIEW */}
            {tab === 'overview' && (
              <div className="space-y-6">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {[
                    { label: 'إجمالي المنتجات', value: stats.totalProducts, sub: `${stats.activeProducts} ظاهر بالمتجر` },
                    { label: 'الأقسام', value: stats.totalCategories, sub: 'مربوطة بالواجهة الرئيسية' },
                    { label: 'إجمالي الطلبات', value: stats.totalOrders, sub: `${stats.pendingOrders} قيد المراجعة` },
                    { label: 'إجمالي المبيعات', value: formatEGP(stats.totalRevenue), sub: 'الطلبات غير الملغية' },
                  ].map((card) => (
                    <div key={card.label} className="rounded-3xl border border-white bg-white p-6 shadow-sm">
                      <p className="text-xs font-bold text-slate-500">{card.label}</p>
                      <p className="mt-2 text-2xl font-extrabold text-[#1565D8]">{card.value}</p>
                      <p className="mt-1 text-[11px] text-slate-400">{card.sub}</p>
                    </div>
                  ))}
                </div>

                <div className="rounded-3xl border border-white bg-white p-6 shadow-sm">
                  <h2 className="mb-4 text-base font-extrabold text-[#0F172A]">أحدث الطلبات</h2>
                  {orders.length === 0 ? (
                    <p className="text-sm text-slate-500">لا توجد طلبات حتى الآن.</p>
                  ) : (
                    <div className="space-y-2.5">
                      {orders.slice(0, 5).map((o) => (
                        <div
                          key={o.id}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-slate-50 px-4 py-3 text-sm"
                        >
                          <div>
                            <span className="font-bold text-[#0F172A]">#{o.order_number}</span>
                            <span className="mx-2 text-slate-300">|</span>
                            <span className="text-slate-600">{o.customer_name}</span>
                          </div>
                          <span className="font-extrabold text-[#1565D8]">{formatEGP(o.total)}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* PRODUCTS */}
            {tab === 'products' && (
              <div className="min-w-0 overflow-hidden rounded-3xl border border-white bg-white p-4 shadow-sm sm:p-6">
                <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <div className="relative flex-1">
                    <Search className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={productSearch}
                      onChange={(e) => setProductSearch(e.target.value)}
                      placeholder="ابحث باسم المنتج أو الوصف..."
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-10 pl-4 text-sm outline-none focus:border-[#1D8DF2] focus:bg-white"
                    />
                  </div>
                  <select
                    value={filterCat}
                    onChange={(e) => setFilterCat(e.target.value)}
                    className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-semibold outline-none focus:border-[#1D8DF2]"
                  >
                    <option value="all">كل الأقسام ({products.length})</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name_ar}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="max-w-full overflow-x-auto">
                  <table className="w-full min-w-[720px] text-right text-sm">
                    <thead>
                      <tr className="border-b border-slate-100 text-xs text-slate-500">
                        <th className="pb-3 font-bold">المنتج</th>
                        <th className="pb-3 font-bold">القسم</th>
                        <th className="pb-3 font-bold">السعر</th>
                        <th className="pb-3 font-bold">المخزون</th>
                        <th className="pb-3 font-bold">الحالة</th>
                        <th className="pb-3 text-left font-bold">إجراءات</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredProducts.map((p) => (
                        <tr key={p.id} className="hover:bg-sky-50/40">
                          <td className="py-3 pr-1">
                            <div className="flex items-center gap-3">
                              <img
                                src={p.image_url}
                                alt={p.name}
                                className="h-12 w-12 shrink-0 rounded-xl bg-slate-100 object-cover"
                              />
                              <div className="min-w-0">
                                <p className="max-w-[260px] truncate font-bold text-[#0F172A]">
                                  {p.name}
                                </p>
                                <p className="text-[11px] text-slate-400" dir="ltr">
                                  /{p.slug}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="py-3">
                            <span className="rounded-full bg-sky-50 px-2.5 py-1 text-xs font-semibold text-[#1565D8]">
                              {catName(p.category_id)}
                            </span>
                          </td>
                          <td className="py-3">
                            <p className="font-extrabold text-[#0F172A]">{formatEGP(p.price)}</p>
                            {p.compare_at_price && p.compare_at_price > p.price && (
                              <p className="text-[11px] text-slate-400 line-through">
                                {formatEGP(p.compare_at_price)}
                              </p>
                            )}
                          </td>
                          <td className="py-3">
                            <span
                              className={`text-xs font-bold ${
                                p.stock <= 5 ? 'text-rose-600' : 'text-slate-700'
                              }`}
                            >
                              {p.stock}
                            </span>
                          </td>
                          <td className="py-3">
                            <div className="flex items-center gap-1.5">
                              <button
                                onClick={() => toggleProductActive(p)}
                                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                                  p.is_active
                                    ? 'bg-emerald-50 text-emerald-700'
                                    : 'bg-slate-100 text-slate-500'
                                }`}
                                title="تغيير الظهور"
                              >
                                {p.is_active ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                                {p.is_active ? 'ظاهر' : 'مخفي'}
                              </button>
                              <button
                                onClick={() => toggleProductFeatured(p)}
                                className={`rounded-full p-1 ${
                                  p.is_featured ? 'text-amber-500' : 'text-slate-300 hover:text-amber-400'
                                }`}
                                title="تمييز المنتج"
                              >
                                <Star className={`h-4 w-4 ${p.is_featured ? 'fill-amber-400' : ''}`} />
                              </button>
                            </div>
                          </td>
                          <td className="py-3 text-left">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                onClick={() => {
                                  setEditingProduct(p)
                                  setModalOpen(true)
                                }}
                                className="inline-flex items-center gap-1 rounded-lg bg-sky-50 px-3 py-1.5 text-xs font-bold text-[#1565D8] hover:bg-sky-100"
                              >
                                <Edit3 className="h-3.5 w-3.5" />
                                تعديل
                              </button>
                              <button
                                onClick={() => deleteProduct(p)}
                                className="rounded-lg bg-rose-50 p-1.5 text-rose-600 hover:bg-rose-100"
                                title="حذف"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {filteredProducts.length === 0 && (
                    <p className="py-10 text-center text-sm text-slate-500">لا توجد منتجات مطابقة</p>
                  )}
                </div>
              </div>
            )}

            {/* ORDERS */}
            {tab === 'orders' && (
              <div className="space-y-4">
                {orders.length > 0 && (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white bg-white px-5 py-3 shadow-sm">
                    <p className="text-sm font-bold text-[#0F172A]">
                      إجمالي الطلبات: <span className="text-[#1565D8]">{orders.length}</span>
                    </p>
                    {orders.some((o) => o.status === 'cancelled') && (
                      <button
                        onClick={deleteCancelledOrders}
                        className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-4 py-2 text-xs font-bold text-rose-600 transition hover:bg-rose-100"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        حذف الطلبات الملغية ({orders.filter((o) => o.status === 'cancelled').length})
                      </button>
                    )}
                  </div>
                )}

                {orders.length === 0 ? (
                  <div className="rounded-3xl bg-white py-16 text-center text-sm text-slate-500 shadow-sm">
                    لا توجد طلبات مسجلة حتى الآن.
                  </div>
                ) : (
                  orders.map((o) => {
                    const st = ORDER_STATUS_META[o.status] ?? ORDER_STATUS_META.pending
                    const waPhone = o.customer_phone.replace(/\D/g, '')
                    const waLink = `https://wa.me/${waPhone.startsWith('20') ? waPhone : `20${waPhone.replace(/^0/, '')}`}?text=${encodeURIComponent(
                      `أهلاً ${o.customer_name}، بخصوص طلبك رقم ${o.order_number} من متجر Butterflies`
                    )}`
                    return (
                      <div key={o.id} className="rounded-3xl border border-white bg-white p-5 shadow-sm">
                        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="text-base font-extrabold text-[#0F172A]">
                                طلب #{o.order_number}
                              </h3>
                              <span
                                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${st.bg} ${st.color}`}
                              >
                                {st.label}
                              </span>
                            </div>
                            <p className="mt-1 text-xs text-slate-500">
                              {new Date(o.created_at).toLocaleString('ar-EG')} •{' '}
                              {PAYMENT_METHOD_LABEL[o.payment_method] ?? o.payment_method}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <select
                              value={o.status}
                              onChange={(e) => updateOrderStatus(o.id, e.target.value as OrderStatus)}
                              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold outline-none focus:border-[#1D8DF2]"
                            >
                              {Object.entries(ORDER_STATUS_META).map(([key, meta]) => (
                                <option key={key} value={key}>
                                  {meta.label}
                                </option>
                              ))}
                            </select>
                            <a
                              href={waLink}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700 hover:bg-emerald-100"
                            >
                              <MessageCircle className="h-3.5 w-3.5" />
                              واتساب
                            </a>
                            <button
                              onClick={() => deleteOrder(o)}
                              className="inline-flex items-center gap-1 rounded-xl bg-rose-50 px-3 py-2 text-xs font-bold text-rose-600 transition hover:bg-rose-100"
                              title="حذف الطلب"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              حذف
                            </button>
                          </div>
                        </div>

                        <div className="mt-4 grid gap-4 md:grid-cols-2">
                          <div className="space-y-1 text-xs text-slate-600">
                            <p>
                              <strong className="text-slate-800">العميل:</strong> {o.customer_name}
                            </p>
                            <p>
                              <strong className="text-slate-800">الهاتف:</strong>{' '}
                              <span dir="ltr">{o.customer_phone}</span>
                            </p>
                            <p>
                              <strong className="text-slate-800">العنوان:</strong> {o.governorate} —{' '}
                              {o.shipping_address}
                            </p>
                            {o.notes && (
                              <p>
                                <strong className="text-slate-800">ملاحظات:</strong> {o.notes}
                              </p>
                            )}
                          </div>

                          <div className="space-y-1.5 text-xs">
                            {o.order_items?.map((item) => (
                              <div key={item.id} className="flex justify-between gap-2 rounded-lg bg-slate-50 px-3 py-1.5">
                                <span>
                                  {item.product_name} × {item.quantity}
                                  {item.variant_label ? ` (${item.variant_label})` : ''}
                                  {item.custom_note ? ` — "${item.custom_note}"` : ''}
                                </span>
                                <span className="font-bold">{formatEGP(item.line_total)}</span>
                              </div>
                            ))}
                            <div className="flex justify-between pt-2 text-sm font-extrabold text-[#1565D8]">
                              <span>الإجمالي {o.promo_code ? `(كود ${o.promo_code})` : ''}</span>
                              <span>{formatEGP(o.total)}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    )
                  })
                )}
              </div>
            )}

            {/* CATEGORIES */}
            {tab === 'categories' && (
              <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
                <form
                  onSubmit={handleSaveCategory}
                  className="h-fit space-y-3 rounded-3xl border border-white bg-white p-5 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-extrabold text-[#0F172A]">
                      {editingCategory ? 'تعديل القسم' : 'إضافة قسم جديد'}
                    </h2>
                    {editingCategory && (
                      <button
                        type="button"
                        onClick={resetCategoryForm}
                        className="text-xs font-bold text-slate-500 hover:text-rose-600"
                      >
                        إلغاء
                      </button>
                    )}
                  </div>

                  {newCatImg && (
                    <img
                      src={newCatImg}
                      alt="معاينة صورة القسم"
                      className="h-28 w-full rounded-2xl bg-slate-100 object-cover"
                    />
                  )}

                  <input
                    type="text"
                    required
                    value={newCatAr}
                    onChange={(e) => setNewCatAr(e.target.value)}
                    placeholder="الاسم بالعربي (مثال: شموع)"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-[#1D8DF2]"
                  />
                  <input
                    type="text"
                    required
                    dir="ltr"
                    value={newCatEn}
                    onChange={(e) => setNewCatEn(e.target.value)}
                    placeholder="English Name (e.g. Candles)"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-[#1D8DF2]"
                  />
                  <div className="grid grid-cols-[1fr_92px] gap-2">
                    <input
                      type="text"
                      dir="ltr"
                      value={newCatSlug}
                      onChange={(e) => setNewCatSlug(e.target.value)}
                      placeholder="Slug (candles)"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-[#1D8DF2]"
                    />
                    <input
                      type="number"
                      value={newCatOrder}
                      onChange={(e) => setNewCatOrder(e.target.value)}
                      placeholder="الترتيب"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-[#1D8DF2]"
                    />
                  </div>
                  <textarea
                    rows={2}
                    value={newCatDesc}
                    onChange={(e) => setNewCatDesc(e.target.value)}
                    placeholder="وصف القسم (اختياري)"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-[#1D8DF2]"
                  />
                  <div className="space-y-2 rounded-2xl border border-sky-100 bg-sky-50/40 p-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-700">صورة القسم</span>
                      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#0F172A] px-3.5 py-1.5 text-[11px] font-bold text-white transition hover:bg-[#1D8DF2]">
                        <Upload className="h-3.5 w-3.5" />
                        <span>{catImgUploading ? 'جاري الرفع...' : 'رفع صورة من جهازك'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          disabled={catImgUploading}
                          onChange={handleUploadCategoryImage}
                        />
                      </label>
                    </div>
                    <input
                      type="text"
                      dir="ltr"
                      value={newCatImg}
                      onChange={(e) => setNewCatImg(e.target.value)}
                      placeholder="أو الصق رابط الصورة (https://... أو /images/...)"
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-[#1D8DF2]"
                    />
                  </div>
                  <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                    <input
                      type="checkbox"
                      checked={newCatFeatured}
                      onChange={(e) => setNewCatFeatured(e.target.checked)}
                      className="accent-[#1D8DF2]"
                    />
                    عرضه في الأقسام المميزة بالرئيسية
                  </label>
                  <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                    <input
                      type="checkbox"
                      checked={newCatNav}
                      onChange={(e) => setNewCatNav(e.target.checked)}
                      className="accent-[#1D8DF2]"
                    />
                    عرضه في القائمة العلوية
                  </label>
                  <button
                    type="submit"
                    className="w-full rounded-full bg-[#1D8DF2] py-2.5 text-sm font-bold text-white hover:bg-[#1565D8]"
                  >
                    {editingCategory ? 'حفظ تعديلات القسم' : 'إضافة القسم'}
                  </button>
                </form>

                <div className="min-w-0 space-y-3 rounded-3xl border border-white bg-white p-5 shadow-sm">
                  <h2 className="text-base font-extrabold text-[#0F172A]">الأقسام الحالية</h2>
                  {categories.map((cat) => {
                    const count = products.filter((p) => p.category_id === cat.id).length
                    const isEditing = editingCategory?.id === cat.id
                    return (
                      <div
                        key={cat.id}
                        className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-3 transition ${
                          isEditing
                            ? 'border-[#1D8DF2] bg-sky-50/60'
                            : 'border-slate-100 bg-white'
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          {cat.image_url && (
                            <img
                              src={cat.image_url}
                              alt={cat.name_ar}
                              className="h-12 w-12 shrink-0 rounded-xl object-cover"
                            />
                          )}
                          <div className="min-w-0">
                            <p className="truncate text-sm font-bold text-[#0F172A]">
                              {cat.name_ar}{' '}
                              <span className="font-display text-xs text-slate-400">
                                ({cat.name_en})
                              </span>
                            </p>
                            <p className="text-xs text-slate-500">
                              /{cat.slug} • {count} منتج • ترتيب: {cat.sort_order}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => startEditCategory(cat)}
                            className="inline-flex items-center gap-1 rounded-lg bg-sky-50 px-3 py-1.5 text-xs font-bold text-[#1565D8] hover:bg-sky-100"
                            title="تعديل القسم"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                            تعديل
                          </button>
                          <button
                            onClick={() => handleDeleteCategory(cat)}
                            className="rounded-lg bg-rose-50 p-2 text-rose-600 hover:bg-rose-100"
                            title="حذف القسم"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {/* PROMO CODES */}
            {tab === 'promos' && (
              <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
                <form
                  onSubmit={handleAddPromo}
                  className="h-fit space-y-3 rounded-3xl border border-white bg-white p-5 shadow-sm"
                >
                  <h2 className="text-base font-extrabold text-[#0F172A]">إضافة كود خصم</h2>
                  <input
                    type="text"
                    required
                    dir="ltr"
                    value={newPromoCode}
                    onChange={(e) => setNewPromoCode(e.target.value)}
                    placeholder="CODE (مثال: WELCOME15)"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm uppercase outline-none focus:border-[#1D8DF2]"
                  />
                  <input
                    type="number"
                    required
                    min="1"
                    max="90"
                    value={newPromoPercent}
                    onChange={(e) => setNewPromoPercent(e.target.value)}
                    placeholder="نسبة الخصم %"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-[#1D8DF2]"
                  />
                  <input
                    type="number"
                    min="0"
                    value={newPromoMin}
                    onChange={(e) => setNewPromoMin(e.target.value)}
                    placeholder="الحد الأدنى للطلب (ج.م)"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-[#1D8DF2]"
                  />
                  <button
                    type="submit"
                    className="w-full rounded-full bg-[#1D8DF2] py-2.5 text-sm font-bold text-white hover:bg-[#1565D8]"
                  >
                    إضافة الكود
                  </button>
                </form>

                <div className="space-y-3 rounded-3xl border border-white bg-white p-5 shadow-sm">
                  <h2 className="text-base font-extrabold text-[#0F172A]">أكواد الخصم</h2>
                  {promos.map((pr) => (
                    <div
                      key={pr.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-100 p-4"
                    >
                      <div>
                        <p className="text-base font-extrabold tracking-wider text-[#1565D8]">
                          {pr.code}
                        </p>
                        <p className="text-xs text-slate-500">
                          خصم {pr.discount_percent}% • حد أدنى: {formatEGP(pr.min_order_amount)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => togglePromo(pr)}
                          className={`rounded-full px-3 py-1 text-xs font-bold ${
                            pr.is_active
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {pr.is_active ? 'مفعّل' : 'موقوف'}
                        </button>
                        <button
                          onClick={() => deletePromo(pr)}
                          className="rounded-lg bg-rose-50 p-2 text-rose-600 hover:bg-rose-100"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>

      <ProductModal
        open={modalOpen}
        product={editingProduct}
        categories={categories}
        onClose={() => setModalOpen(false)}
        onSaved={() => {
          fetchAll()
          onCatalogChanged()
        }}
      />
    </div>
  )
}
