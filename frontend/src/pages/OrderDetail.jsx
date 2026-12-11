import React, { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ClipLoader } from 'react-spinners'
import { apiFetch, formatCurrency, getErrorMessage } from '../api'
import StatusBadge from '../components/StatusBadge'

export default function OrderDetail() {
  const { id } = useParams()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [cancelling, setCancelling] = useState(false)

  useEffect(() => {
    let ignore = false
    async function loadOrder() {
      setLoading(true)
      setError('')
      try {
        const res = await apiFetch(`/api/orders/${id}/`)
        const data = await res.json().catch(() => ({}))
        if (!res.ok) {
          if (!ignore) setError(getErrorMessage(data, 'Order not found.'))
          return
        }
        if (!ignore) setOrder(data)
      } catch {
        if (!ignore) setError('Unable to load order.')
      } finally {
        if (!ignore) setLoading(false)
      }
    }
    loadOrder()
    return () => {
      ignore = true
    }
  }, [id])

  const handleCancel = async () => {
    setCancelling(true)
    setError('')
    try {
      const res = await apiFetch(`/api/orders/${id}/cancel/`, { method: 'POST' })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setError(getErrorMessage(data, 'Could not cancel order.'))
        return
      }
      setOrder(data)
    } catch {
      setError('Unable to reach server.')
    } finally {
      setCancelling(false)
    }
  }

  if (loading) {
    return (
      <div className="container page spinner-center">
        <ClipLoader size={34} color="#b4532a" />
      </div>
    )
  }

  if (!order) {
    return (
      <div className="container page">
        <div className="alert alert-error">{error || 'Order not found.'}</div>
        <Link to="/orders" className="btn btn-outline">
          Back to My Orders
        </Link>
      </div>
    )
  }

  const addr = order.address_details || {}

  return (
    <div className="container page">
      <div style={{ marginBottom: 16 }}>
        <Link to="/orders" style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>
          ← Back to My Orders
        </Link>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14, marginBottom: 24 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <h1 style={{ margin: 0 }}>{order.order_number}</h1>
            <StatusBadge status={order.status} />
          </div>
          <div style={{ color: 'var(--muted)', fontSize: '0.9rem', marginTop: 4 }}>
            Placed on {new Date(order.created_at).toLocaleString()}
          </div>
        </div>

        {order.can_cancel && (
          <button type="button" className="btn btn-danger" disabled={cancelling} onClick={handleCancel}>
            {cancelling ? 'Cancelling...' : 'Cancel Order'}
          </button>
        )}
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="two-col">
        <div className="card" style={{ overflow: 'hidden' }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', fontWeight: 700 }}>
            Order Items
          </div>
          {(order.items || []).map((item) => (
            <div
              key={item.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 14,
                padding: 18,
                borderBottom: '1px solid var(--border)',
                flexWrap: 'wrap',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <img
                  src={item.image_url}
                  alt={item.title}
                  style={{ width: 64, height: 64, borderRadius: 8, objectFit: 'cover' }}
                />
                <div>
                  <div className="product-brand">{item.brand}</div>
                  <div style={{ fontWeight: 600 }}>{item.title}</div>
                  <div style={{ fontSize: '0.84rem', color: 'var(--muted)' }}>
                    Size {item.size} · {item.colour} · Qty {item.quantity} × {formatCurrency(item.price)}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <StatusBadge status={item.status} />
                <strong>{formatCurrency(item.subtotal)}</strong>
              </div>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="card" style={{ padding: 20 }}>
            <h3 style={{ marginBottom: 10 }}>Delivery Address</h3>
            <div style={{ fontWeight: 600 }}>{addr.full_name}</div>
            <div style={{ color: 'var(--muted)', fontSize: '0.92rem' }}>
              {addr.address}
              <br />
              {addr.city}, {addr.state} — {addr.pincode}
              <br />
              Phone: {addr.phone}
            </div>
          </div>

          <div className="card" style={{ padding: 20 }}>
            <h3 style={{ marginBottom: 10 }}>Packaging & Payment</h3>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <span style={{ color: 'var(--muted)' }}>Packaging</span>
              <strong>
                {order.packaging === 'DISCREET' ? 'Discreet Packaging' : 'Standard Packaging'}
              </strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <span style={{ color: 'var(--muted)' }}>Payment Method</span>
              <strong>{order.payment_method}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
              <span style={{ color: 'var(--muted)' }}>Payment Status</span>
              <strong style={{ color: order.is_paid ? '#15803d' : '#92400e' }}>
                {order.is_paid ? 'Paid' : 'Pending (Pay on Delivery)'}
              </strong>
            </div>
            <hr style={{ border: 'none', borderTop: '1px solid var(--border)', margin: '12px 0' }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.15rem', fontWeight: 700 }}>
              <span>Order Total</span>
              <span>{formatCurrency(order.total_amount)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
