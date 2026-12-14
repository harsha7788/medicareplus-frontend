import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { api } from '../api'
import MedicineCard from '../components/MedicineCard'
import { CATEGORIES, Empty, ErrorBox, Spinner } from '../components/ui'

export default function Medicines() {
  const [params, setParams] = useSearchParams()
  const [meds, setMeds] = useState(null)
  const [err, setErr] = useState('')
  const [sort, setSort] = useState('name')
  const [onlyStock, setOnlyStock] = useState(false)
  const [rx, setRx] = useState('all')

  const q = params.get('q') || ''
  const category = params.get('category') || ''
  const set = (k, v) => { const p = new URLSearchParams(params); v ? p.set(k, v) : p.delete(k); setParams(p) }

  const load = () => { setErr(''); setMeds(null); api.medicines().then((r) => setMeds(r.medicines)).catch((e) => setErr(e.message)) }
  useEffect(load, [])

  const shown = useMemo(() => {
    if (!meds) return []
    const t = q.toLowerCase()
    let l = meds.filter((m) =>
      (!category || m.category === category) &&
      (!t || [m.name, m.generic, m.manufacturer].some((s) => s.toLowerCase().includes(t))) &&
      (!onlyStock || m.stock > 0) &&
      (rx === 'all' || (rx === 'rx') === m.rx))
    const by = { name: (a, b) => a.name.localeCompare(b.name), low: (a, b) => a.price - b.price, high: (a, b) => b.price - a.price }
    return l.sort(by[sort])
  }, [meds, q, category, onlyStock, rx, sort])

  return (
    <div className="page">
      <h1 className="page-title">Medicines</h1>
      <div className="filters">
        <input className="input" placeholder="Search name, generic or brand…" value={q} onChange={(e) => set('q', e.target.value)} />
        <select className="input" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort">
          <option value="name">Sort: Name A–Z</option>
          <option value="low">Price: Low to high</option>
          <option value="high">Price: High to low</option>
        </select>
        <select className="input" value={rx} onChange={(e) => setRx(e.target.value)} aria-label="Prescription">
          <option value="all">All types</option>
          <option value="otc">No prescription needed</option>
          <option value="rx">Prescription (Rx)</option>
        </select>
        <label className="check"><input type="checkbox" checked={onlyStock} onChange={(e) => setOnlyStock(e.target.checked)} /> In stock only</label>
      </div>

      <div className="pills">
        <button className={!category ? 'pill on' : 'pill'} onClick={() => set('category', '')}>All</button>
        {Object.entries(CATEGORIES).map(([k, c]) => (
          <button key={k} className={category === k ? 'pill on' : 'pill'} onClick={() => set('category', k)}>{c.icon} {c.label}</button>
        ))}
      </div>

      {err ? <ErrorBox retry={load}>{err}</ErrorBox> : !meds ? <Spinner /> : shown.length === 0 ? (
        <Empty icon="🔍" title="No medicines found">Try a different search or clear the filters.</Empty>
      ) : (
        <>
          <p className="muted sm">{shown.length} medicine{shown.length > 1 ? 's' : ''}</p>
          <div className="grid">{shown.map((m) => <MedicineCard key={m.id} m={m} />)}</div>
        </>
      )}
    </div>
  )
}
