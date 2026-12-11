import React from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { ClipLoader } from 'react-spinners'
import { getAccessToken } from '../api'

export default function ProtectedRoute({ user, authChecked, requireSeller = false, children }) {
  const location = useLocation()
  const hasToken = getAccessToken() !== undefined

  if (!hasToken) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />
  }

  if (!authChecked) {
    return (
      <div className="container page spinner-center">
        <ClipLoader size={34} color="#b4532a" />
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />
  }

  if (requireSeller && user.user_type !== 'seller') {
    return (
      <div className="container page">
        <div className="card" style={{ padding: 28, maxWidth: 520, margin: '40px auto' }}>
          <h2>Seller Access Required</h2>
          <p style={{ color: 'var(--muted)' }}>
            This screen is restricted to seller accounts. Your account ({user.username}) is a{' '}
            <strong>{user.user_type}</strong>.
          </p>
        </div>
      </div>
    )
  }

  return children
}
