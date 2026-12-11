import React, { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { apiFetch, getErrorMessage, saveTokens } from '../api'

export default function LoginForm({ onLoginSuccess }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const navigate = useNavigate()
  const location = useLocation()
  const registeredMessage = location.state?.registeredMessage || ''

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const response = await apiFetch('/api/users/login/', {
        method: 'POST',
        body: JSON.stringify({ username, password }),
      })
      const data = await response.json().catch(() => ({}))
      if (!response.ok) {
        setError(getErrorMessage(data, 'Invalid username or password.'))
        return
      }
      saveTokens({ access: data.access, refresh: data.refresh })
      const loggedInUser = await onLoginSuccess()
      const defaultDest = loggedInUser?.user_type === 'seller' ? '/seller' : '/products'
      const dest = location.state?.from || defaultDest
      navigate(dest, { replace: true })
    } catch {
      setError('Unable to reach the server. Please verify the backend is running.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="container page">
      <div className="card auth-wrap">
        <h1 style={{ marginBottom: 6 }}>Welcome Back</h1>
        <p style={{ color: 'var(--muted)', marginBottom: 20 }}>
          Sign in to unlock the Designer Line, cart, and order tracking.
        </p>

        {registeredMessage && <div className="alert alert-success">{registeredMessage}</div>}
        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit} autoComplete="off">
          <div className="form-group">
            <label className="form-label" htmlFor="login-username">
              Username
            </label>
            <input
              id="login-username"
              className="input"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              autoComplete="off"
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="login-password">
              Password
            </label>
            <input
              id="login-password"
              className="input"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="new-password"
            />
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={submitting}>
            {submitting ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <p style={{ marginTop: 18, fontSize: '0.9rem', color: 'var(--muted)', textAlign: 'center' }}>
          New to UrbanThreads?{' '}
          <Link to="/register" style={{ color: 'var(--accent)', fontWeight: 600 }}>
            Create an account
          </Link>
        </p>
      </div>
    </div>
  )
}
