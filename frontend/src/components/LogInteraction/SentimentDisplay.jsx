import React from 'react'
import styles from './SentimentDisplay.module.css'

const MAP = {
  Positive: { icon: '😊', color: '#16a34a', bg: '#f0fdf4', border: '#86efac' },
  Neutral:  { icon: '😐', color: '#d97706', bg: '#fffbeb', border: '#fde68a' },
  Negative: { icon: '😞', color: '#dc2626', bg: '#fef2f2', border: '#fca5a5' },
}

export default function SentimentDisplay({ value }) {
  const opt = MAP[value] || MAP.Neutral
  return (
    <div className={styles.pill} style={{ color: opt.color, background: opt.bg, borderColor: opt.border }}>
      <span className={styles.emoji}>{opt.icon}</span>
      <span>{value || 'Neutral'}</span>
    </div>
  )
}
