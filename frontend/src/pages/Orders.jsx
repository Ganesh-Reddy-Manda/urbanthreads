import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ClipLoader } from 'react-spinners'
import { apiFetch, formatCurrency } from '../api'
import StatusBadge from '../components/StatusBadge'

export default function Orders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let ignore = false
    async function loadOrders() {
      setLoading(true)
      try {
        const res = await apiFetch('/api/orders/')
        if (!res.ok) {
          setError('Could not load orders.')
          return
        }
        const data = await res.json()
        if (!ignore) setOrders(Array.isArray(data) ? data : [])
      } catch {
        if (!ignore) setError('Unable to reach server.')
      } finally {
        if (!ignore) setLoading(false)
      }
    }
    loadOrders()
    return () => {
      ignore = true
    }
  }, [])

  return (
    <div className="container page">
      <h1 style={{ marginBottom: 24 }}>My Orders</h1>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="spinner-center">
          <ClipLoader size={34} color="#b4532a" />
        </div>
      ) : orders.length === 0 ? (
        <div className="card" style={{ padding: 40, textAlign: 'center' }}>
          <h3>No orders yet</h3>
          <p style={{ color: 'var(--muted)', marginBottom: 18 }}>
            Once you check out, your orders will appear here.
          </p>
          <Link to="/products" className="btn btn-primary">
            Start Shopping
          </Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {orders.map((order) => (
            <div
              key={order.id}
              className="card"
              style={{
                padding: 20,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 16,
                flexWrap: 'wrap',
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
                  <strong style={{ fontSize: '1.05rem' }}>{order.order_number}</strong>
                  <StatusBadge status={order.status} />
                </div>
                <div style={{ fontSize: '0.88rem', color: 'var(--muted)' }}>
                  Placed on {new Date(order.created_at).toLocaleDateString()} · {order.item_count}{' '}
                  {order.item_count === 1 ? 'item' : 'items'} ·{' '}
                  {order.packaging === 'DISCREET' ? 'Discreet Packaging' : 'Standard Packaging'}
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
                <div className="price">{formatCurrency(order.total_amount)}</div>
                <Link to={`/orders/${order.id}`} className="btn btn-outline btn-sm">
                  View Details
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
