import { useCallback, useEffect, useMemo, useState } from 'react'
import { api } from '../api'
import { useToast } from '../store'
import { CATEGORIES, Empty, ErrorBox, Spinner, rupee } from '../components/ui'
import { OrderCard } from './Orders'

const BLANK = { name: '', generic: '', category: 'pain', manufacturer: '', pack: '', price: '', mrp: '', stock: '', rx: false, description: '', uses: '', dosage: '', sideEffects: '' }

function OrdersTab() {
  const [orders, setOrders] = useState(null)
  const [err, setErr] = useState('')
  const [filter, setFilter] = useState('open')
  const load = useCallback(() => { setErr(''); api.allOrders().then((r) => setOrders(r.orders)).catch((e) => setErr(e.message)) }, [])
  useEffect(load, [load])
  const replace = (n) => n ? setOrders((l) => l.map((o) => (o.id === n.id ? n : o))) : load()

  if (err) return <ErrorBox retry={load}>{err}</ErrorBox>
  if (!orders) return <Spinner />
  const shown = orders.filter((o) => filter === 'all' || (filter === 'open' ? !o.cancelled && o.status < 4 : filter === 'done' ? o.status === 4 && !o.cancelled : o.cancelled))
  const revenue = orders.filter((o) => !o.cancelled).reduce((s, o) => s + o.totals.total, 0)

  return (
    <>
      <div className="stats">
        <div className="card stat"><small>Total orders</small><b>{orders.length}</b></div>
        <div className="card stat"><small>Open orders</small><b>{orders.filter((o) => !o.cancelled && o.status < 4).length}</b></div>
        <div className="card stat"><small>Delivered</small><b>{orders.filter((o) => o.status === 4 && !o.cancelled).length}</b></div>
        <div className="card stat"><small>Revenue (excl. cancelled)</small><b>{rupee(revenue)}</b></div>
      </div>
      <div className="pills">
        {[['open', 'Open'], ['done', 'Delivered'], ['cancelled', 'Cancelled'], ['all', 'All']].map(([k, l]) => (
          <button key={k} className={filter === k ? 'pill on' : 'pill'} onClick={() => setFilter(k)}>{l}</button>
        ))}
      </div>
      {shown.length === 0 ? <Empty icon="📦" title="No orders here" /> : shown.map((o) => <OrderCard key={o.id} o={o} admin onChange={replace} />)}
    </>
  )
}

function StockRow({ m, onSaved }) {
  const toast = useToast()
  const [stock, setStock] = useState(String(m.stock))
  const [price, setPrice] = useState(String(m.price))
  const [busy, setBusy] = useState(false)
  const dirty = stock !== String(m.stock) || price !== String(m.price)

  const save = async () => {
    const patch = {}
    if (stock !== String(m.stock)) patch.stock = Number(stock)
    if (price !== String(m.price)) patch.price = Number(price)
    setBusy(true)
    try { const r = await api.updateMedicine(m.id, patch); onSaved(r.medicine); toast('Saved') } catch (e) { toast(e.message, 'err') } finally { setBusy(false) }
  }

  return (
    <tr>
      <td><b>{m.name}</b><br /><small className="muted">{m.generic} · {m.pack}</small></td>
      <td>{CATEGORIES[m.category]?.label || m.category}</td>
      <td>{m.rx ? <span className="rx-pill">Rx</span> : '—'}</td>
      <td><input className="input mini-in" type="number" min="1" value={price} onChange={(e) => setPrice(e.target.value)} aria-label={`Price of ${m.name}`} /></td>
      <td><input className={`input mini-in ${m.stock <= 10 ? 'low' : ''}`} type="number" min="0" value={stock} onChange={(e) => setStock(e.target.value)} aria-label={`Stock of ${m.name}`} /></td>
      <td><button className="btn sm" disabled={!dirty || busy || stock === '' || price === ''} onClick={save}>{busy ? '…' : 'Save'}</button></td>
    </tr>
  )
}

