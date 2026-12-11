import React from 'react'
import { Link } from 'react-router-dom'
import { FiArrowRight, FiAward, FiPackage, FiShield } from 'react-icons/fi'

const CATEGORIES = [
  { name: 'Men', desc: 'Tailored shirts, knitwear & outerwear' },
  { name: 'Women', desc: 'Fluid silhouettes, dresses & coats' },
  { name: 'Footwear', desc: 'Court sneakers, boots & loafers' },
  { name: 'Accessories', desc: 'Leather totes, scarves & watches' },
]

export default function Home({ user }) {
  return (
    <div className="container page">
      <section className="hero">
        <div>
          <div className="hero-eyebrow">Autumn / Winter Collection</div>
          <h1>Curated silhouettes built for the modern wardrobe.</h1>
          <p>
            Discover independent labels, small-batch tailoring, and our members-only
            Designer Line crafted from mulberry silk, cashmere, and Italian calfskin.
          </p>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <Link to="/products" className="btn btn-accent">
              Explore Catalogue <FiArrowRight />
            </Link>
            {!user && (
              <Link to="/login" className="btn btn-outline" style={{ background: 'transparent', color: '#fff', borderColor: 'rgba(255,255,255,0.3)' }}>
                Sign In for Designer Line
              </Link>
            )}
          </div>
        </div>

        <div className="hero-stats">
          <div className="hero-stat-box">
            <strong>54</strong>
            <span>Curated Pieces</span>
          </div>
          <div className="hero-stat-box">
            <strong>6</strong>
            <span>Designer Line Drops</span>
          </div>
          <div className="hero-stat-box">
            <strong>5</strong>
            <span>Boutique Labels</span>
          </div>
          <div className="hero-stat-box">
            <strong>2</strong>
            <span>Packaging Choices</span>
          </div>
        </div>
      </section>

      <h2 style={{ marginBottom: 16 }}>Shop by Category</h2>
      <div className="products-grid" style={{ marginBottom: 40 }}>
        {CATEGORIES.map((cat) => (
          <Link
            key={cat.name}
            to={`/products?category=${encodeURIComponent(cat.name)}`}
            className="card"
            style={{ padding: 22 }}
          >
            <h3 style={{ marginBottom: 6 }}>{cat.name}</h3>
            <p style={{ color: 'var(--muted)', fontSize: '0.9rem', margin: '0 0 12px' }}>
              {cat.desc}
            </p>
            <span style={{ color: 'var(--accent)', fontWeight: 600, fontSize: '0.88rem' }}>
              Browse {cat.name} →
            </span>
          </Link>
        ))}
      </div>

      <div className="products-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))' }}>
        <div className="card" style={{ padding: 22 }}>
          <FiAward size={22} color="var(--accent)" />
          <h3 style={{ marginTop: 10, marginBottom: 6 }}>Members-Only Designer Line</h3>
          <p style={{ color: 'var(--muted)', fontSize: '0.9rem', margin: 0 }}>
            Log in as a customer or seller to unlock our numbered Designer Line pieces and atelier notes.
          </p>
        </div>
        <div className="card" style={{ padding: 22 }}>
          <FiPackage size={22} color="var(--accent)" />
          <h3 style={{ marginTop: 10, marginBottom: 6 }}>Standard or Discreet Packaging</h3>
          <p style={{ color: 'var(--muted)', fontSize: '0.9rem', margin: 0 }}>
            Choose signature branded unboxing or plain discreet packaging at checkout.
          </p>
        </div>
        <div className="card" style={{ padding: 22 }}>
          <FiShield size={22} color="var(--accent)" />
          <h3 style={{ marginTop: 10, marginBottom: 6 }}>Direct Seller Fulfilment</h3>
          <p style={{ color: 'var(--muted)', fontSize: '0.9rem', margin: 0 }}>
            Every item ships directly from its boutique studio with live order-row tracking.
          </p>
        </div>
      </div>
    </div>
  )
}
