import React from 'react'
import { Link } from 'react-router-dom'
import { FiTrash2 } from 'react-icons/fi'
import { formatCurrency } from '../api'

export default function Cart({ cart, onUpdateQuantity, onRemoveItem }) {
  const { items, total_items, total_price } = cart

  if (!items || items.length === 0) {
    return (
      <div className="container page">
        <div className="card" style={{ padding: 48, textAlign: 'center', maxWidth: 520, margin: '40px auto' }}>
          <h2>Your Cart is Empty</h2>
          <p style={{ color: 'var(--muted)', marginBottom: 20 }}>
            Add pieces from the catalogue to start your order.
          </p>
          <Link to="/products" className="btn btn-primary">
            Explore Catalogue
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="container page">
      <h1 style={{ marginBottom: 24 }}>Shopping Cart ({total_items} items)</h1>

      <div className="two-col">
        <div className="card" style={{ overflow: 'hidden' }}>
          {items.map((item) => (
            <div
              key={item.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 16,
                padding: 18,
                borderBottom: '1px solid var(--border)',
                flexWrap: 'wrap',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, flex: 1, minWidth: 220 }}>
                <img
                  src={item.productImageUrl}
                  alt={item.title}
                  style={{ width: 72, height: 72, borderRadius: 8, objectFit: 'cover' }}
                />
                <div>
                  <div className="product-brand">{item.brand}</div>
                  <Link to={`/products/${item.productId}`} style={{ fontWeight: 600 }}>
                    {item.title}
                  </Link>
                  <div style={{ fontSize: '0.84rem', color: 'var(--muted)', marginTop: 2 }}>
                    Size {item.size} · {item.colour} · {formatCurrency(item.price)} each
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <div className="qty-stepper">
                  <button
                    type="button"
                    onClick={() =>
                      item.quantity > 1
                        ? onUpdateQuantity(item.id, item.quantity - 1)
                        : onRemoveItem(item.id)
                    }
                  >
                    -
                  </button>
                  <span>{item.quantity}</span>
                  <button
                    type="button"
                    onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
                  >
                    +
                  </button>
                </div>

                <div style={{ minWidth: 95, textAlign: 'right', fontWeight: 700 }}>
                  {formatCurrency(item.price * item.quantity)}
                </div>

                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={() => onRemoveItem(item.id)}
                  title="Remove item"
                >
                  <FiTrash2 /> Remove
                </button>
              </div>
            </div>
          ))}
        </div>

        <aside className="card" style={{ padding: 24 }}>
          <h3 style={{ marginBottom: 14 }}>Order Summary</h3>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
            <span style={{ color: 'var(--muted)' }}>Items ({total_items})</span>
            <span>{formatCurrency(total_price)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
            <span style={{ color: 'var(--muted)' }}>Shipping</span>
            <span style={{ color: '#15803d', fontWeight: 600 }}>Free</span>
          </div>
          <hr style={{ border: 'none', borderTop: '1px solid var(--border)', margin: '14px 0' }} />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.15rem', fontWeight: 700, marginBottom: 20 }}>
            <span>Total</span>
            <span>{formatCurrency(total_price)}</span>
          </div>
          <Link to="/checkout" className="btn btn-primary" style={{ width: '100%' }}>
            Proceed to Checkout
          </Link>
        </aside>
      </div>
    </div>
  )
}
