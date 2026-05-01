import React from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { updateField } from '../../store/slices/interactionSlice'
import styles from './SentimentSelector.module.css'

const OPTIONS = [
  { value: 'Positive', icon: '😊', color: '#16a34a' },
  { value: 'Neutral', icon: '😐', color: '#d97706' },
  { value: 'Negative', icon: '😞', color: '#dc2626' },
]

export default function SentimentSelector() {
  const dispatch = useDispatch()
  const sentiment = useSelector((s) => s.interaction.form.sentiment)

  return (
    <div className={styles.group}>
      {OPTIONS.map((opt) => (
        <label
          key={opt.value}
          className={`${styles.option} ${sentiment === opt.value ? styles.active : ''}`}
          style={sentiment === opt.value ? { '--accent': opt.color } : {}}
        >
          <input
            type="radio"
            name="sentiment"
            value={opt.value}
            checked={sentiment === opt.value}
            onChange={() => dispatch(updateField({ field: 'sentiment', value: opt.value }))}
            className={styles.radio}
          />
          <span className={styles.icon}>{opt.icon}</span>
          <span className={styles.label}>{opt.value}</span>
        </label>
      ))}
    </div>
  )
}
