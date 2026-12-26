import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react'
import type { Category, Product } from '../types'
import { ProductCard } from './ProductCard'

export function ProductCarousel({
  category,
  products,
}: {
  category: Category
  products: Product[]
}) {
  const trackRef = useRef<HTMLDivElement>(null)

  if (products.length === 0) return null

  const scroll = (direction: 'prev' | 'next') => {
    const el = trackRef.current
    if (!el) return
    const amount = Math.round(el.clientWidth * 0.78)
    // In RTL, negative scrollLeft moves toward end
    el.scrollBy({
      left: direction === 'next' ? -amount : amount,
      behavior: 'smooth',
    })
  }

  return (
    <section className="overflow-x-clip py-10 sm:py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-3xl font-bold tracking-tight text-[#1D8DF2] sm:text-4xl">
              {category.name_en}
            </h2>
            <p className="mt-0.5 text-sm font-semibold text-slate-600">{category.name_ar}</p>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden items-center gap-1.5 sm:flex">
              <button
                onClick={() => scroll('prev')}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-sky-200 bg-white text-[#1565D8] transition hover:bg-sky-50"
                aria-label="السابق"
              >
                <ChevronRight className="h-4.5 w-4.5" />
              </button>
              <button
                onClick={() => scroll('next')}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-sky-200 bg-white text-[#1565D8] transition hover:bg-sky-50"
                aria-label="التالي"
              >
                <ChevronLeft className="h-4.5 w-4.5" />
              </button>
            </div>
            <Link
              to={`/shop/${category.slug}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#1D8DF2]/40 bg-white px-4 py-2 text-xs font-bold text-[#1565D8] transition hover:bg-[#1D8DF2] hover:text-white"
            >
              <span>عرض الكل</span>
              <ArrowLeft className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        <div
          ref={trackRef}
          className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2"
        >
          {products.slice(0, 14).map((product) => (
            <div
              key={product.id}
              className="w-[46%] shrink-0 snap-start sm:w-[31%] md:w-[24%] lg:w-[19%]"
            >
              <ProductCard product={product} compact />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
