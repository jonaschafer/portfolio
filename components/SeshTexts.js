'use client'

import { useState } from 'react'

// Ready-to-send texts for Sunday sesh. Edit if needed, tap Copy, paste into Messages.
export default function SeshTexts({ date, texts }) {
  return (
    <main className="ob" style={{ '--ob-bg': '#F2F2F2', '--ob-ink': '#130EA8' }}>
      <div className="ob-wrap">
        <h1 className="ob-title">Sunday sesh</h1>
        <p className="ob-statement">Sunday, {date}, 8am. Send these out.</p>
        {texts.map((t) => (
          <Text key={t.to} to={t.to} initial={t.text} />
        ))}
        <p className="ob-small" style={{ marginTop: 24 }}>
          <a href="/orbit">Back to Orbit</a>
        </p>
      </div>
    </main>
  )
}

function Text({ to, initial }) {
  const [text, setText] = useState(initial)
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      if (navigator.share) await navigator.share({ text }).catch(() => {})
    }
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }
  return (
    <article className="ob-card">
      <div className="ob-name">{to}</div>
      <textarea rows={2} value={text} onChange={(e) => setText(e.target.value)} />
      <div className="ob-row">
        <button className="ob-btn solid" onClick={copy}>
          {copied ? 'Copied' : 'Copy the text'}
        </button>
      </div>
    </article>
  )
}
