import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { supabase } from '../lib/supabase'
import type { CartItem, Product, PromoValidation } from '../types'
import { FREE_SHIPPING_THRESHOLD, getShippingFee } from '../utils/format'

interface CartContextValue {
  items: CartItem[]
  itemCount: number
  subtotal: number
  discountAmount: number
  appliedPromo: { code: string; percent: number } | null
  governorate: string
  setGovernorate: (gov: string) => void
  shippingFee: number
  total: number
  isOpen: boolean
  openCart: () => void
  closeCart: () => void
  addItem: (params: {
    product: Product
    quantity?: number
    variantLabel?: string
    unitPriceOverride?: number
    customNote?: string
    openDrawer?: boolean
  }) => void
  updateQuantity: (key: string, quantity: number) => void
  removeItem: (key: string) => void
  clearCart: () => void
  applyPromoCode: (code: string) => Promise<PromoValidation>
  removePromoCode: () => void
}

const STORAGE_KEY = 'butterflies_cart_v1'
const PROMO_STORAGE_KEY = 'butterflies_promo_v1'
const GOV_STORAGE_KEY = 'butterflies_gov_v1'

const CartContext = createContext<CartContextValue | null>(null)

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      return saved ? (JSON.parse(saved) as CartItem[]) : []
    } catch {
      return []
    }
  })

  const [appliedPromo, setAppliedPromo] = useState<{ code: string; percent: number } | null>(() => {
    try {
      const saved = localStorage.getItem(PROMO_STORAGE_KEY)
      return saved ? (JSON.parse(saved) as { code: string; percent: number }) : null
    } catch {
      return null
    }
  })

  const [governorate, setGovernorate] = useState<string>(() => {
    try {
      return localStorage.getItem(GOV_STORAGE_KEY) || 'الجيزة'
    } catch {
      return 'الجيزة'
    }
  })

  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    try {
      localStorage.setItem(GOV_STORAGE_KEY, governorate)
    } catch {
      // ignore
    }
  }, [governorate])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
    } catch {
      // ignore storage errors
    }
  }, [items])

  useEffect(() => {
    try {
      if (appliedPromo) {
        localStorage.setItem(PROMO_STORAGE_KEY, JSON.stringify(appliedPromo))
      } else {
        localStorage.removeItem(PROMO_STORAGE_KEY)
      }
    } catch {
      // ignore
    }
  }, [appliedPromo])

  const itemCount = useMemo(() => items.reduce((sum, i) => sum + i.quantity, 0), [items])
  const subtotal = useMemo(
    () => items.reduce((sum, i) => sum + i.unit_price * i.quantity, 0),
    [items]
  )

  const discountAmount = useMemo(() => {
    if (!appliedPromo || subtotal <= 0) return 0
    return Math.round(subtotal * (appliedPromo.percent / 100) * 100) / 100
  }, [appliedPromo, subtotal])

  const afterDiscount = Math.max(0, subtotal - discountAmount)
  const shippingFee = useMemo(() => {
    if (items.length === 0) return 0
    return afterDiscount >= FREE_SHIPPING_THRESHOLD
      ? 0
      : getShippingFee(governorate, afterDiscount)
  }, [items.length, afterDiscount, governorate])

  const total = Math.max(0, afterDiscount + shippingFee)

  const addItem = useCallback(
    ({
      product,
      quantity = 1,
      variantLabel = '',
      unitPriceOverride,
      customNote = '',
      openDrawer = true,
    }: {
      product: Product
      quantity?: number
      variantLabel?: string
      unitPriceOverride?: number
      customNote?: string
      openDrawer?: boolean
    }) => {
      const cleanNote = customNote.trim()
      const cleanVariant = variantLabel.trim()
      const key = `${product.id}__${cleanVariant}__${cleanNote}`
      const price = unitPriceOverride ?? Number(product.price)

      setItems((prev) => {
        const existing = prev.find((i) => i.key === key)
        if (existing) {
          return prev.map((i) =>
            i.key === key ? { ...i, quantity: Math.min(99, i.quantity + quantity) } : i
          )
        }
        return [
          ...prev,
          {
            key,
            product_id: product.id,
            slug: product.slug,
            name: product.name,
            image_url: product.image_url,
            unit_price: price,
            compare_at_price: product.compare_at_price ? Number(product.compare_at_price) : null,
            quantity: Math.max(1, Math.min(99, quantity)),
            variant_label: cleanVariant,
            custom_note: cleanNote,
          },
        ]
      })

      if (openDrawer) setIsOpen(true)
    },
    []
  )

  const updateQuantity = useCallback((key: string, quantity: number) => {
    if (quantity <= 0) {
      setItems((prev) => prev.filter((i) => i.key !== key))
      return
    }
    setItems((prev) =>
      prev.map((i) => (i.key === key ? { ...i, quantity: Math.min(99, quantity) } : i))
    )
  }, [])

  const removeItem = useCallback((key: string) => {
    setItems((prev) => prev.filter((i) => i.key !== key))
  }, [])

  const clearCart = useCallback(() => {
    setItems([])
    setAppliedPromo(null)
  }, [])

  const applyPromoCode = useCallback(
    async (code: string): Promise<PromoValidation> => {
      const trimmed = code.trim()
      if (!trimmed) return { valid: false, message: 'أدخل كود الخصم أولاً' }
      const { data, error } = await supabase.rpc('validate_promo_code', {
        p_code: trimmed,
        p_subtotal: subtotal,
      })
      if (error) {
        return { valid: false, message: 'تعذر التحقق من الكود حالياً' }
      }
      const res = data as PromoValidation
      if (res.valid && res.code && res.discount_percent) {
        setAppliedPromo({ code: res.code, percent: Number(res.discount_percent) })
      }
      return res
    },
    [subtotal]
  )

  const removePromoCode = useCallback(() => setAppliedPromo(null), [])

  return (
    <CartContext.Provider
      value={{
        items,
        itemCount,
        subtotal,
        discountAmount,
        appliedPromo,
        governorate,
        setGovernorate,
        shippingFee,
        total,
        isOpen,
        openCart: () => setIsOpen(true),
        closeCart: () => setIsOpen(false),
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        applyPromoCode,
        removePromoCode,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used within CartProvider')
  return ctx
}
