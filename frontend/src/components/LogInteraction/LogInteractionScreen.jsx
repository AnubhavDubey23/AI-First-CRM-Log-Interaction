import React, { useState } from 'react'
import InteractionForm from './InteractionForm'
import ChatPanel from './ChatPanel'
import styles from './LogInteractionScreen.module.css'

export default function LogInteractionScreen() {
  const [activeTab, setActiveTab] = useState('chat')

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.headerLeft}>
          <div className={styles.logo}>
            <div className={styles.logoMark}>⚕</div>
            <div className={styles.logoText}>
              <span className={styles.logoMain}>AiCRM</span>
              <span className={styles.logoPowered}>powered by LangGraph</span>
            </div>
          </div>
          <div className={styles.divider} />
          <nav className={styles.breadcrumb}>
            <span className={styles.breadcrumbPart}>HCP Module</span>
            <span className={styles.breadcrumbSep}>›</span>
            <span className={styles.breadcrumbActive}>Log Interaction</span>
          </nav>
        </div>
        <div className={styles.headerRight}>
          <div className={styles.statusBar}>
            <span className={styles.statusDot} />
            <span className={styles.statusText}>Agent Online</span>
          </div>
          <div className={styles.userBadge}>
            <span className={styles.userAvatar}>A</span>
            <span>Field Rep</span>
          </div>
        </div>
      </header>

      <div className={styles.body}>
        <div className={styles.mobileTabs}>
          <button
            className={`${styles.mobileTab} ${activeTab === 'form' ? styles.mobileTabActive : ''}`}
            onClick={() => setActiveTab('form')}
          >
            📋 Form Preview
          </button>
          <button
            className={`${styles.mobileTab} ${activeTab === 'chat' ? styles.mobileTabActive : ''}`}
            onClick={() => setActiveTab('chat')}
          >
            🤖 AI Assistant
          </button>
        </div>

        <div className={styles.layout}>
          <div className={`${styles.formPane} ${activeTab === 'chat' ? styles.hiddenMobile : ''}`}>
            <InteractionForm />
          </div>
          <div className={`${styles.chatPane} ${activeTab === 'form' ? styles.hiddenMobile : ''}`}>
            <ChatPanel />
          </div>
        </div>
      </div>
    </div>
  )
}
