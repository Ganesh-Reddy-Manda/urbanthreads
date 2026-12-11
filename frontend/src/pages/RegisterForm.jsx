import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { apiFetch, getErrorMessage } from '../api'

export default function RegisterForm() {
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [userType, setUserType] = useState('customer')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setSubmitting(true)
    try {
      const response = await apiFetch('/api/users/register/', {
        method: 'POST',
        body: JSON.stringify({
          username,
          email,
          password,
          user_type: userType,
        }),
      })
      const data = await response.json().catch(() => ({}))
      if (!response.ok) {
        setError(getErrorMessage(data, 'Could not create account.'))
        return
      }
      navigate('/login', {
        state: { registeredMessage: data.message || 'Account created! Please sign in.' },
      })
    } catch {
      setError('Unable to reach the server. Please verify the backend is running.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="container page">
      <div className="card auth-wrap">
        <h1 style={{ marginBottom: 6 }}>Create Account</h1>
        <p style={{ color: 'var(--muted)', marginBottom: 20 }}>
          Join UrbanThreads as a shopper or open a seller studio.
        </p>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="reg-username">
              Username
            </label>
            <input
              id="reg-username"
              className="input"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="reg-email">
              Email (optional)
            </label>
            <input
              id="reg-email"
              className="input"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="reg-role">
              Account Type
            </label>
            <select
              id="reg-role"
              className="select"
              value={userType}
              onChange={(e) => setUserType(e.target.value)}
            >
              <option value="customer">Customer</option>
              <option value="seller">Seller</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="reg-password">
              Password
            </label>
            <input
              id="reg-password"
              className="input"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="reg-confirm">
              Confirm Password
            </label>
            <input
              id="reg-confirm"
              className="input"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              minLength={6}
            />
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={submitting}>
            {submitting ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <p style={{ marginTop: 18, fontSize: '0.9rem', color: 'var(--muted)', textAlign: 'center' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: 'var(--accent)', fontWeight: 600 }}>
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}
