import React, { useState, useRef, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { searchHCPs, clearSearch } from '../../store/slices/hcpSlice'
import { updateField } from '../../store/slices/interactionSlice'
import styles from './HCPSearch.module.css'

export default function HCPSearch() {
  const dispatch = useDispatch()
  const form = useSelector((s) => s.interaction.form)
  const searchResults = useSelector((s) => s.hcp.searchResults)
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const handleChange = (e) => {
    const val = e.target.value
    dispatch(updateField({ field: 'hcp_name', value: val }))
    if (val.length >= 2) {
      dispatch(searchHCPs(val))
      setOpen(true)
    } else {
      dispatch(clearSearch())
      setOpen(false)
    }
  }

  const selectHCP = (hcp) => {
    dispatch(updateField({ field: 'hcp_name', value: hcp.name }))
    dispatch(updateField({ field: 'hcp_id', value: hcp.id }))
    dispatch(clearSearch())
    setOpen(false)
  }

  return (
    <div className={styles.wrapper} ref={ref}>
      <input
        type="text"
        className={styles.input}
        placeholder="Search or select HCP..."
        value={form.hcp_name}
        onChange={handleChange}
        onFocus={() => searchResults.length > 0 && setOpen(true)}
      />
      {open && searchResults.length > 0 && (
        <ul className={styles.dropdown}>
          {searchResults.map((hcp) => (
            <li
              key={hcp.id}
              className={styles.item}
              onMouseDown={() => selectHCP(hcp)}
            >
              <span className={styles.name}>{hcp.name}</span>
              <span className={styles.meta}>{hcp.specialty} · {hcp.territory}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
