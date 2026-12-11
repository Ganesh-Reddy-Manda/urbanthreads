import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ClipLoader } from 'react-spinners'
import { FiEdit2, FiPlus, FiSearch, FiTrash2 } from 'react-icons/fi'
import { apiFetch, formatCurrency, getErrorMessage } from '../api'

export default function SellerProducts() {
  const [products, setProducts] = useState([])
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [count, setCount] = useState(0)
  const [searchInput, setSearchInput] = useState('')
  const [submittedSearch, setSubmittedSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadProducts = async () => {
    setLoading(true)
    setError('')
    const params = new URLSearchParams({ page: String(page) })
    if (submittedSearch) params.set('search', submittedSearch)

    try {
      const res = await apiFetch(`/api/seller/products/?${params.toString()}`)
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setError(getErrorMessage(data, 'Could not load your products.'))
        return
      }
      setProducts(data.results || [])
      setCount(data.count || 0)
      setTotalPages(data.total_pages || 1)
    } catch {
      setError('Unable to reach server.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadProducts()
  }, [page, submittedSearch])

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete "${title}"? Existing customer orders will still keep their snapshots.`)) {
      return
    }
    try {
      const res = await apiFetch(`/api/products/${id}/`, { method: 'DELETE' })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        setError(getErrorMessage(data, 'Could not delete product.'))
        return
      }
      if (products.length === 1 && page > 1) {
        setPage((p) => p - 1)
      } else {
        loadProducts()
      }
    } catch {
      setError('Unable to delete product.')
    }
  }

  return (
    <div className="container page">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 22 }}>
        <div>
          <h1 style={{ margin: 0 }}>My Products ({count})</h1>
          <p style={{ color: 'var(--muted)', margin: '4px 0 0' }}>
            Manage your UrbanThreads inventory and Designer Line listings.
          </p>
        </div>
        <Link to="/seller/products/new" className="btn btn-primary">
          <FiPlus /> Add Product
        </Link>
      </div>

      <form
        className="search-form"
        style={{ marginBottom: 20 }}
        onSubmit={(e) => {
          e.preventDefault()
          setPage(1)
          setSubmittedSearch(searchInput.trim())
        }}
      >
        <input
          type="text"
          className="input"
          placeholder="Search your products..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
        />
        <button type="submit" className="btn btn-outline">
          <FiSearch /> Search
        </button>
      </form>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="spinner-center">
          <ClipLoader size={34} color="#b4532a" />
        </div>
      ) : products.length === 0 ? (
        <div className="card" style={{ padding: 40, textAlign: 'center' }}>
          <h3>No products found</h3>
          <Link to="/seller/products/new" className="btn btn-primary" style={{ marginTop: 10 }}>
            Add Your First Product
          </Link>
        </div>
      ) : (
        <>
          <div className="card table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Size / Colour</th>
                  <th>Price</th>
                  <th>Availability</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <img
                          src={p.image_url}
                          alt={p.title}
                          style={{ width: 48, height: 48, borderRadius: 8, objectFit: 'cover' }}
                        />
                        <div>
                          <strong>{p.title}</strong>
                          <div style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>
                            {p.brand} {p.is_designer ? '· Designer Line' : ''}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>{p.category}</td>
                    <td>
                      {p.size} · {p.colour}
                    </td>
                    <td>{formatCurrency(p.price)}</td>
                    <td>
                      <span
                        style={{
                          fontWeight: 600,
                          color: p.availability === 'In Stock' ? '#15803d' : '#b91c1c',
                        }}
                      >
                        {p.availability}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <Link to={`/seller/products/${p.id}/edit`} className="btn btn-outline btn-sm">
                          <FiEdit2 /> Edit
                        </Link>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDelete(p.id, p.title)}
                        >
                          <FiTrash2 /> Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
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
            <span style={{ fontSize: '0.9rem' }}>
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
    </div>
  )
}
