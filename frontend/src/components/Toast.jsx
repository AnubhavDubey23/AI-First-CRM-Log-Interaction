import React, { useEffect, useState } from 'react'
import styles from './Toast.module.css'

export default function Toast({ message, type = 'success', onClose }) {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    setVisible(true)
    const t = setTimeout(() => { setVisible(false); setTimeout(onClose, 300) }, 3500)
    return () => clearTimeout(t)
  }, [])

  const icons = { success: '✓', error: '✕', info: 'ℹ' }

  return (
    <div className={`${styles.toast} ${styles[type]} ${visible ? styles.show : styles.hide}`}>
      <span className={styles.icon}>{icons[type]}</span>
      <span className={styles.msg}>{message}</span>
    </div>
  )
}
