import React, { useEffect, useState } from 'react'
import { ClipLoader } from 'react-spinners'
import { apiFetch, formatCurrency, getErrorMessage } from '../api'
import StatusBadge from '../components/StatusBadge'

const STATUS_FILTERS = ['all', 'placed', 'shipped', 'delivered', 'cancelled']

export default function SellerOrders() {
  const [items, setItems] = useState([])
  const [statusFilter, setStatusFilter] = useState('all')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [updatingId, setUpdatingId] = useState(null)

  const loadOrders = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await apiFetch('/api/seller/orders/')
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setError(getErrorMessage(data, 'Could not load seller orders.'))
        return
      }
      setItems(Array.isArray(data) ? data : [])
    } catch {
      setError('Unable to reach server.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadOrders()
  }, [])

  const handleAdvance = async (itemId) => {
    setUpdatingId(itemId)
    setError('')
    try {
      const res = await apiFetch(`/api/seller/orders/${itemId}/`, {
        method: 'PATCH',
        body: JSON.stringify({}),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setError(getErrorMessage(data, 'Could not advance order row.'))
        return
      }
      setItems((prev) => prev.map((row) => (row.id === itemId ? data : row)))
    } catch {
      setError('Unable to reach server.')
    } finally {
      setUpdatingId(null)
    }
  }

  const visibleItems =
    statusFilter === 'all' ? items : items.filter((item) => item.status === statusFilter)

  return (
    <div className="container page">
      <h1 style={{ marginBottom: 6 }}>Seller Orders</h1>
      <p style={{ color: 'var(--muted)', marginBottom: 18 }}>
        Move your order rows forward from placed → shipped → delivered.
      </p>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 20 }}>
        {STATUS_FILTERS.map((st) => {
          const count =
            st === 'all' ? items.length : items.filter((i) => i.status === st).length
          const active = statusFilter === st
          return (
            <button
              key={st}
              type="button"
              className={`btn btn-sm ${active ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setStatusFilter(st)}
            >
              {st === 'all' ? 'All' : st} ({count})
            </button>
          )
        })}
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="spinner-center">
          <ClipLoader size={34} color="#b4532a" />
        </div>
      ) : visibleItems.length === 0 ? (
        <div className="card" style={{ padding: 40, textAlign: 'center' }}>
          <h3>No {statusFilter === 'all' ? '' : statusFilter} order items</h3>
        </div>
      ) : (
        <div className="card table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Order #</th>
                <th>Product</th>
                <th>Customer</th>
                <th>Qty</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {visibleItems.map((item) => (
                <tr key={item.id}>
                  <td>
                    <strong>{item.order_number}</strong>
                    <div style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>
                      {item.packaging === 'DISCREET' ? 'Discreet' : 'Standard'}
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <img
                        src={item.image_url}
                        alt={item.title}
                        style={{ width: 42, height: 42, borderRadius: 6, objectFit: 'cover' }}
                      />
                      <div>
                        <strong>{item.title}</strong>
                        <div style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>
                          Size {item.size} · {item.colour}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td>{item.customer_name}</td>
                  <td>{item.quantity}</td>
                  <td>{formatCurrency(item.amount)}</td>
                  <td>
                    <StatusBadge status={item.status} />
                  </td>
                  <td>
                    {item.next_status ? (
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        disabled={updatingId === item.id}
                        onClick={() => handleAdvance(item.id)}
                      >
                        {updatingId === item.id
                          ? 'Updating...'
                          : item.next_status === 'shipped'
                            ? 'Mark Shipped'
                            : 'Mark Delivered'}
                      </button>
                    ) : (
                      <span style={{ fontSize: '0.84rem', color: 'var(--muted)' }}>—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
