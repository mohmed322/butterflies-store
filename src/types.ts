export type UserRole = 'normal' | 'admin'

export interface Profile {
  id: string
  full_name: string
  phone: string
  email: string
  role: UserRole
  created_at: string
  updated_at: string
}

export interface Category {
  id: string
  slug: string
  name_ar: string
  name_en: string
  description: string
  image_url: string
  sort_order: number
  is_featured: boolean
  show_in_nav: boolean
  created_at: string
}

export interface VariantOption {
  name: string
  price?: number
}

export interface VariantGroup {
  label: string
  options: VariantOption[]
}

export interface Product {
  id: string
  slug: string
  category_id: string
  name: string
  description: string
  price: number
  compare_at_price: number | null
  image_url: string
  gallery: string[]
  variants: VariantGroup[]
  is_customizable: boolean
  stock: number
  is_active: boolean
  is_featured: boolean
  sort_order: number
  created_at: string
  updated_at: string
  category?: Category
}

export interface CartItem {
  key: string
  product_id: string
  slug: string
  name: string
  image_url: string
  unit_price: number
  compare_at_price: number | null
  quantity: number
  variant_label: string
  custom_note: string
}

export interface PromoValidation {
  valid: boolean
  code?: string
  discount_percent?: number
  discount_amount?: number
  message: string
}

export interface PromoCode {
  id: string
  code: string
  discount_percent: number
  min_order_amount: number
  is_active: boolean
  created_at: string
}

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'preparing'
  | 'shipped'
  | 'delivered'
  | 'cancelled'

export type PaymentMethod = 'cod' | 'instapay' | 'vodafone_cash'

export interface OrderItem {
  id: string
  order_id: string
  product_id: string | null
  product_name: string
  product_image: string
  variant_label: string
  custom_note: string
  unit_price: number
  quantity: number
  line_total: number
}

export interface Order {
  id: string
  order_number: string
  user_id: string | null
  customer_name: string
  customer_phone: string
  customer_email: string
  shipping_address: string
  governorate: string
  notes: string
  payment_method: PaymentMethod
  promo_code: string | null
  discount_amount: number
  subtotal: number
  shipping_fee: number
  total: number
  status: OrderStatus
  created_at: string
  updated_at: string
  order_items?: OrderItem[]
}
