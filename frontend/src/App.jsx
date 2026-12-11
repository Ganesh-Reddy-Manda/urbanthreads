import React, { useCallback, useEffect, useState } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import {
  apiFetch,
  clearTokens,
  getAccessToken,
  getErrorMessage,
  getRefreshToken,
} from './api'
import Navbar from './components/Navbar'
import ProtectedRoute from './components/ProtectedRoute'
import Cart from './pages/Cart'
import Checkout from './pages/Checkout'
import Home from './pages/Home'
import LoginForm from './pages/LoginForm'
import NotFound from './pages/NotFound'
import OrderDetail from './pages/OrderDetail'
import Orders from './pages/Orders'
import ProductDetail from './pages/ProductDetail'
import Products from './pages/Products'
import RegisterForm from './pages/RegisterForm'
import SellerDashboard from './pages/SellerDashboard'
import SellerOrders from './pages/SellerOrders'
import SellerProductForm from './pages/SellerProductForm'
import SellerProducts from './pages/SellerProducts'

const EMPTY_CART = { id: null, items: [], total_items: 0, total_price: 0 }

export function formatCartItem(row) {
  return {
    id: row.id, // cart row id (used for PATCH and DELETE)
    productId: row.product, // product id (used for POST /api/cart/add/)
    title: row.product_title,
    brand: row.product_brand,
    size: row.product_size,
    colour: row.product_colour,
    price: Number(row.product_price),
    productImageUrl: row.product_image_url,
    quantity: Number(row.quantity),
  }
}

export default function App() {
  const [user, setUser] = useState(null)
  const [authChecked, setAuthChecked] = useState(false)
  const [cart, setCart] = useState(EMPTY_CART)

  const getCart = useCallback(async () => {
    if (getAccessToken() === undefined) {
      setCart(EMPTY_CART)
      return
    }
    try {
      const res = await apiFetch('/api/cart/')
      if (!res.ok) {
        setCart(EMPTY_CART)
        return
      }
      const data = await res.json()
      setCart({
        id: data.id,
        items: (data.items || []).map(formatCartItem),
        total_items: Number(data.total_items || 0),
        total_price: Number(data.total_price || 0),
      })
    } catch {
      setCart(EMPTY_CART)
    }
  }, [])

  const loadCurrentUser = useCallback(async () => {
    if (getAccessToken() === undefined) {
      setUser(null)
      setCart(EMPTY_CART)
      setAuthChecked(true)
      return null
    }
    try {
      const res = await apiFetch('/api/users/me/')
      if (!res.ok) {
        clearTokens()
        setUser(null)
        setCart(EMPTY_CART)
        return null
      } else {
        const userData = await res.json()
        setUser(userData)
        await getCart()
        return userData
      }
    } catch {
      setUser(null)
      return null
    } finally {
      setAuthChecked(true)
    }
  }, [getCart])

  useEffect(() => {
    loadCurrentUser()
  }, [loadCurrentUser])

  const handleLogout = async () => {
    const refresh = getRefreshToken()
    try {
      if (refresh) {
        await apiFetch('/api/users/logout/', {
          method: 'POST',
          body: JSON.stringify({ refresh }),
        })
      }
    } finally {
      clearTokens()
      setUser(null)
      setCart(EMPTY_CART)
    }
  }

  const addToCart = async (productId, quantity = 1) => {
    const res = await apiFetch('/api/cart/add/', {
      method: 'POST',
      body: JSON.stringify({ product: productId, quantity }),
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
      throw new Error(getErrorMessage(data, 'Failed to add item to cart.'))
    }
    await getCart()
  }

  const updateCartQuantity = async (rowId, quantity) => {
    const res = await apiFetch(`/api/cart/items/${rowId}/`, {
      method: 'PATCH',
      body: JSON.stringify({ quantity }),
    })
    if (res.ok) {
      await getCart()
    }
  }

  const removeCartItem = async (rowId) => {
    const res = await apiFetch(`/api/cart/items/${rowId}/`, {
      method: 'DELETE',
    })
    if (res.ok) {
      await getCart()
    }
  }

  return (
    <BrowserRouter>
      <Navbar user={user} cartCount={cart.total_items} onLogout={handleLogout} />
      <Routes>
        <Route path="/" element={<Home user={user} />} />
        <Route path="/login" element={<LoginForm onLoginSuccess={loadCurrentUser} />} />
        <Route path="/register" element={<RegisterForm />} />
        <Route path="/products" element={<Products user={user} />} />
        <Route
          path="/products/:id"
          element={<ProductDetail user={user} onAddToCart={addToCart} />}
        />
        <Route
          path="/cart"
          element={
            <ProtectedRoute user={user} authChecked={authChecked}>
              <Cart
                cart={cart}
                onUpdateQuantity={updateCartQuantity}
                onRemoveItem={removeCartItem}
              />
            </ProtectedRoute>
          }
        />
        <Route
          path="/checkout"
          element={
            <ProtectedRoute user={user} authChecked={authChecked}>
              <Checkout cart={cart} onOrderPlaced={getCart} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/orders"
          element={
            <ProtectedRoute user={user} authChecked={authChecked}>
              <Orders />
            </ProtectedRoute>
          }
        />
        <Route
          path="/orders/:id"
          element={
            <ProtectedRoute user={user} authChecked={authChecked}>
              <OrderDetail />
            </ProtectedRoute>
          }
        />
        <Route
          path="/seller"
          element={
            <ProtectedRoute user={user} authChecked={authChecked} requireSeller>
              <SellerDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/seller/products"
          element={
            <ProtectedRoute user={user} authChecked={authChecked} requireSeller>
              <SellerProducts />
            </ProtectedRoute>
          }
        />
        <Route
          path="/seller/products/new"
          element={
            <ProtectedRoute user={user} authChecked={authChecked} requireSeller>
              <SellerProductForm />
            </ProtectedRoute>
          }
        />
        <Route
          path="/seller/products/:id/edit"
          element={
            <ProtectedRoute user={user} authChecked={authChecked} requireSeller>
              <SellerProductForm />
            </ProtectedRoute>
          }
        />
        <Route
          path="/seller/orders"
          element={
            <ProtectedRoute user={user} authChecked={authChecked} requireSeller>
              <SellerOrders />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  )
}
