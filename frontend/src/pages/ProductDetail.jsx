import React, { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ClipLoader } from 'react-spinners'
import { FiLock, FiShoppingBag, FiStar } from 'react-icons/fi'
import { apiFetch, formatCurrency, formatProduct, getErrorMessage } from '../api'

export default function ProductDetail({ user, onAddToCart }) {
  const { id } = useParams()
  const navigate = useNavigate()

  const [product, setProduct] = useState(null)
  const [similar, setSimilar] = useState([])
  const [quantity, setQuantity] = useState(1)
  const [loading, setLoading] = useState(true)
  const [authRequired, setAuthRequired] = useState(false)
  const [error, setError] = useState('')
  const [feedback, setFeedback] = useState('')
  const [adding, setAdding] = useState(false)

  useEffect(() => {
    let ignore = false
    async function loadDetail() {
      setLoading(true)
      setError('')
      setAuthRequired(false)
      setFeedback('')
      setQuantity(1)

      try {
        const res = await apiFetch(`/api/products/${id}/`)
        if (res.status === 401) {
          if (!ignore) setAuthRequired(true)
          return
        }
        const data = await res.json().catch(() => ({}))
        if (!res.ok) {
          if (!ignore) setError(getErrorMessage(data, 'Product not found.'))
          return
        }
        const formatted = formatProduct(data)
        if (!ignore) {
          setProduct(formatted)
        }

        const simRes = await apiFetch(
          `/api/products/?category=${encodeURIComponent(formatted.category)}&page_size=4`,
        )
        if (simRes.ok) {
          const simData = await simRes.json()
          if (!ignore) {
            setSimilar(
              (simData.results || [])
                .map(formatProduct)
                .filter((p) => p.id !== formatted.id)
                .slice(0, 3),
            )
          }
        }
      } catch {
        if (!ignore) setError('Unable to load product.')
      } finally {
        if (!ignore) setLoading(false)
      }
    }
    loadDetail()
    return () => {
      ignore = true
    }
  }, [id, user])

  const handleAdd = async () => {
    if (!user) {
      navigate('/login', { state: { from: `/products/${id}` } })
      return
    }
    setAdding(true)
    setFeedback('')
    setError('')
    try {
      await onAddToCart(product.id, quantity)
      setFeedback(`Added ${quantity} x ${product.title} to your cart.`)
    } catch (err) {
      setError(err.message || 'Could not add to cart.')
    } finally {
      setAdding(false)
    }
  }

  if (loading) {
    return (
      <div className="container page spinner-center">
        <ClipLoader size={36} color="#b4532a" />
      </div>
    )
  }

  if (authRequired) {
    return (
      <div className="container page">
        <div className="card" style={{ padding: 36, maxWidth: 520, margin: '40px auto', textAlign: 'center' }}>
          <FiLock size={30} color="#d9a441" />
          <h2 style={{ marginTop: 12 }}>Designer Line Piece</h2>
          <p style={{ color: 'var(--muted)' }}>
            This item belongs to our members-only Designer Line. Sign in to view details and add it to your cart.
          </p>
          <Link to="/login" state={{ from: `/products/${id}` }} className="btn btn-accent">
            Sign In to View
          </Link>
        </div>
      </div>
    )
  }

  if (!product) {
    return (
      <div className="container page">
        <div className="alert alert-error">{error || 'Product not found.'}</div>
        <Link to="/products" className="btn btn-outline">
          Back to Shop
        </Link>
      </div>
    )
  }

  const outOfStock = product.availability !== 'In Stock'

  return (
    <div className="container page">
      <div style={{ marginBottom: 18 }}>
        <Link to="/products" style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>
          ← Back to Catalogue
        </Link>
      </div>

      <div className="detail-grid">
        <img className="detail-img" src={product.imageUrl} alt={product.title} />

        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
            <span className="product-brand">{product.brand}</span>
            {product.is_designer && (
              <span className="role-pill" style={{ background: '#161513', color: '#d9a441' }}>
                Designer Line
              </span>
            )}
          </div>

          <h1 style={{ marginBottom: 10 }}>{product.title}</h1>

          <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 16, flexWrap: 'wrap' }}>
            <span className="meta-tag">Size: {product.size}</span>
            <span className="meta-tag">Colour: {product.colour}</span>
            <span className="meta-tag">{product.category}</span>
            <span style={{ fontSize: '0.9rem', color: 'var(--muted)' }}>
              <FiStar style={{ verticalAlign: 'middle', color: '#d97706' }} />{' '}
              {product.rating.toFixed(1)} ({product.total_reviews} reviews)
            </span>
          </div>

          <div className="price" style={{ fontSize: '1.65rem', marginBottom: 8 }}>
            {formatCurrency(product.price)}
          </div>

          <div
            style={{
              fontWeight: 600,
              fontSize: '0.9rem',
              marginBottom: 16,
              color: outOfStock ? '#b91c1c' : '#15803d',
            }}
          >
            {product.availability}
          </div>

          {product.designer_note && (
            <div className="designer-note-box">
              <div style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#d9a441', fontStyle: 'normal', fontWeight: 700, marginBottom: 4 }}>
                Atelier Note
              </div>
              {product.designer_note}
            </div>
          )}

          {product.description && (
            <p style={{ color: 'var(--muted)', marginBottom: 22 }}>{product.description}</p>
          )}

          {feedback && (
            <div
              className="alert alert-success"
              style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}
            >
              <span>{feedback}</span>
              <Link to="/cart" style={{ fontWeight: 700, textDecoration: 'underline' }}>
                View Cart →
              </Link>
            </div>
          )}
          {error && <div className="alert alert-error">{error}</div>}

          <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
            <div className="qty-stepper">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                disabled={outOfStock}
              >
                -
              </button>
              <span>{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                disabled={outOfStock}
              >
                +
              </button>
            </div>

            <button
              type="button"
              className="btn btn-primary"
              disabled={outOfStock || adding}
              onClick={handleAdd}
            >
              <FiShoppingBag />
              {outOfStock ? 'Out of Stock' : adding ? 'Adding...' : 'ADD TO CART'}
            </button>
          </div>
        </div>
      </div>

      {similar.length > 0 && (
        <section style={{ marginTop: 56 }}>
          <h2 style={{ marginBottom: 18 }}>Similar Pieces in {product.category}</h2>
          <div className="products-grid">
            {similar.map((item) => (
              <Link key={item.id} to={`/products/${item.id}`} className="card product-card">
                <div className="product-img-wrap">
                  <img src={item.imageUrl} alt={item.title} loading="lazy" />
                </div>
                <div className="product-body">
                  <div className="product-brand">{item.brand}</div>
                  <div className="product-title">{item.title}</div>
                  <div className="product-meta">
                    <span className="meta-tag">Size {item.size}</span>
                    <span className="meta-tag">{item.colour}</span>
                  </div>
                  <div className="product-footer">
                    <span className="price">{formatCurrency(item.price)}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
