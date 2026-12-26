import { Link } from 'react-router-dom'
import { Plus, Sparkles } from 'lucide-react'
import { useCart } from '../context/CartContext'
import { useToast } from '../context/ToastContext'
import type { Product } from '../types'
import { formatEGP, getDiscountPercent } from '../utils/format'

export function ProductCard({
  product,
  compact = false,
}: {
  product: Product
  compact?: boolean
}) {
  const { addItem } = useCart()
  const { showToast } = useToast()

  const discount = getDiscountPercent(Number(product.price), product.compare_at_price)
  const hasVariants = Array.isArray(product.variants) && product.variants.length > 0
  const outOfStock = product.stock <= 0

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (outOfStock) return
    const defaultVariant = hasVariants ? product.variants[0]?.options?.[0] : undefined
    addItem({
      product,
      quantity: 1,
      variantLabel: defaultVariant?.name ?? '',
      unitPriceOverride: defaultVariant?.price ?? Number(product.price),
      openDrawer: true,
    })
    showToast(`تمت إضافة "${product.name.slice(0, 28)}" للسلة`)
  }

  return (
    <Link
      to={`/product/${product.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-100 bg-white transition-all duration-300 hover:-translate-y-1 hover:border-sky-200 hover:shadow-[0_14px_34px_-12px_rgba(29,141,242,0.22)]"
    >
      {/* Image */}
      <div className="relative aspect-square w-full overflow-hidden bg-slate-50">
        {product.image_url ? (
          <img
            src={product.image_url}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-sky-50 text-sky-300">
            <Sparkles className="h-10 w-10" />
          </div>
        )}

        {/* Badges */}
        <div className="absolute top-2.5 right-2.5 flex flex-col gap-1.5">
          {discount > 0 && (
            <span className="rounded-full bg-[#1D8DF2] px-2.5 py-0.5 text-[11px] font-bold text-white shadow-sm">
              -{discount}%
            </span>
          )}
          {product.is_customizable && (
            <span className="rounded-full bg-white/95 px-2.5 py-0.5 text-[10px] font-bold text-[#1565D8] shadow-xs backdrop-blur-xs">
              حسب الطلب
            </span>
          )}
        </div>

        {outOfStock && (
          <div className="absolute inset-0 flex items-center justify-center bg-slate-900/45">
            <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-slate-900">
              نفدت الكمية
            </span>
          </div>
        )}
      </div>

      {/* Info */}
      <div className={`flex flex-1 flex-col ${compact ? 'p-3' : 'p-4'}`}>
        <h3
          className={`line-clamp-2 font-semibold leading-snug text-[#0F172A] transition group-hover:text-[#1565D8] ${
            compact ? 'text-xs sm:text-sm' : 'text-sm'
          }`}
        >
          {product.name}
        </h3>

        <div className="mt-auto pt-3">
          <div className="mb-2.5 flex flex-wrap items-baseline gap-2">
            <span className="text-sm font-extrabold text-[#1565D8] sm:text-base">
              {formatEGP(product.price)}
            </span>
            {product.compare_at_price && product.compare_at_price > product.price && (
              <span className="text-xs font-medium text-slate-400 line-through">
                {formatEGP(product.compare_at_price)}
              </span>
            )}
          </div>

          <button
            onClick={handleQuickAdd}
            disabled={outOfStock}
            className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#0F172A] px-3 py-2 text-xs font-bold text-white transition hover:bg-[#1D8DF2] disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>{outOfStock ? 'غير متوفر' : 'أضف للسلة'}</span>
          </button>
        </div>
      </div>
    </Link>
  )
}
