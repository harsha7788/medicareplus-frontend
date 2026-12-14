import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import { Empty, ErrorBox, Spinner, rupee } from '../components/ui'

const initials = (n) => n.replace(/^Dr\.?\s*/i, '').split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase()

export default function Doctors() {
  const [docs, setDocs] = useState(null)
  const [err, setErr] = useState('')
  const load = () => { setErr(''); api.doctors().then((r) => setDocs(r.doctors)).catch((e) => setErr(e.message)) }
  useEffect(load, [])

  return (
    <div className="page">
      <h1 className="page-title">Consult a doctor online</h1>
      <p className="muted">Chat with a doctor from the comfort of your home.</p>
      {err ? <ErrorBox retry={load}>{err}</ErrorBox> : !docs ? <Spinner /> : docs.length === 0 ? (
        <Empty icon="🩺" title="No doctors available yet">Please check back soon.</Empty>
      ) : (
        <div className="grid docs">
          {docs.map((d) => (
            <article className="card doc" key={d.id}>
              <div className="avatar">{d.avatar && d.avatar.length <= 4 ? d.avatar : initials(d.name)}<i className={d.online ? 'dot on' : 'dot'} /></div>
              <h3>{d.name}</h3>
              <p className="spec">{d.specialty}</p>
              <p className="muted sm">{d.experience} yrs experience · {d.languages}</p>
              <div className="row-between">
                <b>{rupee(d.fee)}</b>
                <span className={`tag ${d.online ? 'green' : 'grey'}`}>{d.online ? 'Online' : 'Offline'}</span>
              </div>
              {d.online ? <Link className="btn block" to={`/doctors/${d.id}`}>Start consultation</Link> : <button className="btn block" disabled>Currently offline</button>}
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
