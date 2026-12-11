import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { apiFetch, formatCurrency, getErrorMessage } from '../api'

export default function Checkout({ cart, onOrderPlaced }) {
  const navigate = useNavigate()
  const [address, setAddress] = useState({
    full_name: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
  })
  const [paymentMethod, setPaymentMethod] = useState('COD')
  const [packaging, setPackaging] = useState('STANDARD')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const updateField = (key, value) => {
    setAddress((prev) => ({ ...prev, [key]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const response = await apiFetch('/api/orders/', {
        method: 'POST',
        body: JSON.stringify({
          payment_method: paymentMethod,
          packaging,
          address,
        }),
      })
      const data = await response.json().catch(() => ({}))
      if (!response.ok) {
        setError(getErrorMessage(data, 'Could not place order.'))
        return
      }
      await onOrderPlaced()
      navigate(`/orders/${data.id}`)
    } catch {
      setError('Unable to reach server to place order.')
    } finally {
      setSubmitting(false)
    }
  }

  if (!cart.items || cart.items.length === 0) {
    return (
      <div className="container page">
        <div className="card" style={{ padding: 40, textAlign: 'center', maxWidth: 500, margin: '40px auto' }}>
          <h2>Nothing to Check Out</h2>
          <p style={{ color: 'var(--muted)', marginBottom: 20 }}>
            Your cart is currently empty.
          </p>
          <Link to="/products" className="btn btn-primary">
            Back to Shop
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="container page">
      <h1 style={{ marginBottom: 24 }}>Checkout</h1>

      {error && <div className="alert alert-error">{error}</div>}

      <form onSubmit={handleSubmit} className="two-col">
        <div className="card" style={{ padding: 24 }}>
          <h3 style={{ marginBottom: 16 }}>Shipping Address</h3>

          <div className="form-group">
            <label className="form-label" htmlFor="addr-name">Full Name</label>
            <input
              id="addr-name"
              className="input"
              placeholder="Priya R"
              required
              value={address.full_name}
              onChange={(e) => updateField('full_name', e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="addr-phone">Phone</label>
            <input
              id="addr-phone"
              className="input"
              placeholder="9876543210"
              required
              value={address.phone}
              onChange={(e) => updateField('phone', e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="addr-line">Street Address</label>
            <input
              id="addr-line"
              className="input"
              placeholder="12 Park Street"
              required
              value={address.address}
              onChange={(e) => updateField('address', e.target.value)}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
            <div className="form-group">
              <label className="form-label" htmlFor="addr-city">City</label>
              <input
                id="addr-city"
                className="input"
                placeholder="Hyderabad"
                required
                value={address.city}
                onChange={(e) => updateField('city', e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="addr-state">State</label>
              <input
                id="addr-state"
                className="input"
                placeholder="Telangana"
                required
                value={address.state}
                onChange={(e) => updateField('state', e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="addr-pin">Pincode</label>
              <input
                id="addr-pin"
                className="input"
                placeholder="500001"
                required
                value={address.pincode}
                onChange={(e) => updateField('pincode', e.target.value)}
              />
            </div>
          </div>

          <h3 style={{ margin: '18px 0 12px' }}>Packaging Preference</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 18 }}>
            <label
              className="card"
              style={{
                padding: 14,
                cursor: 'pointer',
                borderColor: packaging === 'STANDARD' ? 'var(--accent)' : 'var(--border)',
                background: packaging === 'STANDARD' ? 'var(--accent-soft)' : 'var(--surface)',
              }}
            >
              <input
                type="radio"
                name="packaging"
                value="STANDARD"
                checked={packaging === 'STANDARD'}
                onChange={(e) => setPackaging(e.target.value)}
                style={{ marginRight: 8 }}
              />
              <strong>Standard Packaging</strong>
              <div style={{ fontSize: '0.82rem', color: 'var(--muted)', marginTop: 4 }}>
                Signature UrbanThreads garment box.
              </div>
            </label>

            <label
              className="card"
              style={{
                padding: 14,
                cursor: 'pointer',
                borderColor: packaging === 'DISCREET' ? 'var(--accent)' : 'var(--border)',
                background: packaging === 'DISCREET' ? 'var(--accent-soft)' : 'var(--surface)',
              }}
            >
              <input
                type="radio"
                name="packaging"
                value="DISCREET"
                checked={packaging === 'DISCREET'}
                onChange={(e) => setPackaging(e.target.value)}
                style={{ marginRight: 8 }}
              />
              <strong>Discreet Packaging</strong>
              <div style={{ fontSize: '0.82rem', color: 'var(--muted)', marginTop: 4 }}>
                Plain unbranded parcel with no exterior logos.
              </div>
            </label>
          </div>

          <h3 style={{ margin: '18px 0 12px' }}>Payment Method</h3>
          <div style={{ display: 'flex', gap: 14 }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
              <input
                type="radio"
                name="payment_method"
                value="COD"
                checked={paymentMethod === 'COD'}
                onChange={(e) => setPaymentMethod(e.target.value)}
              />
              Cash on Delivery (COD)
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
              <input
                type="radio"
                name="payment_method"
                value="CARD"
                checked={paymentMethod === 'CARD'}
                onChange={(e) => setPaymentMethod(e.target.value)}
              />
              Card (Instant Paid)
            </label>
          </div>
        </div>

        <aside className="card" style={{ padding: 24 }}>
          <h3 style={{ marginBottom: 14 }}>In Your Cart</h3>
          {cart.items.map((item) => (
            <div
              key={item.id}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                gap: 10,
                padding: '10px 0',
                borderBottom: '1px solid var(--border)',
                fontSize: '0.9rem',
              }}
            >
              <div>
                <div style={{ fontWeight: 600 }}>{item.title}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>
                  Qty {item.quantity} · {item.size} · {item.colour}
                </div>
              </div>
              <div style={{ fontWeight: 600 }}>{formatCurrency(item.price * item.quantity)}</div>
            </div>
          ))}

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: '1.15rem',
              fontWeight: 700,
              margin: '18px 0',
            }}
          >
            <span>Total</span>
            <span>{formatCurrency(cart.total_price)}</span>
          </div>

          <button type="submit" className="btn btn-accent" style={{ width: '100%' }} disabled={submitting}>
            {submitting ? 'Placing Order...' : 'Place Order'}
          </button>
        </aside>
      </form>
    </div>
  )
}
