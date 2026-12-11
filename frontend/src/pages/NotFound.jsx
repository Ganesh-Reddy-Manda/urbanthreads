import React from 'react'
import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="container page">
      <div className="card" style={{ padding: 48, textAlign: 'center', maxWidth: 500, margin: '40px auto' }}>
        <h1 style={{ fontSize: '3rem', marginBottom: 8 }}>404</h1>
        <h2>Page Not Found</h2>
        <p style={{ color: 'var(--muted)', marginBottom: 24 }}>
          The rack you are looking for does not exist in our boutique.
        </p>
        <Link to="/products" className="btn btn-primary">
          Browse Catalogue
        </Link>
      </div>
    </div>
  )
}
