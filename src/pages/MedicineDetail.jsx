import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api } from '../api'
import { useCart, useToast } from '../store'
import { Qty, ErrorBox, Spinner, StockTag, catIcon, catLabel, discount, rupee } from '../components/ui'

export default function MedicineDetail() {
  const { id } = useParams()
  const [m, setM] = useState(null)
  const [err, setErr] = useState('')
  const [qty, setQty] = useState(1)
  const cart = useCart()
  const toast = useToast()
  const nav = useNavigate()

  useEffect(() => {
    setM(null); setErr(''); setQty(1)
    api.medicine(id).then((r) => setM(r.medicine)).catch((e) => setErr(e.message))
  }, [id])

  if (err) return <div className="page"><ErrorBox>{err}</ErrorBox><Link to="/medicines" className="link">← Back to medicines</Link></div>
  if (!m) return <div className="page"><Spinner /></div>
  const off = discount(m)

  return (
    <div className="page">
      <p className="crumbs"><Link to="/medicines">Medicines</Link> / <Link to={`/medicines?category=${m.category}`}>{catLabel(m.category)}</Link> / {m.name}</p>
      <div className="detail">
        <div className={`detail-art cat-${m.category}`}><span>{catIcon(m.category)}</span></div>
        <div>
          <div className="row gap">
            {m.rx && <span className="rx-pill">Rx · Prescription required</span>}
            <StockTag stock={m.stock} />
          </div>
          <h1>{m.name}</h1>
          <p className="muted">{m.generic} · {m.manufacturer} · {m.pack}</p>
          <div className="price big">
            <b>{rupee(m.price)}</b>
            {m.mrp > m.price && <><s>{rupee(m.mrp)}</s><em className="off">{off}% OFF</em></>}
          </div>
          <p className="muted sm">Inclusive of all taxes. Free delivery on orders above ₹499.</p>

          <div className="row gap buy">
            {m.stock > 0 && <Qty value={qty} onChange={setQty} max={Math.min(50, m.stock)} />}
            <button className="btn" disabled={m.stock <= 0} onClick={() => { cart.add(m, qty); toast(`${m.name} added to cart`) }}>Add to cart</button>
            <button className="btn ghost" disabled={m.stock <= 0} onClick={() => { cart.add(m, qty); nav('/cart') }}>Buy now</button>
          </div>
          {m.rx && <p className="note">📄 You'll be asked to upload a valid prescription at checkout.</p>}

          <h3>About this medicine</h3>
          <p>{m.description}</p>
          {m.uses?.length > 0 && <><h3>Common uses</h3><ul className="chips-list">{m.uses.map((u) => <li key={u}>{u}</li>)}</ul></>}
          {m.dosage && <><h3>Dosage</h3><p>{m.dosage}</p></>}
          {m.sideEffects?.length > 0 && <><h3>Possible side effects</h3><ul className="chips-list warn">{m.sideEffects.map((u) => <li key={u}>{u}</li>)}</ul></>}
          <p className="disclaimer">Always consult a doctor or pharmacist before use. This information is for guidance only.</p>
        </div>
      </div>
    </div>
  )
}
