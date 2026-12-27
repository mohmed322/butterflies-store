import { useEffect, useState } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  Film,
  ImagePlus,
  Plus,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react'
import { useToast } from '../../context/ToastContext'
import { PRODUCT_IMAGES_BUCKET, supabase } from '../../lib/supabase'
import type { Category, Product, VariantOption } from '../../types'
import { slugify } from '../../utils/format'
import { getYouTubeThumbnailUrl, isVideoUrl } from '../../utils/media'

interface ProductModalProps {
  open: boolean
  product: Product | null
  categories: Category[]
  onClose: () => void
  onSaved: () => void
}

export function ProductModal({
  open,
  product,
  categories,
  onClose,
  onSaved,
}: ProductModalProps) {
  const { showToast } = useToast()

  const [name, setName] = useState('')
  const [slug, setSlug] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [price, setPrice] = useState('')
  const [compareAtPrice, setCompareAtPrice] = useState('')
  const [stock, setStock] = useState('50')
  const [sortOrder, setSortOrder] = useState('0')
  const [description, setDescription] = useState('')
  const [imageUrl, setImageUrl] = useState('')
  const [gallery, setGallery] = useState<string[]>([])
  const [newMediaUrl, setNewMediaUrl] = useState('')
  const [isActive, setIsActive] = useState(true)
  const [isFeatured, setIsFeatured] = useState(false)
  const [isCustomizable, setIsCustomizable] = useState(false)
  const [variantLabel, setVariantLabel] = useState('')
  const [variantOptions, setVariantOptions] = useState<VariantOption[]>([])

  const [uploading, setUploading] = useState(false)
  const [galleryUploading, setGalleryUploading] = useState(false)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!open) return
    if (product) {
      setName(product.name)
      setSlug(product.slug)
      setCategoryId(product.category_id)
      setPrice(String(product.price))
      setCompareAtPrice(product.compare_at_price ? String(product.compare_at_price) : '')
      setStock(String(product.stock))
      setSortOrder(String(product.sort_order))
      setDescription(product.description || '')
      setImageUrl(product.image_url || '')
      setGallery(Array.isArray(product.gallery) ? product.gallery.filter(Boolean) : [])
      setNewMediaUrl('')
      setIsActive(product.is_active)
      setIsFeatured(product.is_featured)
      setIsCustomizable(product.is_customizable)
      const firstGroup = product.variants?.[0]
      setVariantLabel(firstGroup?.label ?? '')
      setVariantOptions(firstGroup?.options ? [...firstGroup.options] : [])
    } else {
      setName('')
      setSlug('')
      setCategoryId(categories[0]?.id ?? '')
      setPrice('')
      setCompareAtPrice('')
      setStock('50')
      setSortOrder('0')
      setDescription('')
      setImageUrl('')
      setGallery([])
      setNewMediaUrl('')
      setIsActive(true)
      setIsFeatured(false)
      setIsCustomizable(false)
      setVariantLabel('')
      setVariantOptions([])
    }
  }, [open, product, categories])

  if (!open) return null

  const handleUploadImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 5 * 1024 * 1024) {
      showToast('حجم الصورة يجب أن يكون أقل من 5 ميجابايت', 'error')
      return
    }
    setUploading(true)
    const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg'
    const filePath = `products/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`

    const { error } = await supabase.storage
      .from(PRODUCT_IMAGES_BUCKET)
      .upload(filePath, file, { upsert: true })

    if (error) {
      setUploading(false)
      showToast(`فشل رفع الصورة: ${error.message}`, 'error')
      return
    }

    const { data } = supabase.storage.from(PRODUCT_IMAGES_BUCKET).getPublicUrl(filePath)
    setImageUrl(data.publicUrl)
    setUploading(false)
    showToast('تم رفع الصورة بنجاح إلى Supabase Storage!')
  }

  const handleUploadGalleryFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? [])
    e.target.value = ''
    if (files.length === 0) return

    setGalleryUploading(true)
    const uploadedUrls: string[] = []
    let failedCount = 0

    for (const file of files) {
      const isVid = file.type.startsWith('video/')
      const maxSize = isVid ? 25 * 1024 * 1024 : 5 * 1024 * 1024
      if (file.size > maxSize) {
        showToast(
          isVid
            ? `الفيديو "${file.name}" أكبر من 25MB، يمكنك إضافة رابط YouTube بدلاً من ذلك`
            : `الصورة "${file.name}" أكبر من 5MB`,
          'error'
        )
        failedCount++
        continue
      }

      const ext = file.name.split('.').pop()?.toLowerCase() || (isVid ? 'mp4' : 'jpg')
      const filePath = `products/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`

      const { error } = await supabase.storage
        .from(PRODUCT_IMAGES_BUCKET)
        .upload(filePath, file, { upsert: true })

      if (error) {
        failedCount++
        if (isVid && error.message.toLowerCase().includes('mime')) {
          showToast('رفع ملفات الفيديو غير مفعّل بعد في Storage — أضف رابط YouTube أو MP4 مباشرة', 'error')
        } else {
          showToast(`فشل رفع "${file.name}": ${error.message}`, 'error')
        }
        continue
      }

      const { data } = supabase.storage.from(PRODUCT_IMAGES_BUCKET).getPublicUrl(filePath)
      uploadedUrls.push(data.publicUrl)
    }

    if (uploadedUrls.length > 0) {
      setGallery((prev) => [...prev, ...uploadedUrls])
      showToast(`تم رفع ${uploadedUrls.length} ملف بنجاح إلى المعرض!`)
    } else if (failedCount === 0) {
      showToast('لم يتم رفع أي ملف', 'info')
    }
    setGalleryUploading(false)
  }

  const handleAddMediaUrl = () => {
    const trimmed = newMediaUrl.trim()
    if (!trimmed) return
    if (!/^https?:\/\//i.test(trimmed)) {
      showToast('يرجى إدخال رابط يبدأ بـ https:// أو http://', 'error')
      return
    }
    if (gallery.includes(trimmed) || trimmed === imageUrl.trim()) {
      showToast('هذا الرابط مضاف بالفعل', 'info')
      return
    }
    setGallery((prev) => [...prev, trimmed])
    setNewMediaUrl('')
    showToast(isVideoUrl(trimmed) ? 'تمت إضافة الفيديو للمعرض' : 'تمت إضافة الصورة للمعرض')
  }

  const removeGalleryItem = (index: number) => {
    setGallery((prev) => prev.filter((_, i) => i !== index))
  }

  const moveGalleryItem = (index: number, dir: -1 | 1) => {
    setGallery((prev) => {
      const target = index + dir
      if (target < 0 || target >= prev.length) return prev
      const copy = [...prev]
      ;[copy[index], copy[target]] = [copy[target], copy[index]]
      return copy
    })
  }

  const makeMainImage = (index: number) => {
    const selected = gallery[index]
    if (!selected || isVideoUrl(selected)) return
    const prevMain = imageUrl.trim()
    setImageUrl(selected)
    setGallery((prev) => {
      const next = prev.filter((_, i) => i !== index)
      if (prevMain && !next.includes(prevMain)) {
        next.unshift(prevMain)
      }
      return next
    })
    showToast('تم تعيين الصورة كصورة رئيسية للمنتج')
  }

  const addVariantOption = () => {
    setVariantOptions((prev) => [...prev, { name: '', price: undefined }])
  }

  const updateVariantOption = (index: number, field: 'name' | 'price', value: string) => {
    setVariantOptions((prev) =>
      prev.map((opt, i) => {
        if (i !== index) return opt
        if (field === 'name') return { ...opt, name: value }
        return { ...opt, price: value === '' ? undefined : Number(value) }
      })
    )
  }

  const removeVariantOption = (index: number) => {
    setVariantOptions((prev) => prev.filter((_, i) => i !== index))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !categoryId || !price) {
      showToast('يرجى ملء الاسم والقسم والسعر', 'error')
      return
    }

    const finalSlug = slug.trim() || `${slugify(name)}-${Date.now().toString(36).slice(-4)}`
    const cleanedOptions = variantOptions.filter((o) => o.name.trim() !== '')
    const variantsPayload =
      variantLabel.trim() && cleanedOptions.length > 0
        ? [{ label: variantLabel.trim(), options: cleanedOptions }]
        : []

    const payload = {
      name: name.trim(),
      slug: finalSlug,
      category_id: categoryId,
      price: Number(price),
      compare_at_price: compareAtPrice.trim() ? Number(compareAtPrice) : null,
      stock: Math.max(0, Number(stock || 0)),
      sort_order: Number(sortOrder || 0),
      description: description.trim(),
      image_url: imageUrl.trim(),
      gallery: gallery.map((u) => u.trim()).filter((u) => u && u !== imageUrl.trim()),
      is_active: isActive,
      is_featured: isFeatured,
      is_customizable: isCustomizable,
      variants: variantsPayload,
    }

    setSaving(true)
    const { error } = product
      ? await supabase.from('products').update(payload).eq('id', product.id)
      : await supabase.from('products').insert(payload)
    setSaving(false)

    if (error) {
      const msg = error.message.includes('duplicate key')
        ? 'هذا الرابط (Slug) مستخدم بالفعل لمنتج آخر، غيّره وحاول مجدداً'
        : `حدث خطأ أثناء الحفظ: ${error.message}`
      showToast(msg, 'error')
      return
    }

    showToast(product ? 'تم تعديل المنتج بنجاح!' : 'تمت إضافة المنتج الجديد بنجاح!')
    onSaved()
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/55 backdrop-blur-xs" onClick={onClose} />

      <div className="relative flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl">
        {/* Header */}
        <div className="brand-header-gradient flex items-center justify-between px-6 py-4">
          <h2 className="text-lg font-extrabold text-[#0F172A]">
            {product ? 'تعديل المنتج' : 'إضافة منتج جديد'}
          </h2>
          <button
            onClick={onClose}
            className="rounded-full bg-white/80 p-1.5 text-slate-700 hover:bg-white"
            aria-label="إغلاق"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex-1 space-y-5 overflow-y-auto p-6">
          {/* Image upload + URL */}
          <div className="flex flex-col gap-4 rounded-2xl border border-slate-100 bg-slate-50/70 p-4 sm:flex-row sm:items-center">
            <div className="flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-white">
              {imageUrl ? (
                <img src={imageUrl} alt="معاينة" className="h-full w-full object-cover" />
              ) : (
                <ImagePlus className="h-8 w-8 text-slate-300" />
              )}
            </div>
            <div className="flex-1 space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#1D8DF2] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#1565D8]">
                  <Upload className="h-3.5 w-3.5" />
                  <span>{uploading ? 'جاري الرفع...' : 'رفع صورة من جهازك'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    disabled={uploading}
                    onChange={handleUploadImage}
                  />
                </label>
                <span className="text-[11px] text-slate-500">حتى 5MB • JPG/PNG/WebP</span>
              </div>
              <input
                type="url"
                dir="ltr"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="أو الصق رابط الصورة الرئيسية هنا (https://...)"
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-[#1D8DF2]"
              />
            </div>
          </div>

          {/* Multi-Image Gallery & Video Manager */}
          <div className="space-y-3 rounded-2xl border border-sky-100 bg-sky-50/40 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-extrabold text-[#0F172A]">
                  معرض الصور الإضافية والفيديو ({gallery.length})
                </p>
                <p className="text-[11px] text-slate-500">
                  العميل يقدر يلف بين كل الصور والفيديو جوه صفحة المنتج
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#0F172A] px-3.5 py-1.5 text-[11px] font-bold text-white transition hover:bg-[#1D8DF2]">
                  <Upload className="h-3.5 w-3.5" />
                  <span>{galleryUploading ? 'جاري الرفع...' : 'رفع صور / فيديو'}</span>
                  <input
                    type="file"
                    accept="image/*,video/mp4,video/webm,video/quicktime"
                    multiple
                    className="hidden"
                    disabled={galleryUploading}
                    onChange={handleUploadGalleryFiles}
                  />
                </label>
              </div>
            </div>

            {/* Add URL (Image / Direct MP4 / YouTube) */}
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                type="url"
                dir="ltr"
                value={newMediaUrl}
                onChange={(e) => setNewMediaUrl(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    handleAddMediaUrl()
                  }
                }}
                placeholder="أضف رابط صورة أو فيديو MP4 أو YouTube (https://...)"
                className="flex-1 rounded-xl border border-sky-200 bg-white px-3 py-2 text-xs outline-none focus:border-[#1D8DF2]"
              />
              <button
                type="button"
                onClick={handleAddMediaUrl}
                className="inline-flex items-center justify-center gap-1 rounded-xl bg-[#1D8DF2] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#1565D8]"
              >
                <Plus className="h-3.5 w-3.5" />
                إضافة
              </button>
            </div>

            {gallery.length > 0 && (
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {gallery.map((url, idx) => {
                  const isVid = isVideoUrl(url)
                  const ytThumb = getYouTubeThumbnailUrl(url)
                  return (
                    <div
                      key={`${url}-${idx}`}
                      className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
                    >
                      <div className="relative aspect-square bg-slate-100">
                        {isVid ? (
                          ytThumb ? (
                            <img src={ytThumb} alt="فيديو" className="h-full w-full object-cover" />
                          ) : (
                            <video
                              src={url}
                              muted
                              preload="metadata"
                              className="h-full w-full object-cover"
                            />
                          )
                        ) : (
                          <img src={url} alt="" className="h-full w-full object-cover" />
                        )}
                        {isVid && (
                          <span className="absolute top-2 right-2 inline-flex items-center gap-1 rounded-full bg-slate-900/80 px-2 py-0.5 text-[10px] font-bold text-white">
                            <Film className="h-3 w-3" />
                            فيديو
                          </span>
                        )}
                      </div>
                      <div className="flex items-center justify-between gap-1 p-1.5">
                        <div className="flex items-center gap-0.5">
                          <button
                            type="button"
                            onClick={() => moveGalleryItem(idx, -1)}
                            disabled={idx === 0}
                            className="rounded-lg p-1 text-slate-600 hover:bg-slate-100 disabled:opacity-30"
                            title="تقديم"
                          >
                            <ChevronRight className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveGalleryItem(idx, 1)}
                            disabled={idx === gallery.length - 1}
                            className="rounded-lg p-1 text-slate-600 hover:bg-slate-100 disabled:opacity-30"
                            title="تأخير"
                          >
                            <ChevronLeft className="h-3.5 w-3.5" />
                          </button>
                          {!isVid && (
                            <button
                              type="button"
                              onClick={() => makeMainImage(idx)}
                              className="rounded-lg p-1 text-amber-500 hover:bg-amber-50"
                              title="تعيين كصورة رئيسية"
                            >
                              <Star className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => removeGalleryItem(idx)}
                          className="rounded-lg p-1 text-rose-500 hover:bg-rose-50"
                          title="حذف من المعرض"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-bold text-slate-700">
                اسم المنتج <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="مثال: حلق ورد أزرق هاند ميد"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-[#1D8DF2] focus:bg-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                القسم <span className="text-rose-500">*</span>
              </label>
              <select
                required
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-[#1D8DF2] focus:bg-white"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name_ar} ({c.name_en})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                الرابط المختصر Slug (اختياري)
              </label>
              <input
                type="text"
                dir="ltr"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="blue-flower-earrings"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-[#1D8DF2] focus:bg-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                السعر الحالي (ج.م) <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                required
                min="0"
                step="0.01"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="180"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-[#1D8DF2] focus:bg-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                السعر قبل الخصم (اختياري)
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={compareAtPrice}
                onChange={(e) => setCompareAtPrice(e.target.value)}
                placeholder="250"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-[#1D8DF2] focus:bg-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">الكمية المتاحة</label>
              <input
                type="number"
                min="0"
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-[#1D8DF2] focus:bg-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">ترتيب العرض</label>
              <input
                type="number"
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-[#1D8DF2] focus:bg-white"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-bold text-slate-700">وصف المنتج</label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="تفاصيل الخامة، المقاس، الألوان المتاحة..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-[#1D8DF2] focus:bg-white"
              />
            </div>
          </div>

          {/* Toggles */}
          <div className="flex flex-wrap gap-4 rounded-2xl bg-sky-50/60 p-4">
            <label className="flex cursor-pointer items-center gap-2 text-xs font-bold text-slate-700">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="h-4 w-4 accent-[#1D8DF2]"
              />
              ظاهر في المتجر (مفعّل)
            </label>
            <label className="flex cursor-pointer items-center gap-2 text-xs font-bold text-slate-700">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                className="h-4 w-4 accent-[#1D8DF2]"
              />
              منتج مميز
            </label>
            <label className="flex cursor-pointer items-center gap-2 text-xs font-bold text-slate-700">
              <input
                type="checkbox"
                checked={isCustomizable}
                onChange={(e) => setIsCustomizable(e.target.checked)}
                className="h-4 w-4 accent-[#1D8DF2]"
              />
              يقبل التخصيص بالاسم / ملاحظة
            </label>
          </div>

          {/* Variants Editor */}
          <div className="space-y-3 rounded-2xl border border-slate-200 p-4">
            <div className="flex items-center justify-between">
              <p className="text-xs font-extrabold text-[#0F172A]">
                خيارات المنتج / المقاسات (اختياري)
              </p>
              <button
                type="button"
                onClick={addVariantOption}
                className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-3 py-1 text-xs font-bold text-[#1565D8] hover:bg-sky-100"
              >
                <Plus className="h-3.5 w-3.5" />
                إضافة خيار
              </button>
            </div>

            {variantOptions.length > 0 && (
              <>
                <input
                  type="text"
                  value={variantLabel}
                  onChange={(e) => setVariantLabel(e.target.value)}
                  placeholder="اسم الاختيار (مثال: العدد، المقاس، اللون)"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-[#1D8DF2]"
                />
                <div className="space-y-2">
                  {variantOptions.map((opt, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        type="text"
                        value={opt.name}
                        onChange={(e) => updateVariantOption(idx, 'name', e.target.value)}
                        placeholder="مثال: 33 حبة"
                        className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-[#1D8DF2]"
                      />
                      <input
                        type="number"
                        min="0"
                        value={opt.price ?? ''}
                        onChange={(e) => updateVariantOption(idx, 'price', e.target.value)}
                        placeholder="السعر (ج.م)"
                        className="w-28 rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-[#1D8DF2]"
                      />
                      <button
                        type="button"
                        onClick={() => removeVariantOption(idx)}
                        className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-slate-200 px-6 py-2.5 text-sm font-bold text-slate-600 hover:bg-slate-50"
            >
              إلغاء
            </button>
            <button
              type="submit"
              disabled={saving || uploading}
              className="rounded-full bg-[#1D8DF2] px-8 py-2.5 text-sm font-bold text-white shadow-md shadow-sky-200 transition hover:bg-[#1565D8] disabled:opacity-60"
            >
              {saving ? 'جاري الحفظ...' : product ? 'حفظ التعديلات' : 'إضافة المنتج'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
