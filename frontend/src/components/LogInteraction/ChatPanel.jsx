import React, { useState, useRef, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { sendMessage, addUserMessage, clearChat } from '../../store/slices/chatSlice'
import styles from './ChatPanel.module.css'

const QUICK_PROMPTS = [
  'Search for oncologists',
  'Show history for Dr. Sharma',
  'Suggest follow-ups for interaction 1',
]

export default function ChatPanel() {
  const dispatch = useDispatch()
  const messages = useSelector((s) => s.chat.messages)
  const loading = useSelector((s) => s.chat.loading)
  const [input, setInput] = useState('')
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  const send = (text) => {
    const msg = (text || input).trim()
    if (!msg || loading) return
    dispatch(addUserMessage(msg))
    dispatch(sendMessage(msg))
    setInput('')
  }

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      send()
    }
  }

  return (
    <div className={styles.panel}>
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <div className={styles.avatar}>🤖</div>
          <div>
            <div className={styles.title}>AI Assistant</div>
            <div className={styles.subtitle}>Log interaction via chat</div>
          </div>
        </div>
        <div className={styles.headerRight}>
          <div className={styles.onlinePill}>
            <span className={styles.onlineDot} />
            Online
          </div>
          <button
            className={styles.clearBtn}
            onClick={() => dispatch(clearChat())}
            title="Clear chat"
          >
            ✕
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className={styles.messages}>
        {messages.map((msg, i) => (
          <div
            key={i}
            className={`${styles.bubble} ${msg.role === 'user' ? styles.user : styles.assistant}`}
          >
            {msg.role === 'assistant' && <div className={styles.botAvatar}>🤖</div>}
            <span className={styles.text}>{msg.content}</span>
          </div>
        ))}
        {loading && (
          <div className={`${styles.bubble} ${styles.assistant}`}>
            <div className={styles.botAvatar}>🤖</div>
            <span className={styles.typing}>
              <span /><span /><span />
            </span>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Quick prompts */}
      <div className={styles.quickPrompts}>
        {QUICK_PROMPTS.map((p) => (
          <button
            key={p}
            className={styles.quickBtn}
            onClick={() => send(p)}
            disabled={loading}
          >
            {p}
          </button>
        ))}
      </div>

      {/* Input */}
      <div className={styles.inputRow}>
        <textarea
          className={styles.input}
          placeholder="Describe interaction..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKey}
          rows={2}
          disabled={loading}
        />
        <button className={styles.sendBtn} onClick={() => send()} disabled={loading || !input.trim()}>
          Log
        </button>
      </div>
    </div>
  )
}
