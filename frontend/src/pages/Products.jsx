import React, { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ClipLoader } from 'react-spinners'
import { FiLock, FiSearch, FiStar, FiX } from 'react-icons/fi'
import { apiFetch, formatCurrency, formatProduct } from '../api'

const CATEGORIES = ['All', 'Men', 'Women', 'Footwear', 'Accessories', 'Kids']
const BRANDS = ['All', 'UrbanThreads', 'Verve', 'Loom & Co', 'Atelier', 'Kinetix', 'SoleCraft']
const RATINGS = [
  { label: 'All Ratings', value: '' },
  { label: '4.0★ & up', value: '4' },
  { label: '4.5★ & up', value: '4.5' },
]

export default function Products({ user }) {
  const [searchParams, setSearchParams] = useSearchParams()

  const paramCategory = searchParams.get('category')
  const initialCategory = paramCategory && CATEGORIES.includes(paramCategory) ? paramCategory : 'All'

  const [category, setCategory] = useState(initialCategory)
  const [brand, setBrand] = useState('All')
  const [rating, setRating] = useState('')
  const [ordering, setOrdering] = useState('')
  const [searchInput, setSearchInput] = useState('')
  const [submittedSearch, setSubmittedSearch] = useState('')
  const [page, setPage] = useState(1)

  const [products, setProducts] = useState([])
  const [count, setCount] = useState(0)
  const [totalPages, setTotalPages] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [designerItems, setDesignerItems] = useState([])
  const [designerLocked, setDesignerLocked] = useState(false)
  const [designerLoading, setDesignerLoading] = useState(true)

  useEffect(() => {
    const nextCat = paramCategory && CATEGORIES.includes(paramCategory) ? paramCategory : 'All'
    if (nextCat !== category) {
      setCategory(nextCat)
      setPage(1)
    }
  }, [paramCategory])

  useEffect(() => {
    let ignore = false
    async function loadDesignerLine() {
      setDesignerLoading(true)
      try {
        const res = await apiFetch('/api/products/?is_designer=true&page_size=6')
        if (ignore) return
        if (res.status === 401) {
          setDesignerLocked(true)
          setDesignerItems([])
        } else if (res.ok) {
          const data = await res.json()
          setDesignerLocked(false)
          setDesignerItems((data.results || []).map(formatProduct))
        }
      } catch {
        if (!ignore) setDesignerLocked(true)
      } finally {
        if (!ignore) setDesignerLoading(false)
      }
    }
    loadDesignerLine()
    return () => {
      ignore = true
    }
  }, [user])

  useEffect(() => {
    let ignore = false
    async function loadProducts() {
      setLoading(true)
      setError('')
      const params = new URLSearchParams()
      params.set('page', String(page))
      if (category !== 'All') params.set('category', category)
      if (brand !== 'All') params.set('brand', brand)
      if (rating) params.set('rating', rating)
      if (ordering) params.set('ordering', ordering)
      if (submittedSearch) params.set('search', submittedSearch)

      try {
        const res = await apiFetch(`/api/products/?${params.toString()}`)
        if (!res.ok) {
          if (!ignore) setError('Could not load products.')
          return
        }
        const data = await res.json()
        if (!ignore) {
          setProducts((data.results || []).map(formatProduct))
          setCount(data.count || 0)
          setTotalPages(data.total_pages || 1)
        }
      } catch {
        if (!ignore) setError('Unable to connect to the server.')
      } finally {
        if (!ignore) setLoading(false)
      }
    }
    loadProducts()
    return () => {
      ignore = true
    }
  }, [page, category, brand, rating, ordering, submittedSearch, user])

  const handleSearchSubmit = (e) => {
    e.preventDefault()
    setPage(1)
    setSubmittedSearch(searchInput.trim())
  }

  const handleClearFilters = () => {
    setCategory('All')
    setBrand('All')
    setRating('')
    setOrdering('')
    setSearchInput('')
    setSubmittedSearch('')
    setPage(1)
    setSearchParams({})
  }

  const hasActiveFilters =
    category !== 'All' || brand !== 'All' || Boolean(rating) || Boolean(submittedSearch)

  return (
    <div className="container page">
      {/* Designer Line Strip */}
      <section className="designer-strip">
        <div className="designer-strip-header">
          <div>
            <div className="designer-tag">Members-Only Shelf</div>
            <h2 style={{ margin: '4px 0 0', color: '#fff' }}>The Designer Line</h2>
          </div>
          {!designerLocked && designerItems.length > 0 && (
            <span style={{ color: 'var(--designer-gold)', fontSize: '0.88rem' }}>
              {designerItems.length} exclusive atelier pieces unlocked
            </span>
          )}
        </div>

        {designerLoading ? (
          <div style={{ padding: '16px 0' }}>
            <ClipLoader size={24} color="#d9a441" />
          </div>
        ) : designerLocked ? (
          <div className="designer-banner">
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <FiLock size={22} color="#d9a441" />
              <div>
                <strong>Log in to unlock the Designer Line</strong>
                <div style={{ fontSize: '0.88rem', color: '#d5cfc5' }}>
                  Six limited-edition pieces are reserved exclusively for signed-in members.
                </div>
              </div>
            </div>
            <Link to="/login" className="btn btn-accent btn-sm">
              Sign In Now
            </Link>
          </div>
        ) : (
          <div className="designer-scroll">
            {designerItems.map((item) => (
              <Link key={item.id} to={`/products/${item.id}`} className="designer-mini-card">
                <img src={item.imageUrl} alt={item.title} loading="lazy" />
                <div className="designer-mini-body">
                  <div style={{ fontSize: '0.72rem', color: 'var(--designer-gold)', fontWeight: 600 }}>
                    {item.brand} · {item.size}
                  </div>
                  <div style={{ fontSize: '0.88rem', fontWeight: 600, margin: '2px 0 6px' }}>
                    {item.title}
                  </div>
                  <div style={{ fontSize: '0.9rem', fontWeight: 700 }}>
                    {formatCurrency(item.price)}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Main Catalog */}
      <div className="catalog-layout">
        <aside className="card filter-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <h3 style={{ margin: 0 }}>Filters</h3>
            <button type="button" className="btn btn-outline btn-sm" onClick={handleClearFilters}>
              Reset
            </button>
          </div>

          <div className="filter-section">
            <h4>Category</h4>
            <div className="filter-chip-list">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`filter-chip ${category === cat ? 'active' : ''}`}
                  onClick={() => {
                    setCategory(cat)
                    setPage(1)
                    if (cat === 'All') {
                      setSearchParams({})
                    } else {
                      setSearchParams({ category: cat })
                    }
                  }}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="filter-section">
            <h4>Brand</h4>
            <div className="filter-chip-list">
              {BRANDS.map((b) => (
                <button
                  key={b}
                  type="button"
                  className={`filter-chip ${brand === b ? 'active' : ''}`}
                  onClick={() => {
                    setBrand(b)
                    setPage(1)
                  }}
                >
                  {b}
                </button>
              ))}
            </div>
          </div>

          <div className="filter-section">
            <h4>Customer Rating</h4>
            <div className="filter-chip-list">
              {RATINGS.map((r) => (
                <button
                  key={r.label}
                  type="button"
                  className={`filter-chip ${rating === r.value ? 'active' : ''}`}
                  onClick={() => {
                    setRating(r.value)
                    setPage(1)
                  }}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>
        </aside>

        <main>
          <div className="catalog-toolbar">
            <form className="search-form" onSubmit={handleSearchSubmit}>
              <input
                type="text"
                className="input"
                placeholder="Search title or brand (press Enter)..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
              />
              <button type="submit" className="btn btn-primary">
                <FiSearch /> Search
              </button>
            </form>

            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <span style={{ fontSize: '0.88rem', color: 'var(--muted)' }}>
                {count} {count === 1 ? 'product' : 'products'}
              </span>
              <select
                className="select"
                style={{ width: 190 }}
                value={ordering}
                onChange={(e) => {
                  setOrdering(e.target.value)
                  setPage(1)
                }}
              >
                <option value="">Sort: Featured</option>
                <option value="price">Price: Low to High</option>
                <option value="-price">Price: High to Low</option>
              </select>
            </div>
          </div>

          {hasActiveFilters && (
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
              {category !== 'All' && (
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => {
                    setCategory('All')
                    setSearchParams({})
                    setPage(1)
                  }}
                >
                  Category: {category} <FiX />
                </button>
              )}
              {brand !== 'All' && (
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => {
                    setBrand('All')
                    setPage(1)
                  }}
                >
                  Brand: {brand} <FiX />
                </button>
              )}
              {rating && (
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => {
                    setRating('')
                    setPage(1)
                  }}
                >
                  Rating: {rating}★+ <FiX />
                </button>
              )}
              {submittedSearch && (
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => {
                    setSearchInput('')
                    setSubmittedSearch('')
                    setPage(1)
                  }}
                >
                  Search: &ldquo;{submittedSearch}&rdquo; <FiX />
                </button>
              )}
            </div>
          )}

          {error && <div className="alert alert-error">{error}</div>}

          {loading ? (
            <div className="spinner-center">
              <ClipLoader size={36} color="#b4532a" />
            </div>
          ) : products.length === 0 ? (
            <div className="card" style={{ padding: 40, textAlign: 'center' }}>
              <h3>No products found</h3>
              <p style={{ color: 'var(--muted)' }}>
                Try another category, brand, or search query.
              </p>
              <button type="button" className="btn btn-outline" onClick={handleClearFilters}>
                Clear All Filters
              </button>
            </div>
          ) : (
            <>
              <div className="products-grid">
                {products.map((product) => (
                  <Link key={product.id} to={`/products/${product.id}`} className="card product-card">
                    <div className="product-img-wrap">
                      <img src={product.imageUrl} alt={product.title} loading="lazy" />
                      {product.is_designer && <span className="product-badge">Designer Line</span>}
                    </div>
                    <div className="product-body">
                      <div className="product-brand">{product.brand}</div>
                      <div className="product-title">{product.title}</div>
                      <div className="product-meta">
                        <span className="meta-tag">Size {product.size}</span>
                        <span className="meta-tag">{product.colour}</span>
                        <span>
                          <FiStar style={{ verticalAlign: 'middle', color: '#d97706' }} />{' '}
                          {product.rating.toFixed(1)} ({product.total_reviews})
                        </span>
                      </div>
                      <div className="product-footer">
                        <span className="price">{formatCurrency(product.price)}</span>
                        <span
                          style={{
                            fontSize: '0.78rem',
                            fontWeight: 600,
                            color: product.availability === 'In Stock' ? '#15803d' : '#b91c1c',
                          }}
                        >
                          {product.availability}
                        </span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>

              <div className="pagination">
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </button>
                <span style={{ fontSize: '0.9rem', fontWeight: 500 }}>
                  Page {page} of {totalPages}
                </span>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                </button>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  )
}
