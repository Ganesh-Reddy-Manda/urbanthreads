import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ClipLoader } from 'react-spinners'
import { apiFetch, formatCurrency, getErrorMessage } from '../api'
import StatusBadge from '../components/StatusBadge'

export default function SellerDashboard() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let ignore = false
    async function loadDashboard() {
      setLoading(true)
      try {
        const res = await apiFetch('/api/seller/dashboard/')
        const body = await res.json().catch(() => ({}))
        if (!res.ok) {
          if (!ignore) setError(getErrorMessage(body, 'Could not load dashboard.'))
          return
        }
        if (!ignore) setData(body)
      } catch {
        if (!ignore) setError('Unable to reach server.')
      } finally {
        if (!ignore) setLoading(false)
      }
    }
    loadDashboard()
    return () => {
      ignore = true
    }
  }, [])

  if (loading) {
    return (
      <div className="container page spinner-center">
        <ClipLoader size={34} color="#b4532a" />
      </div>
    )
  }

  if (error || !data) {
    return (
      <div className="container page">
        <div className="alert alert-error">{error || 'Dashboard unavailable.'}</div>
      </div>
    )
  }

  const { cards, still_to_ship, last_7_days, top_products, items_by_status } = data
  const maxRevenue = Math.max(1, ...last_7_days.map((d) => Number(d.revenue || 0)))

  return (
    <div className="container page">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 24 }}>
        <div>
          <h1 style={{ margin: 0 }}>Seller Dashboard</h1>
          <p style={{ color: 'var(--muted)', margin: '4px 0 0' }}>
            Sales performance, fulfilment queue, and catalogue overview.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <Link to="/seller/products/new" className="btn btn-primary btn-sm">
            + Add Product
          </Link>
          <Link to="/seller/orders" className="btn btn-outline btn-sm">
            Manage Orders
          </Link>
        </div>
      </div>

      {/* 4 Metric Cards */}
      <div className="stats-grid">
        <div className="card stat-card">
          <div className="stat-label">Total Revenue</div>
          <div className="stat-value">{formatCurrency(cards.total_revenue)}</div>
        </div>
        <div className="card stat-card">
          <div className="stat-label">Total Orders</div>
          <div className="stat-value">{cards.total_orders}</div>
        </div>
        <div className="card stat-card">
          <div className="stat-label">My Products</div>
          <div className="stat-value">{cards.total_products}</div>
        </div>
        <div className="card stat-card">
          <div className="stat-label">Still to Ship</div>
          <div className="stat-value" style={{ color: 'var(--accent)' }}>
            {cards.pending_to_ship}
          </div>
        </div>
      </div>

      {/* Still to Ship Strip */}
      <div
        className="card"
        style={{
          padding: 18,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 14,
          background: cards.pending_to_ship > 0 ? '#fffbeb' : 'var(--surface)',
          borderColor: cards.pending_to_ship > 0 ? '#fde68a' : 'var(--border)',
        }}
      >
        <div>
          <strong>Still to Ship: {cards.pending_to_ship} item(s)</strong>
          <div style={{ fontSize: '0.88rem', color: 'var(--muted)' }}>
            {still_to_ship.length > 0
              ? `Next up: ${still_to_ship
                  .slice(0, 3)
                  .map((i) => `${i.title} (${i.order_number})`)
                  .join(' · ')}`
              : 'All caught up — no items waiting in placed status.'}
          </div>
        </div>
        <Link to="/seller/orders" className="btn btn-primary btn-sm">
          Go to Seller Orders →
        </Link>
      </div>

      <div className="dashboard-panels">
        {/* 7-Day Bar Chart */}
        <div className="card" style={{ padding: 22 }}>
          <h3 style={{ marginBottom: 4 }}>Revenue — Last 7 Days</h3>
          <p style={{ color: 'var(--muted)', fontSize: '0.85rem', margin: 0 }}>
            Daily sales across all seven days, including days with zero orders.
          </p>
          <div className="chart-bars">
            {last_7_days.map((day) => {
              const rev = Number(day.revenue || 0)
              const pct = rev > 0 ? Math.max(8, Math.round((rev / maxRevenue) * 100)) : 0
              return (
                <div key={day.date} className="chart-col" title={`${day.date}: ${formatCurrency(rev)}`}>
                  <div className="chart-val">{rev > 0 ? `₹${Math.round(rev)}` : '₹0'}</div>
                  <div className="chart-bar-track">
                    <div
                      className="chart-bar-fill"
                      style={{
                        height: `${pct}%`,
                        opacity: rev > 0 ? 1 : 0.2,
                      }}
                    />
                  </div>
                  <div className="chart-label">{day.label}</div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Items by Status */}
        <div className="card" style={{ padding: 22 }}>
          <h3 style={{ marginBottom: 14 }}>Items by Status</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {['placed', 'shipped', 'delivered', 'cancelled'].map((st) => (
              <div
                key={st}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '10px 14px',
                  borderRadius: 8,
                  background: 'var(--surface-alt)',
                }}
              >
                <StatusBadge status={st} />
                <strong style={{ fontSize: '1.1rem' }}>{items_by_status[st] || 0}</strong>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Top Products */}
      <div className="card" style={{ padding: 22, marginTop: 20 }}>
        <h3 style={{ marginBottom: 14 }}>Top Selling Products</h3>
        {top_products.length === 0 ? (
          <p style={{ color: 'var(--muted)', margin: 0 }}>No completed sales yet.</p>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Brand</th>
                  <th>Units Sold</th>
                  <th>Revenue</th>
                </tr>
              </thead>
              <tbody>
                {top_products.map((prod) => (
                  <tr key={`${prod.title}-${prod.brand}`}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <img
                          src={prod.image_url}
                          alt={prod.title}
                          style={{ width: 38, height: 38, borderRadius: 6, objectFit: 'cover' }}
                        />
                        <strong>{prod.title}</strong>
                      </div>
                    </td>
                    <td>{prod.brand}</td>
                    <td>{prod.units_sold}</td>
                    <td>{formatCurrency(prod.revenue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
