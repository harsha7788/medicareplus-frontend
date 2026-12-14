import { useCallback, useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { api } from '../api'
import { useAuth, useToast } from '../store'
import { Empty, ErrorBox, Spinner, Tracker, rupee } from '../components/ui'
import { takePayment } from './Checkout'

export function OrderCard({ o, onChange, admin }) {
  const toast = useToast()
  const { user } = useAuth()
  const [busy, setBusy] = useState('')
  const canCancel = !o.cancelled && o.status < 3
  const needsPay = !o.cancelled && o.paymentMethod === 'online' && o.paymentStatus === 'Pending'

  const run = async (key, fn, okMsg) => {
    setBusy(key)
    try { const r = await fn(); if (okMsg) toast(okMsg); onChange(r?.order) } catch (e) { toast(e.message, 'err') } finally { setBusy('') }
  }
  const cancel = () => { if (window.confirm('Cancel this order?')) run('cancel', () => api.cancelOrder(o.id), 'Order cancelled') }
  const pay = () => run('pay', async () => {
    const r = await api.retryPayment(o.id)
    if (!r.payment) return r
    return { order: await takePayment(r.order, r.payment, user) }
  }, 'Payment successful 🎉')

  return (
    <article className="card order">
      <header>
        <div><b>Order {o.id}</b><p className="muted sm">{new Date(o.createdAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}{admin && <> · {o.customer} ({o.customerEmail})</>}</p></div>
        <div className="order-tags">
          <span className={`tag ${o.paymentStatus.startsWith('Paid') ? 'green' : o.paymentStatus === 'Refund due' ? 'red' : 'amber'}`}>{o.paymentStatus}</span>
          <b className="order-total">{rupee(o.totals.total)}</b>
        </div>
      </header>
      <Tracker status={o.status} cancelled={o.cancelled} />
      <ul className="order-items">
        {o.items.map((i, k) => <li key={k}><span>{i.name} {i.rx && <span className="rx-pill">Rx</span>} × {i.qty}</span><span>{rupee(i.price * i.qty)}</span></li>)}
        <li className="sub"><span>Delivery</span><span>{o.totals.delivery ? rupee(o.totals.delivery) : 'FREE'}</span></li>
      </ul>
      <p className="muted sm">📍 {o.address.name}, {o.address.line}, {o.address.city} – {o.address.pincode} · 📞 {o.address.phone}</p>
      <footer>
        {o.prescriptionId && <button className="link" onClick={() => api.openPrescription(o.prescriptionId).catch((e) => toast(e.message, 'err'))}>📄 View prescription</button>}
        <span className="grow" />
        {needsPay && !admin && <button className="btn sm" disabled={!!busy} onClick={pay}>{busy === 'pay' ? 'Opening…' : 'Pay now'}</button>}
        {admin && !o.cancelled && o.status < 4 && (
          <button className="btn sm" disabled={!!busy} onClick={() => run('adv', () => api.advanceOrder(o.id), `Moved to ${['Confirmed', 'Packed', 'Shipped', 'Delivered'][o.status]}`)}>
            {busy === 'adv' ? '…' : `Mark as ${['Confirmed', 'Packed', 'Shipped', 'Delivered'][o.status]}`}
          </button>
        )}
        {canCancel && <button className="btn ghost sm danger" disabled={!!busy} onClick={cancel}>Cancel order</button>}
      </footer>
    </article>
  )
}

export default function Orders() {
  const [orders, setOrders] = useState(null)
  const [err, setErr] = useState('')
  const placed = useLocation().state?.placed

  const load = useCallback(() => { setErr(''); api.myOrders().then((r) => setOrders(r.orders)).catch((e) => setErr(e.message)) }, [])
  useEffect(load, [load])

  const replace = (n) => n ? setOrders((l) => l.map((o) => (o.id === n.id ? n : o))) : load()

  return (
    <div className="page narrow">
      <h1 className="page-title">My orders</h1>
      {placed && <div className="okbox">✓ Order <b>{placed}</b> was placed. You can track it below.</div>}
      {err ? <ErrorBox retry={load}>{err}</ErrorBox> : !orders ? <Spinner /> : orders.length === 0 ? (
        <Empty icon="📦" title="No orders yet" to="/medicines" cta="Start shopping">Your orders will appear here.</Empty>
      ) : orders.map((o) => <OrderCard key={o.id} o={o} onChange={replace} />)}
      <p className="muted sm">Need help? Ask the 💬 assistant to track an order. <Link to="/medicines">Continue shopping</Link></p>
    </div>
  )
}