function MedicinesTab() {
  const toast = useToast()
  const [meds, setMeds] = useState(null)
  const [err, setErr] = useState('')
  const [q, setQ] = useState('')
  const [show, setShow] = useState(false)
  const [f, setF] = useState(BLANK)
  const [busy, setBusy] = useState(false)
  const [formErr, setFormErr] = useState('')

  const load = useCallback(() => { setErr(''); api.medicines().then((r) => setMeds(r.medicines)).catch((e) => setErr(e.message)) }, [])
  useEffect(load, [load])
  const shown = useMemo(() => (meds || []).filter((m) => !q || (m.name + m.generic).toLowerCase().includes(q.toLowerCase())), [meds, q])
  const upd = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })

  const add = async (e) => {
    e.preventDefault(); setFormErr('')
    const price = Number(f.price), mrp = f.mrp === '' ? null : Number(f.mrp), stock = Number(f.stock)
    if (!f.name.trim() || !f.generic.trim() || !f.manufacturer.trim() || !f.pack.trim() || !f.description.trim()) return setFormErr('Please fill in all required fields.')
    if (!(price >= 1)) return setFormErr('Price must be at least 1.')
    if (mrp !== null && mrp < price) return setFormErr('MRP cannot be lower than the selling price.')
    if (!(stock >= 0) || f.stock === '') return setFormErr('Enter the stock quantity.')
    setBusy(true)
    try {
      const r = await api.addMedicine({ ...f, price, mrp, stock })
      setMeds((l) => [...l, r.medicine]); setF(BLANK); setShow(false); toast(`${r.medicine.name} added`)
    } catch (e2) { setFormErr(e2.message) } finally { setBusy(false) }
  }

  return (
    <>
      <div className="row-between wrap">
        <input className="input" style={{ maxWidth: 320 }} placeholder="Search inventory…" value={q} onChange={(e) => setQ(e.target.value)} />
        <button className="btn" onClick={() => setShow(!show)}>{show ? 'Close form' : '+ Add medicine'}</button>
      </div>

      {show && (
        <form className="card pad-lg" onSubmit={add} noValidate>
          <h3>Add a new medicine</h3>
          {formErr && <div className="errbox">⚠ {formErr}</div>}
          <div className="form-grid">
            <label>Name *<input className="input" value={f.name} onChange={upd('name')} /></label>
            <label>Generic name *<input className="input" value={f.generic} onChange={upd('generic')} /></label>
            <label>Category *<select className="input" value={f.category} onChange={upd('category')}>{Object.entries(CATEGORIES).map(([k, c]) => <option key={k} value={k}>{c.label}</option>)}</select></label>
            <label>Manufacturer *<input className="input" value={f.manufacturer} onChange={upd('manufacturer')} /></label>
            <label>Pack (e.g. 10 tablets) *<input className="input" value={f.pack} onChange={upd('pack')} /></label>
            <label>Stock *<input className="input" type="number" min="0" value={f.stock} onChange={upd('stock')} /></label>
            <label>Selling price (₹) *<input className="input" type="number" min="1" value={f.price} onChange={upd('price')} /></label>
            <label>MRP (₹) <input className="input" type="number" min="1" value={f.mrp} onChange={upd('mrp')} placeholder="Same as price if empty" /></label>
            <label className="span2">Description *<textarea className="input" rows="2" value={f.description} onChange={upd('description')} maxLength={1000} /></label>
            <label>Uses (comma separated)<input className="input" value={f.uses} onChange={upd('uses')} placeholder="Fever, Headache" /></label>
            <label>Side effects (comma separated)<input className="input" value={f.sideEffects} onChange={upd('sideEffects')} placeholder="Nausea, Rash" /></label>
            <label className="span2">Dosage<input className="input" value={f.dosage} onChange={upd('dosage')} placeholder="1 tablet twice a day after food" /></label>
            <label className="check span2"><input type="checkbox" checked={f.rx} onChange={upd('rx')} /> Requires a prescription (Rx)</label>
          </div>
          <button className="btn" disabled={busy}>{busy ? 'Saving…' : 'Add medicine'}</button>
        </form>
      )}

      {err ? <ErrorBox retry={load}>{err}</ErrorBox> : !meds ? <Spinner /> : shown.length === 0 ? <Empty icon="💊" title="No medicines" /> : (
        <div className="card table-wrap">
          <table>
            <thead><tr><th>Medicine</th><th>Category</th><th>Rx</th><th>Price (₹)</th><th>Stock</th><th /></tr></thead>
            <tbody>{shown.map((m) => <StockRow key={m.id} m={m} onSaved={(n) => setMeds((l) => l.map((x) => (x.id === n.id ? n : x)))} />)}</tbody>
          </table>
        </div>
      )}
    </>
  )
}

export default function Admin() {
  const [tab, setTab] = useState('orders')
  return (
    <div className="page">
      <h1 className="page-title">Admin dashboard</h1>
      <div className="tabs">
        <button className={tab === 'orders' ? 'on' : ''} onClick={() => setTab('orders')}>📦 Orders</button>
        <button className={tab === 'meds' ? 'on' : ''} onClick={() => setTab('meds')}>💊 Medicines & stock</button>
      </div>
      {tab === 'orders' ? <OrdersTab /> : <MedicinesTab />}
    </div>
  )
}
