import { useEffect, useMemo, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { ChevronLeft, ChevronRight, Search, SlidersHorizontal, X } from 'lucide-react'
import { ProductCard } from '../components/ProductCard'
import type { Category, Product } from '../types'
import { formatEGP } from '../utils/format'

type SortKey = 'recommended' | 'newest' | 'price_asc' | 'price_desc' | 'name_asc'
const PAGE_SIZE = 12

export function CatalogPage({
  categories,
  products,
  loading,
}: {
  categories: Category[]
  products: Product[]
  loading: boolean
}) {
  const { categorySlug } = useParams<{ categorySlug?: string }>()
  const [searchParams, setSearchParams] = useSearchParams()

  const initialQuery = searchParams.get('q') ?? ''
  const [query, setQuery] = useState(initialQuery)
  const [sortBy, setSortBy] = useState<SortKey>('recommended')
  const [maxPrice, setMaxPrice] = useState<number>(2500)
  const [onlyDiscount, setOnlyDiscount] = useState(false)
  const [onlyCustom, setOnlyCustom] = useState(false)
  const [beadFilter, setBeadFilter] = useState<string[]>([])
  const [page, setPage] = useState(1)
  const [filtersOpen, setFiltersOpen] = useState(false)

  useEffect(() => {
    setQuery(searchParams.get('q') ?? '')
  }, [searchParams])

  const activeCategory = useMemo(
    () => categories.find((c) => c.slug === categorySlug) ?? null,
    [categories, categorySlug]
  )

  const highestProductPrice = useMemo(() => {
    const max = products.reduce((m, p) => Math.max(m, Number(p.price)), 0)
    return Math.max(500, Math.ceil(max / 100) * 100)
  }, [products])

  useEffect(() => {
    setMaxPrice(highestProductPrice)
  }, [highestProductPrice])

  useEffect(() => {
    setPage(1)
  }, [categorySlug, query, sortBy, maxPrice, onlyDiscount, onlyCustom, beadFilter])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    let list = products.filter((p) => {
      if (!p.is_active) return false
      if (activeCategory && p.category_id !== activeCategory.id) return false
      if (Number(p.price) > maxPrice) return false
      if (onlyDiscount && (!p.compare_at_price || p.compare_at_price <= p.price)) return false
      if (onlyCustom && !p.is_customizable) return false
      if (beadFilter.length > 0) {
        const text = `${p.name} ${p.description} ${JSON.stringify(p.variants)}`
        const match = beadFilter.some((term) => text.includes(term))
        if (!match) return false
      }
      if (q) {
        const cat = categories.find((c) => c.id === p.category_id)
        const haystack = `${p.name} ${p.description} ${cat?.name_ar ?? ''} ${cat?.name_en ?? ''}`.toLowerCase()
        if (!haystack.includes(q)) return false
      }
      return true
    })

    if (sortBy === 'newest') {
      list = [...list].sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      )
    } else if (sortBy === 'price_asc') {
      list = [...list].sort((a, b) => Number(a.price) - Number(b.price))
    } else if (sortBy === 'price_desc') {
      list = [...list].sort((a, b) => Number(b.price) - Number(a.price))
    } else if (sortBy === 'name_asc') {
      list = [...list].sort((a, b) => a.name.localeCompare(b.name, 'ar'))
    } else {
      list = [...list].sort((a, b) => {
        if (a.is_featured !== b.is_featured) return a.is_featured ? -1 : 1
        return a.sort_order - b.sort_order
      })
    }

    return list
  }, [products, categories, activeCategory, query, maxPrice, onlyDiscount, onlyCustom, beadFilter, sortBy])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const toggleBead = (val: string) => {
    setBeadFilter((prev) =>
      prev.includes(val) ? prev.filter((x) => x !== val) : [...prev, val]
    )
  }

  const resetFilters = () => {
    setQuery('')
    setSearchParams({})
    setMaxPrice(highestProductPrice)
    setOnlyDiscount(false)
    setOnlyCustom(false)
    setBeadFilter([])
    setSortBy('recommended')
  }

  const showBeadFilter = !activeCategory || activeCategory.slug === 'sebah'

  return (
    <div className="soft-ice-section min-h-[75vh] py-8 sm:py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav className="mb-4 flex items-center gap-2 text-xs font-semibold text-slate-500">
          <Link to="/" className="hover:text-[#1565D8]">
            الرئيسية
          </Link>
          <span>/</span>
          <Link to="/shop" className="hover:text-[#1565D8]">
            المتجر
          </Link>
          {activeCategory && (
            <>
              <span>/</span>
              <span className="text-[#0F172A]">{activeCategory.name_ar}</span>
            </>
          )}
        </nav>

        {/* Page header */}
        <div className="mb-6 flex flex-col gap-4 rounded-3xl border border-white bg-white/90 p-6 shadow-sm sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-display text-lg font-semibold text-[#1D8DF2]">
              {activeCategory ? activeCategory.name_en : 'All Products'}
            </p>
            <h1 className="text-2xl font-extrabold text-[#0F172A] sm:text-3xl">
              {activeCategory ? activeCategory.name_ar : 'كل منتجات Butterflies'}
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              {activeCategory?.description ||
                'اكتشفي جميع القطع الهاند ميد المتاحة حالياً مع إمكانية التخصيص والطلب أونلاين.'}
            </p>
          </div>
          <span className="inline-flex w-fit items-center rounded-full bg-sky-50 px-4 py-1.5 text-xs font-bold text-[#1565D8]">
            {filtered.length} منتج
          </span>
        </div>

        {/* Category Pills */}
        <div className="no-scrollbar mb-6 flex gap-2 overflow-x-auto pb-1">
          <Link
            to="/shop"
            className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold transition ${
              !activeCategory
                ? 'bg-[#1D8DF2] text-white shadow-sm'
                : 'border border-slate-200 bg-white text-slate-700 hover:border-sky-300 hover:text-[#1565D8]'
            }`}
          >
            الكل ({products.filter((p) => p.is_active).length})
          </Link>
          {categories.map((cat) => {
            const count = products.filter((p) => p.is_active && p.category_id === cat.id).length
            return (
              <Link
                key={cat.id}
                to={`/shop/${cat.slug}`}
                className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold transition ${
                  activeCategory?.id === cat.id
                    ? 'bg-[#1D8DF2] text-white shadow-sm'
                    : 'border border-slate-200 bg-white text-slate-700 hover:border-sky-300 hover:text-[#1565D8]'
                }`}
              >
                {cat.name_ar} ({count})
              </Link>
            )
          })}
        </div>

        <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
          {/* Sidebar Filters (desktop) */}
          <aside className={`${filtersOpen ? 'block' : 'hidden'} lg:block`}>
            <div className="sticky top-24 space-y-5 rounded-3xl border border-slate-100 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-sm font-extrabold text-[#0F172A]">
                  <SlidersHorizontal className="h-4 w-4 text-[#1D8DF2]" />
                  تصفية المنتجات
                </h2>
                <button
                  onClick={resetFilters}
                  className="text-xs font-semibold text-[#1565D8] hover:underline"
                >
                  إعادة ضبط
                </button>
              </div>

              {/* Search */}
              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700">بحث</label>
                <div className="relative">
                  <Search className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="ابحث بالاسم..."
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pr-9 pl-3 text-xs outline-none focus:border-[#1D8DF2] focus:bg-white"
                  />
                </div>
              </div>

              {/* Price slider */}
              <div>
                <div className="mb-1.5 flex items-center justify-between text-xs font-bold text-slate-700">
                  <span>السعر حتى</span>
                  <span className="text-[#1565D8]">{formatEGP(maxPrice)}</span>
                </div>
                <input
                  type="range"
                  min={50}
                  max={highestProductPrice}
                  step={10}
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  className="w-full accent-[#1D8DF2]"
                />
                <div className="mt-1 flex justify-between text-[11px] text-slate-400">
                  <span>50 ج.م</span>
                  <span>{formatEGP(highestProductPrice)}</span>
                </div>
              </div>

              {/* Quick toggles */}
              <div className="space-y-2.5 border-t border-slate-100 pt-4">
                <label className="flex cursor-pointer items-center gap-2.5 text-xs font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    checked={onlyDiscount}
                    onChange={(e) => setOnlyDiscount(e.target.checked)}
                    className="h-4 w-4 rounded accent-[#1D8DF2]"
                  />
                  <span>المنتجات المخفضة فقط</span>
                </label>
                <label className="flex cursor-pointer items-center gap-2.5 text-xs font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    checked={onlyCustom}
                    onChange={(e) => setOnlyCustom(e.target.checked)}
                    className="h-4 w-4 rounded accent-[#1D8DF2]"
                  />
                  <span>متاح تخصيص بالاسم / حسب الطلب</span>
                </label>
              </div>

              {/* Bead count filter (Sebah) */}
              {showBeadFilter && (
                <div className="space-y-2 border-t border-slate-100 pt-4">
                  <p className="text-xs font-bold text-slate-700">عدد حبات السبحة</p>
                  {['33', '99'].map((val) => (
                    <label
                      key={val}
                      className="flex cursor-pointer items-center gap-2.5 text-xs font-semibold text-slate-700"
                    >
                      <input
                        type="checkbox"
                        checked={beadFilter.includes(val)}
                        onChange={() => toggleBead(val)}
                        className="h-4 w-4 rounded accent-[#1D8DF2]"
                      />
                      <span>{val} حبة</span>
                    </label>
                  ))}
                </div>
              )}
            </div>
          </aside>

          {/* Main Grid */}
          <div className="min-w-0">
            {/* Toolbar */}
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <button
                onClick={() => setFiltersOpen((o) => !o)}
                className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 lg:hidden"
              >
                <SlidersHorizontal className="h-3.5 w-3.5 text-[#1D8DF2]" />
                {filtersOpen ? 'إخفاء الفلاتر' : 'تصفية'}
              </button>

              {query && (
                <button
                  onClick={() => {
                    setQuery('')
                    setSearchParams({})
                  }}
                  className="inline-flex items-center gap-1 rounded-full bg-sky-100 px-3 py-1.5 text-xs font-bold text-[#1565D8]"
                >
                  <span>نتائج: "{query}"</span>
                  <X className="h-3.5 w-3.5" />
                </button>
              )}

              <div className="mr-auto flex items-center gap-2">
                <label className="text-xs font-semibold text-slate-500">ترتيب:</label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortKey)}
                  className="rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-[#0F172A] outline-none focus:border-[#1D8DF2]"
                >
                  <option value="recommended">المميزة</option>
                  <option value="newest">الأحدث</option>
                  <option value="price_asc">السعر: من الأقل للأعلى</option>
                  <option value="price_desc">السعر: من الأعلى للأقل</option>
                  <option value="name_asc">الاسم: أ - ي</option>
                </select>
              </div>
            </div>

            {loading ? (
              <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="animate-pulse rounded-2xl bg-white p-3">
                    <div className="aspect-square rounded-xl bg-slate-100" />
                    <div className="mt-3 h-4 w-3/4 rounded bg-slate-100" />
                    <div className="mt-2 h-4 w-1/2 rounded bg-slate-100" />
                    <div className="mt-3 h-8 rounded-xl bg-slate-100" />
                  </div>
                ))}
              </div>
            ) : paginated.length === 0 ? (
              <div className="rounded-3xl border border-slate-100 bg-white px-6 py-16 text-center">
                <p className="text-lg font-bold text-[#0F172A]">لم نجد منتجات مطابقة لبحثك</p>
                <p className="mt-1 text-sm text-slate-500">
                  جربي تغيير كلمات البحث أو إعادة ضبط الفلاتر.
                </p>
                <button
                  onClick={resetFilters}
                  className="mt-5 rounded-full bg-[#1D8DF2] px-6 py-2.5 text-sm font-bold text-white"
                >
                  عرض كل المنتجات
                </button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3">
                  {paginated.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="mt-10 flex flex-wrap items-center justify-center gap-2">
                    <button
                      onClick={() => {
                        setPage((p) => Math.max(1, p - 1))
                        window.scrollTo({ top: 0, behavior: 'smooth' })
                      }}
                      disabled={page === 1}
                      className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 disabled:opacity-40"
                      aria-label="السابق"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>

                    {Array.from({ length: totalPages }).map((_, i) => {
                      const n = i + 1
                      return (
                        <button
                          key={n}
                          onClick={() => {
                            setPage(n)
                            window.scrollTo({ top: 0, behavior: 'smooth' })
                          }}
                          className={`h-10 min-w-10 rounded-full px-3 text-xs font-bold transition ${
                            page === n
                              ? 'bg-[#1D8DF2] text-white shadow-sm'
                              : 'border border-slate-200 bg-white text-slate-700 hover:border-sky-300'
                          }`}
                        >
                          {n}
                        </button>
                      )
                    })}

                    <button
                      onClick={() => {
                        setPage((p) => Math.min(totalPages, p + 1))
                        window.scrollTo({ top: 0, behavior: 'smooth' })
                      }}
                      disabled={page === totalPages}
                      className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 disabled:opacity-40"
                      aria-label="التالي"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
