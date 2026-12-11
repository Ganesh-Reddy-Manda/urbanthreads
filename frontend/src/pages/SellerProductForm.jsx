import React, { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ClipLoader } from 'react-spinners'
import { apiFetch, getErrorMessage } from '../api'

const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL']
const CATEGORIES = ['Men', 'Women', 'Footwear', 'Accessories', 'Kids']

export default function SellerProductForm() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()

  const [form, setForm] = useState({
    title: '',
    brand: 'UrbanThreads',
    size: 'M',
    colour: 'Black',
    category: 'Men',
    price: '',
    imageUrl: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=600&q=80',
    availability: 'In Stock',
    description: '',
    designer_note: '',
    is_designer: false,
  })
  const [loading, setLoading] = useState(isEdit)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!isEdit) return
    let ignore = false
    async function loadProduct() {
      setLoading(true)
      try {
        const res = await apiFetch(`/api/products/${id}/`)
        const data = await res.json().catch(() => ({}))
        if (!res.ok) {
          if (!ignore) setError(getErrorMessage(data, 'Could not load product.'))
          return
        }
        if (!ignore) {
          setForm({
            title: data.title || '',
            brand: data.brand || '',
            size: data.size || 'M',
            colour: data.colour || '',
            category: data.category || 'Men',
            price: String(data.price || ''),
            imageUrl: data.imageUrl || '',
            availability: data.availability || 'In Stock',
            description: data.description || '',
            designer_note: data.designer_note || '',
            is_designer: Boolean(data.is_designer),
          })
        }
      } catch {
        if (!ignore) setError('Unable to load product.')
      } finally {
        if (!ignore) setLoading(false)
      }
    }
    loadProduct()
    return () => {
      ignore = true
    }
  }, [id, isEdit])

  const updateField = (key, val) => {
    setForm((prev) => ({ ...prev, [key]: val }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)

    const payload = {
      ...form,
      designer_note: form.is_designer ? form.designer_note : '',
    }

    try {
      const res = await apiFetch(isEdit ? `/api/products/${id}/` : '/api/products/', {
        method: isEdit ? 'PATCH' : 'POST',
        body: JSON.stringify(payload),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setError(getErrorMessage(data, 'Could not save product.'))
        return
      }
      navigate('/seller/products')
    } catch {
      setError('Unable to reach server.')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="container page spinner-center">
        <ClipLoader size={34} color="#b4532a" />
      </div>
    )
  }

  return (
    <div className="container page">
      <div style={{ marginBottom: 14 }}>
        <Link to="/seller/products" style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>
          ← Back to My Products
        </Link>
      </div>

      <div className="card" style={{ padding: 28, maxWidth: 720 }}>
        <h1 style={{ marginBottom: 20 }}>{isEdit ? 'Edit Product' : 'Add New Product'}</h1>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <div className="form-group">
              <label className="form-label" htmlFor="p-title">Title</label>
              <input
                id="p-title"
                className="input"
                required
                value={form.title}
                onChange={(e) => updateField('title', e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="p-brand">Brand</label>
              <input
                id="p-brand"
                className="input"
                required
                value={form.brand}
                onChange={(e) => updateField('brand', e.target.value)}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 14 }}>
            <div className="form-group">
              <label className="form-label" htmlFor="p-category">Category</label>
              <select
                id="p-category"
                className="select"
                value={form.category}
                onChange={(e) => updateField('category', e.target.value)}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="p-size">Size</label>
              <select
                id="p-size"
                className="select"
                value={form.size}
                onChange={(e) => updateField('size', e.target.value)}
              >
                {SIZES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="p-colour">Colour</label>
              <input
                id="p-colour"
                className="input"
                required
                value={form.colour}
                onChange={(e) => updateField('colour', e.target.value)}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <div className="form-group">
              <label className="form-label" htmlFor="p-price">Price (INR)</label>
              <input
                id="p-price"
                className="input"
                type="number"
                step="0.01"
                min="1"
                required
                value={form.price}
                onChange={(e) => updateField('price', e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="p-avail">Availability</label>
              <select
                id="p-avail"
                className="select"
                value={form.availability}
                onChange={(e) => updateField('availability', e.target.value)}
              >
                <option value="In Stock">In Stock</option>
                <option value="Out of Stock">Out of Stock</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 90px', gap: 14, alignItems: 'end', marginBottom: 16 }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="p-img">Image URL</label>
              <input
                id="p-img"
                className="input"
                type="url"
                required
                value={form.imageUrl}
                onChange={(e) => updateField('imageUrl', e.target.value)}
              />
            </div>
            {form.imageUrl && (
              <img
                src={form.imageUrl}
                alt="Preview"
                style={{ width: 90, height: 90, borderRadius: 8, objectFit: 'cover', border: '1px solid var(--border)' }}
              />
            )}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="p-desc">Description</label>
            <textarea
              id="p-desc"
              className="textarea"
              rows={3}
              value={form.description}
              onChange={(e) => updateField('description', e.target.value)}
            />
          </div>

          <div className="form-group">
            <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', fontWeight: 600 }}>
              <input
                type="checkbox"
                checked={form.is_designer}
                onChange={(e) => updateField('is_designer', e.target.checked)}
              />
              Designer Line (Members-Only Shelf)
            </label>
          </div>

          {form.is_designer && (
            <div className="form-group">
              <label className="form-label" htmlFor="p-note">Designer Note</label>
              <textarea
                id="p-note"
                className="textarea"
                rows={2}
                placeholder="Atelier note shown on the product details page..."
                value={form.designer_note}
                onChange={(e) => updateField('designer_note', e.target.value)}
              />
            </div>
          )}

          <div style={{ display: 'flex', gap: 12 }}>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Saving...' : 'Save Product'}
            </button>
            <Link to="/seller/products" className="btn btn-outline">
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </div>
  )
}
