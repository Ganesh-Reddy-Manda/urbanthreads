import React from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { FiShoppingBag, FiUser, FiLogOut, FiGrid, FiPackage, FiShoppingCart, FiClipboard } from 'react-icons/fi'

export default function Navbar({ user, cartCount, onLogout }) {
  const location = useLocation()
  const navigate = useNavigate()

  const isActive = (path) =>
    location.pathname === path ? 'nav-link active' : 'nav-link'

  const handleLogoutClick = async () => {
    navigate('/login', { replace: true })
    await onLogout()
  }

  const isSeller = user?.user_type === 'seller'

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="logo">
          Urban<span>Threads</span>
        </Link>

        <nav className="nav-links">
          <Link to="/products" className={isActive('/products')}>
            Shop
          </Link>

          {user && !isSeller && (
            <>
              <Link to="/orders" className={isActive('/orders')}>
                <FiPackage /> My Orders
              </Link>
              <Link to="/cart" className={isActive('/cart')}>
                <FiShoppingBag /> Cart
                {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
              </Link>
            </>
          )}

          {isSeller && (
            <>
              <Link to="/seller" className={isActive('/seller')}>
                <FiGrid /> Dashboard
              </Link>
              <Link to="/seller/products" className={isActive('/seller/products')}>
                <FiShoppingCart /> My Products
              </Link>
              <Link to="/seller/orders" className={isActive('/seller/orders')}>
                <FiClipboard /> Seller Orders
              </Link>
              {cartCount > 0 && (
                <Link to="/cart" className={isActive('/cart')} title="Shopping Cart">
                  <FiShoppingBag />
                  <span className="cart-badge">{cartCount}</span>
                </Link>
              )}
            </>
          )}

          {user ? (
            <div className="nav-user">
              <span className="role-pill">
                <FiUser style={{ verticalAlign: 'middle', marginRight: 4 }} />
                {user.username} · {user.user_type}
              </span>
              <button
                type="button"
                onClick={handleLogoutClick}
                className="btn btn-outline btn-sm"
              >
                <FiLogOut /> Logout
              </button>
            </div>
          ) : (
            <div className="nav-user">
              <Link to="/login" className="btn btn-outline btn-sm">
                Login
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Register
              </Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  )
}
