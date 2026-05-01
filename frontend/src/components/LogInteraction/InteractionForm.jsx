import React, { useState, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { submitInteraction, resetForm, clearMessages } from '../../store/slices/interactionSlice'
import SentimentDisplay from './SentimentDisplay'
import AISuggestedFollowups from './AISuggestedFollowups'
import Toast from '../Toast'
import styles from './InteractionForm.module.css'

export default function InteractionForm() {
  const dispatch = useDispatch()
  const form = useSelector((s) => s.interaction.form)
  const loading = useSelector((s) => s.interaction.submitLoading)
  const error = useSelector((s) => s.interaction.error)
  const success = useSelector((s) => s.interaction.successMessage)
  const aiFollowups = useSelector((s) => s.interaction.aiSuggestedFollowups)
  const [toast, setToast] = useState(null)
  const [animKey, setAnimKey] = useState(0)

  const isEmpty = !form.hcp_name && !form.topics_discussed

  // re-trigger field animations whenever form gets new data
  useEffect(() => {
    if (!isEmpty) setAnimKey((k) => k + 1)
  }, [form.hcp_name, form.topics_discussed])

  useEffect(() => {
    if (success) { setToast({ message: success, type: 'success' }); dispatch(clearMessages()) }
    if (error)   { setToast({ message: error,   type: 'error'   }); dispatch(clearMessages()) }
  }, [success, error])

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!isEmpty) dispatch(submitInteraction(form))
  }

  return (
    <>
      <form className={styles.card} onSubmit={handleSubmit}>
        {/* ── header ── */}
        <div className={styles.cardHeader}>
          <div className={styles.cardHeaderLeft}>
            <div className={styles.cardIcon}>📋</div>
            <div>
              <h2 className={styles.cardTitle}>Interaction Details</h2>
              <p className={styles.cardSub}>Auto-populated by AI Assistant</p>
            </div>
          </div>
          <div className={styles.aiBadge}>
            <span className={styles.aiPulse} />
            AI CONTROLLED
          </div>
        </div>

        {/* ── empty state ── */}
        {isEmpty && (
          <div className={styles.emptyState}>
            <div className={styles.emptyOrb}>
              <div className={styles.emptyOrbInner}>💬</div>
            </div>
            <p className={styles.emptyTitle}>Waiting for AI input</p>
            <p className={styles.emptyHint}>
              Type a description in the <strong>AI Assistant</strong> on the right —
              e.g., <em>"Met Dr. Sharma today, discussed OncoBoost Phase III, positive sentiment, shared brochure."</em>
            </p>
            <div className={styles.emptyArrow}>→</div>
          </div>
        )}

        {/* ── populated fields ── */}
        {!isEmpty && (
          <div key={animKey}>
            <Section title="Basic Info" icon="👤">
              <div className={styles.row}>
                <Field label="HCP Name" value={form.hcp_name} highlight delay={0} />
                <Field label="Interaction Type" value={form.interaction_type} delay={50} />
              </div>
              <div className={styles.row}>
                <Field label="Date" value={form.interaction_date} icon="📅" delay={100} />
                <Field label="Time" value={form.interaction_time || '—'} icon="🕐" delay={150} />
              </div>
              <Field label="Attendees" value={form.attendees || '—'} delay={200} />
            </Section>

            <Section title="Discussion" icon="💬">
              <Field label="Topics Discussed" value={form.topics_discussed} multiline delay={0} />
            </Section>

            <Section title="Materials & Samples" icon="📦">
              <ListField label="Materials Shared" items={form.materials_shared} emptyText="None shared" delay={0} />
              <ListField
                label="Samples Distributed"
                items={form.samples_distributed}
                emptyText="None distributed"
                renderItem={(s) => `${s.name}${s.qty ? ` ×${s.qty}` : ''}`}
                delay={80}
              />
            </Section>

            <Section title="Assessment" icon="📊">
              <div className={styles.field} style={{ '--delay': '0ms' }}>
                <span className={styles.fieldLabel}>HCP Sentiment</span>
                <SentimentDisplay value={form.sentiment} />
              </div>
              <Field label="Outcomes" value={form.outcomes || '—'} multiline delay={80} />
              <Field label="Follow-up Actions" value={form.follow_up_actions || '—'} multiline delay={160} />
            </Section>

            {aiFollowups.length > 0 && (
              <div className={styles.followupsWrap}>
                <AISuggestedFollowups followups={aiFollowups} />
              </div>
            )}

            <div className={styles.actions}>
              <button type="button" className={styles.btnSecondary} onClick={() => dispatch(resetForm())}>
                🗑 Clear
              </button>
              <button type="submit" className={styles.btnPrimary} disabled={loading}>
                {loading
                  ? <><span className={styles.spinner} /> Saving...</>
                  : '💾 Save Interaction'}
              </button>
            </div>
          </div>
        )}
      </form>

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </>
  )
}

/* ── section wrapper ── */
function Section({ title, icon, children }) {
  return (
    <div className={styles.section}>
      <div className={styles.sectionHeader}>
        <span className={styles.sectionIcon}>{icon}</span>
        <h3 className={styles.sectionTitle}>{title}</h3>
      </div>
      <div className={styles.sectionBody}>{children}</div>
    </div>
  )
}

/* ── single field ── */
function Field({ label, value, multiline, highlight, icon, delay = 0 }) {
  return (
    <div className={styles.field} style={{ '--delay': `${delay}ms` }}>
      <span className={styles.fieldLabel}>{icon && <span>{icon} </span>}{label}</span>
      <div className={`${styles.fieldValue} ${highlight ? styles.highlight : ''} ${multiline ? styles.multiline : ''}`}>
        {value || '—'}
      </div>
    </div>
  )
}

/* ── list / tag field ── */
function ListField({ label, items, emptyText, renderItem, delay = 0 }) {
  const render = renderItem || ((i) => (typeof i === 'string' ? i : i.name))
  return (
    <div className={styles.field} style={{ '--delay': `${delay}ms` }}>
      <span className={styles.fieldLabel}>{label}</span>
      {!items || items.length === 0 ? (
        <span className={styles.emptyText}>{emptyText}</span>
      ) : (
        <div className={styles.tags}>
          {items.map((item, idx) => (
            <span key={idx} className={styles.tag}>{render(item)}</span>
          ))}
        </div>
      )}
    </div>
  )
}
