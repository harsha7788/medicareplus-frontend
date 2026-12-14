import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api } from '../api'
import { ErrorBox, Spinner } from '../components/ui'

export default function DoctorChat() {
  const { id } = useParams()
  const [doc, setDoc] = useState(null)
  const [msgs, setMsgs] = useState(null)
  const [err, setErr] = useState('')
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const end = useRef(null)

  useEffect(() => {
    setErr(''); setMsgs(null)
    api.doctors().then((r) => setDoc(r.doctors.find((d) => d.id === id) || null)).catch(() => {})
    // start returns the history (and the greeting for a new chat)
    api.doctorStart(id).then((r) => setMsgs(r.messages)).catch((e) => setErr(e.message))
  }, [id])
  useEffect(() => { const el = end.current?.parentElement; el?.scrollTo({ top: el.scrollHeight, behavior: 'smooth' }) }, [msgs, busy])

  const send = async (e) => {
    e.preventDefault()
    const t = text.trim()
    if (!t || busy) return
    setBusy(true); setText('')
    setMsgs((m) => [...m, { id: 'tmp', from: 'user', text: t, time: new Date().toISOString() }])
    try { setMsgs((await api.doctorSend(id, t)).messages) }
    catch (e2) { setErr(e2.message); setMsgs((m) => m.filter((x) => x.id !== 'tmp')); setText(t) }
    finally { setBusy(false) }
  }

  if (err && !msgs) return <div className="page"><ErrorBox>{err}</ErrorBox><Link to="/doctors" className="link">← Back to doctors</Link></div>
  if (!msgs) return <div className="page"><Spinner /></div>

  return (
    <div className="page narrow">
      <div className="card consult">
        <header>
          <Link to="/doctors" className="link">←</Link>
          <div className="avatar sm-av">🩺</div>
          <div><b>{doc?.name || 'Doctor'}</b><p className="muted sm">{doc?.specialty} · <span className="green-t">● Online</span></p></div>
        </header>
        <div className="consult-body">
          {msgs.map((m) => (
            <div key={m.id} className={`bubble ${m.from === 'user' ? 'me' : 'bot'}`}>
              {m.text}
              <time>{new Date(m.time).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</time>
            </div>
          ))}
          {busy && <div className="bubble bot typing"><i /><i /><i /></div>}
          <div ref={end} />
        </div>
        {err && <div className="errbox m">⚠ {err}</div>}
        <form onSubmit={send}>
          <input className="input" value={text} onChange={(e) => setText(e.target.value)} placeholder="Describe your symptoms…" maxLength={2000} />
          <button className="btn" disabled={busy || !text.trim()}>Send</button>
        </form>
      </div>
      <p className="disclaimer">This chat is for general guidance only and is not an emergency service. In an emergency, call your local emergency number.</p>
    </div>
  )
}
