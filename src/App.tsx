import { useCallback, useEffect, useState } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { CartDrawer } from './components/CartDrawer'
import { FloatingButterflies } from './components/FloatingButterflies'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { AuthProvider } from './context/AuthContext'
import { CartProvider } from './context/CartContext'
import { ToastProvider } from './context/ToastContext'
import { supabase } from './lib/supabase'
import { AccountPage } from './pages/AccountPage'
import { AdminPage } from './pages/AdminPage'
import { AuthPage } from './pages/AuthPage'
import { CatalogPage } from './pages/CatalogPage'
import { CheckoutPage } from './pages/CheckoutPage'
import { HomePage } from './pages/HomePage'
import { PolicyPage } from './pages/PolicyPage'
import { ProductDetailPage } from './pages/ProductDetailPage'
import type { Category, Product } from './types'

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
