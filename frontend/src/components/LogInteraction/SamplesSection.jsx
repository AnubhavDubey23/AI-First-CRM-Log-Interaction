import React, { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { updateField } from '../../store/slices/interactionSlice'
import styles from './CatalogSection.module.css'

export default function SamplesSection() {
  const dispatch = useDispatch()
  const samples = useSelector((s) => s.interaction.samples)
  const selected = useSelector((s) => s.interaction.form.samples_distributed)
  const [showPicker, setShowPicker] = useState(false)

  const toggle = (sample) => {
    const exists = selected.find((s) => s.id === sample.id)
    const updated = exists
      ? selected.filter((s) => s.id !== sample.id)
      : [...selected, { ...sample, qty: 1 }]
    dispatch(updateField({ field: 'samples_distributed', value: updated }))
  }

  const updateQty = (id, qty) => {
    const updated = selected.map((s) => (s.id === id ? { ...s, qty: Number(qty) } : s))
    dispatch(updateField({ field: 'samples_distributed', value: updated }))
  }

  const remove = (id) =>
    dispatch(updateField({ field: 'samples_distributed', value: selected.filter((s) => s.id !== id) }))

  return (
    <div className={styles.section}>
      <div className={styles.header}>
        <span className={styles.label}>Samples Distributed</span>
        <button type="button" className={styles.addBtn} onClick={() => setShowPicker((p) => !p)}>
          ＋ Add Sample
        </button>
      </div>

      {selected.length === 0 && <p className={styles.empty}>No samples added</p>}
      <div className={styles.sampleList}>
        {selected.map((s) => (
          <div key={s.id} className={styles.sampleRow}>
            <span className={styles.sampleName}>{s.name}</span>
            <span className={styles.dosage}>{s.dosage}</span>
            <input
              type="number"
              className={styles.qtyInput}
              value={s.qty}
              min={1}
              onChange={(e) => updateQty(s.id, e.target.value)}
            />
            <button type="button" className={styles.removeTag} onClick={() => remove(s.id)}>×</button>
          </div>
        ))}
      </div>

      {showPicker && (
        <div className={styles.picker}>
          <ul className={styles.pickerList}>
            {samples.map((s) => (
              <li
                key={s.id}
                className={`${styles.pickerItem} ${selected.find((sel) => sel.id === s.id) ? styles.selected : ''}`}
                onClick={() => toggle(s)}
              >
                <span className={styles.check}>{selected.find((sel) => sel.id === s.id) ? '✓' : ''}</span>
                {s.name} <span className={styles.dosage}>({s.dosage})</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
