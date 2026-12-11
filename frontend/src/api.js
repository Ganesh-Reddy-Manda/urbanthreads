import Cookies from 'js-cookie'

export const BASE_URL = import.meta.env.VITE_API_BASE_URL
export const apiUrl = (path) => `${BASE_URL}${path}`

const ACCESS_TOKEN_KEY = 'jwt_token'
const REFRESH_TOKEN_KEY = 'refresh_token'

export const getAccessToken = () => Cookies.get(ACCESS_TOKEN_KEY)
export const getRefreshToken = () => Cookies.get(REFRESH_TOKEN_KEY)

export const saveTokens = ({ access, refresh }) => {
  Cookies.set(ACCESS_TOKEN_KEY, access, { expires: 30 })
  Cookies.set(REFRESH_TOKEN_KEY, refresh, { expires: 30 })
}

export const clearTokens = () => {
  Cookies.remove(ACCESS_TOKEN_KEY)
  Cookies.remove(REFRESH_TOKEN_KEY)
}

export const apiFetch = (path, options = {}) => {
  const token = getAccessToken()
  const headers = {
    ...(options.body !== undefined ? { 'Content-Type': 'application/json' } : {}),
    ...(options.headers || {}),
  }

  if (token !== undefined) {
    headers.Authorization = `Bearer ${token}`
  }

  return fetch(apiUrl(path), {
    ...options,
    headers,
  })
}

export function getErrorMessage(data, fallback = 'Something went wrong. Please try again.') {
  if (!data) return fallback
  if (typeof data === 'string') return data
  if (typeof data.detail === 'string') return data.detail
  if (typeof data.message === 'string') return data.message

  const firstKey = Object.keys(data)[0]
  if (firstKey) {
    const val = data[firstKey]
    if (Array.isArray(val) && val.length > 0) {
      return `${firstKey}: ${val[0]}`
    }
    if (typeof val === 'string') {
      return `${firstKey}: ${val}`
    }
  }
  return fallback
}

export function formatCurrency(value) {
  const num = Number(value)
  if (Number.isNaN(num)) return '₹0.00'
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(num)
}

export function formatProduct(item) {
  return {
    ...item,
    price: Number(item.price),
    rating: Number(item.rating),
    total_reviews: Number(item.total_reviews || 0),
  }
}
