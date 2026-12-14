import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../api'
import MedicineCard from '../components/MedicineCard'
import { CATEGORIES, ErrorBox, Spinner } from '../components/ui'

export default function Home() {
  const [meds, setMeds] = useState(null)
  const [err, setErr] = useState('')
  const [q, setQ] = useState('')
  const nav = useNavigate()

  const load = () => { setErr(''); api.medicines().then((r) => setMeds(r.medicines)).catch((e) => setErr(e.message)) }
  useEffect(load, [])

  return (
    <>
      <section className="hero">
        <div className="hero-in">
          <div>
            <span className="eyebrow">Trusted online pharmacy</span>
            <h1>Your health, <span>delivered</span> to your door.</h1>
            <p>Order genuine medicines at the best prices, upload your prescription in seconds and talk to a doctor online.</p>
            <form className="hero-search" onSubmit={(e) => { e.preventDefault(); nav(`/medicines?q=${encodeURIComponent(q.trim())}`) }}>
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search for a medicine…" aria-label="Search" />
              <button className="btn">Search</button>
            </form>
            <ul className="perks">
              <li>✓ Free delivery above ₹499</li>
              <li>✓ Secure payments</li>
              <li>✓ Easy cancellation</li>
            </ul>
          </div>
          <div className="hero-art" aria-hidden="true">
            <div className="blob" />
            <span className="f1">💊</span><span className="f2">🩺</span><span className="f3">🧴</span><span className="f4">🍊</span>
          </div>
        </div>
      </section>

      <div className="page">
        <h2 className="sec-title">Shop by category</h2>
        <div className="cats">
          {Object.entries(CATEGORIES).map(([k, c]) => (
            <Link key={k} to={`/medicines?category=${k}`} className={`cat cat-${k}`}>
              <span>{c.icon}</span>{c.label}
            </Link>
          ))}
        </div>

        <div className="row-between">
          <h2 className="sec-title">Popular medicines</h2>
          <Link to="/medicines" className="link">View all →</Link>
        </div>
        {err ? <ErrorBox retry={load}>{err}</ErrorBox> : !meds ? <Spinner /> : meds.length === 0 ? (
          <p className="muted">No medicines have been added yet. Log in as admin and add some from the Admin page.</p>
        ) : (
          <div className="grid">{meds.slice(0, 8).map((m) => <MedicineCard key={m.id} m={m} />)}</div>
        )}

        <section className="promo">
          <div>
            <h3>Not feeling well? Talk to a doctor.</h3>
            <p>Chat with a certified doctor online, anytime, from your phone.</p>
          </div>
          <Link to="/doctors" className="btn light">Consult now</Link>
        </section>
      </div>
    </>
  )
}
