import React from 'react'
import styles from './AISuggestedFollowups.module.css'

export default function AISuggestedFollowups({ followups }) {
  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <span className={styles.sparkle}>✨</span>
        <span className={styles.title}>AI Suggested Follow-ups</span>
      </div>
      <ul className={styles.list}>
        {followups.map((item, i) => (
          <li key={i} className={styles.item}>
            <span className={styles.arrow}>→</span>
            {item}
          </li>
        ))}
      </ul>
    </div>
  )
}
