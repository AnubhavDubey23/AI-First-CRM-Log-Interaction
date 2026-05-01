import React, { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { updateField } from '../../store/slices/interactionSlice'
import styles from './CatalogSection.module.css'

export default function MaterialsSection() {
  const dispatch = useDispatch()
  const materials = useSelector((s) => s.interaction.materials)
  const selected = useSelector((s) => s.interaction.form.materials_shared)
  const [search, setSearch] = useState('')
  const [showPicker, setShowPicker] = useState(false)

  const filtered = materials.filter((m) =>
    m.name.toLowerCase().includes(search.toLowerCase())
  )

  const toggle = (mat) => {
    const exists = selected.find((s) => s.id === mat.id)
    const updated = exists ? selected.filter((s) => s.id !== mat.id) : [...selected, mat]
    dispatch(updateField({ field: 'materials_shared', value: updated }))
  }

  const remove = (id) =>
    dispatch(updateField({ field: 'materials_shared', value: selected.filter((s) => s.id !== id) }))

  return (
    <div className={styles.section}>
      <div className={styles.header}>
        <span className={styles.label}>Materials Shared</span>
        <button type="button" className={styles.addBtn} onClick={() => setShowPicker((p) => !p)}>
          🔍 Search/Add
        </button>
      </div>

      {selected.length === 0 && <p className={styles.empty}>No materials added</p>}
      <div className={styles.tags}>
        {selected.map((m) => (
          <span key={m.id} className={styles.tag}>
            {m.name}
            <button type="button" className={styles.removeTag} onClick={() => remove(m.id)}>×</button>
          </span>
        ))}
      </div>

      {showPicker && (
        <div className={styles.picker}>
          <input
            className={styles.pickerInput}
            placeholder="Search materials..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            autoFocus
          />
          <ul className={styles.pickerList}>
            {filtered.map((m) => (
              <li
                key={m.id}
                className={`${styles.pickerItem} ${selected.find((s) => s.id === m.id) ? styles.selected : ''}`}
                onClick={() => toggle(m)}
              >
                <span className={styles.check}>{selected.find((s) => s.id === m.id) ? '✓' : ''}</span>
                {m.name}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
