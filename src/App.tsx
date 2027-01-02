import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { CartDrawer } from './components/CartDrawer'
import { FloatingButterflies } from './components/FloatingButterflies'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { AuthProvider } from './context/AuthContext'
import { CartProvider } from './context/CartContext'
import { ToastProvider } from './context/ToastContext'
import { supabase } from './lib/supabase'
import { HomePage } from './pages/HomePage'
import type { Category, Product } from './types'

const CatalogPage = lazy(() =>
  import('./pages/CatalogPage').then((m) => ({ default: m.CatalogPage }))
)
const ProductDetailPage = lazy(() =>
  import('./pages/ProductDetailPage').then((m) => ({ default: m.ProductDetailPage }))
)
const CheckoutPage = lazy(() =>
  import('./pages/CheckoutPage').then((m) => ({ default: m.CheckoutPage }))
)
const AuthPage = lazy(() =>
  import('./pages/AuthPage').then((m) => ({ default: m.AuthPage }))
)
const AccountPage = lazy(() =>
  import('./pages/AccountPage').then((m) => ({ default: m.AccountPage }))
)
const AdminPage = lazy(() =>
  import('./pages/AdminPage').then((m) => ({ default: m.AdminPage }))
)
const PolicyPage = lazy(() =>
  import('./pages/PolicyPage').then((m) => ({ default: m.PolicyPage }))
)

function PageFallback() {
  return (
    <div className="flex min-h-[55vh] items-center justify-center">
      <div className="h-9 w-9 animate-spin rounded-full border-4 border-sky-200 border-t-[#1D8DF2]" />
    </div>
  )
}

function StoreShell() {
  const [categories, setCategories] = useState<Category[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)

  const loadCatalog = useCallback(async () => {
    const [catRes, prodRes] = await Promise.all([
      supabase.from('categories').select('*').order('sort_order', { ascending: true }),
      supabase
        .from('products')
        .select('*')
        .eq('is_active', true)
        .order('sort_order', { ascending: true }),
    ])
    setCategories((catRes.data as Category[]) ?? [])
    setProducts((prodRes.data as Product[]) ?? [])
    setLoading(false)
  }, [])

  useEffect(() => {
    loadCatalog()
  }, [loadCatalog])

  return (
    <div className="flex min-h-screen w-full max-w-full flex-col overflow-x-clip">
      <Header categories={categories} />
      <main className="w-full min-w-0 flex-1 overflow-x-clip">
        <Suspense fallback={<PageFallback />}>
          <Routes>
            <Route
              path="/"
              element={<HomePage categories={categories} products={products} loading={loading} />}
            />
            <Route
              path="/shop"
              element={<CatalogPage categories={categories} products={products} loading={loading} />}
            />
            <Route
              path="/shop/:categorySlug"
              element={<CatalogPage categories={categories} products={products} loading={loading} />}
            />
            <Route
              path="/product/:slug"
              element={<ProductDetailPage products={products} categories={categories} />}
            />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/auth" element={<AuthPage />} />
            <Route path="/account" element={<AccountPage />} />
            <Route path="/admin" element={<AdminPage onCatalogChanged={loadCatalog} />} />
            <Route path="/policies/:slug" element={<PolicyPage />} />
            <Route
              path="*"
              element={<HomePage categories={categories} products={products} loading={loading} />}
            />
          </Routes>
        </Suspense>
      </main>
      <Footer categories={categories} />
      <FloatingButterflies />
      <CartDrawer />
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <CartProvider>
            <StoreShell />
          </CartProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  )
}
