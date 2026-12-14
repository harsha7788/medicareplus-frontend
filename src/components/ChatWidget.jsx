import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'

const HELLO = { role: 'assistant', content: 'Hi! 👋 I can tell you about a medicine, check stock, or track your order. What do you need?', links: [] }

export default function ChatWidget() {
  const [open, setOpen] = useState(false)
  const [msgs, setMsgs] = useState([HELLO])
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const end = useRef(null)

  useEffect(() => { const el = end.current?.parentElement; el?.scrollTo({ top: el.scrollHeight, behavior: 'smooth' }) }, [msgs, open, busy])

  const send = async (e) => {
    e.preventDefault()
    const t = text.trim()
    if (!t || busy) return
    const next = [...msgs, { role: 'user', content: t }]
    setMsgs(next); setText(''); setBusy(true)
    try {
      // send only role + content, skip the greeting
      const payload = next.slice(1).map(({ role, content }) => ({ role, content }))
      const r = await api.chat(payload)
      setMsgs([...next, { role: 'assistant', content: r.reply, links: r.links || [] }])
    } catch (err) {
      setMsgs([...next, { role: 'assistant', content: err.message, links: [], error: true }])
    } finally { setBusy(false) }
  }

  return (
    <>
      {open && (
        <section className="chatbox" aria-label="Assistant">
          <header><b>🤖 MediCare Assistant</b><button onClick={() => setOpen(false)} aria-label="Close">✕</button></header>
          <div className="chat-body">
            {msgs.map((m, i) => (
              <div key={i} className={`bubble ${m.role === 'user' ? 'me' : 'bot'} ${m.error ? 'err' : ''}`}>
                {m.content}
                {m.links?.length > 0 && (
                  <div className="chips">
                    {m.links.map((l) => <Link key={l.to} to={l.to} onClick={() => setOpen(false)}>{l.label} →</Link>)}
                  </div>
                )}
              </div>
            ))}
            {busy && <div className="bubble bot typing"><i /><i /><i /></div>}
            <div ref={end} />
          </div>
          <form onSubmit={send}>
            <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Ask about a medicine or order…" maxLength={1000} />
            <button className="btn sm" disabled={busy || !text.trim()}>Send</button>
          </form>
        </section>
      )}
      <button className="fab" onClick={() => setOpen(!open)} aria-label="Open assistant">{open ? '✕' : '💬'}</button>
    </>
  )
}
