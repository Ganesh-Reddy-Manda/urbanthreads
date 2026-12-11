import React from 'react'

export default function StatusBadge({ status }) {
  const safe = (status || 'placed').toLowerCase()
  return <span className={`status-badge status-${safe}`}>{safe}</span>
}
