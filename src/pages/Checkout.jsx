import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../api'
import { useAuth, useCart, useToast } from '../store'
import { Empty, rupee } from '../components/ui'
import { Summary } from './Cart'

// Loads Razorpay's popup script only when real payments are on
function loadRazorpay() {
  return new Promise((resolve, reject) => {
    if (window.Razorpay) return resolve()
    const s = document.createElement('script')
    s.src = 'https://checkout.razorpay.com/v1/checkout.js'
    s.onload = resolve
    s.onerror = () => reject(new Error('Could not load the payment window. Check your internet connection.'))
    document.body.appendChild(s)
  })
}

// Opens the payment step for an order. Resolves with the paid order, or rejects.
export async function takePayment(order, payment, user) {
  if (payment.mode === 'mock') return (await api.mockConfirm(order.id)).order
  await loadRazorpay()
  return new Promise((resolve, reject) => {
    const rz = new window.Razorpay({
      key: payment.keyId,
      amount: payment.amount,
      currency: 'INR',
      name: 'MediCare Plus',
      description: `Order ${order.id}`,
      order_id: payment.gatewayOrderId,
      prefill: { name: user.name, email: user.email, contact: order.address?.phone },
      theme: { color: '#0d9488' },
      handler: async (r) => {
        try { resolve((await api.verifyPayment({ orderId: order.id, ...r })).order) } catch (e) { reject(e) }
      },
      modal: { ondismiss: () => reject(new Error('Payment was not completed. You can pay later from My Orders.')) },
    })
    rz.open()
  })
}

export default function Checkout() {
  const { user } = useAuth()
  const cart = useCart()
  const toast = useToast()
  const nav = useNavigate()
  const [addr, setAddr] = useState({ name: user.name, phone: '', line: '', city: '', pincode: '' })
  const [method, setMethod] = useState('online')
  const [mode, setMode] = useState('mock')
  const [rxFile, setRxFile] = useState(null)
  const [rxId, setRxId] = useState(null)
  const [errors, setErrors] = useState({})
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const done = useRef(false)

  useEffect(() => { api.paymentConfig().then((r) => setMode(r.mode)).catch(() => {}) }, [])
  useEffect(() => { if (cart.lines.length) api.medicines().then((r) => cart.sync(r.medicines)).catch(() => {}) }, []) // eslint-disable-line

  if (cart.lines.length === 0 && !done.current)
    return <div className="page"><Empty icon="🛒" title="Your cart is empty" to="/medicines" cta="Browse medicines" /></div>

  const upd = (k) => (e) => setAddr({ ...addr, [k]: e.target.value })

  const validate = () => {
    const e = {}
    if (!addr.name.trim()) e.name = 'Enter the recipient name'
    if (!/^\d{10}$/.test(addr.phone.trim())) e.phone = 'Enter a 10-digit phone number'
    if (!addr.line.trim()) e.line = 'Enter the address'
    if (!addr.city.trim()) e.city = 'Enter the city'
    if (!/^\d{6}$/.test(addr.pincode.trim())) e.pincode = 'Enter a 6-digit pincode'
    if (cart.needsRx && !rxFile && !rxId) e.rx = 'Upload a prescription for the Rx medicines'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const pickFile = (e) => {
    const f = e.target.files[0]
    setRxId(null)
    if (!f) return setRxFile(null)
    if (!['image/jpeg', 'image/png', 'image/webp', 'application/pdf'].includes(f.type)) { setRxFile(null); return setErrors({ ...errors, rx: 'Upload a JPG, PNG, WEBP or PDF file.' }) }
    if (f.size > 5 * 1024 * 1024) { setRxFile(null); return setErrors({ ...errors, rx: 'File is too large (max 5 MB).' }) }
    setErrors({ ...errors, rx: undefined })
    setRxFile(f)
  }

  const place = async () => {
    setErr('')
    if (!validate()) return window.scrollTo({ top: 0, behavior: 'smooth' })
    setBusy(true)
    let order
    try {
      let prescriptionId = rxId
      if (cart.needsRx && !prescriptionId) {
        prescriptionId = (await api.uploadPrescription(rxFile)).prescription.id
        setRxId(prescriptionId)
      }
      const res = await api.placeOrder({
        items: cart.lines.map((l) => ({ id: l.id, qty: l.qty })),
        address: Object.fromEntries(Object.entries(addr).map(([k, v]) => [k, v.trim()])),
        paymentMethod: method,
        prescriptionId: cart.needsRx ? prescriptionId : null,
      })
      order = res.order
      done.current = true
      cart.clear()
      if (res.payment) {
        try {
          await takePayment(order, res.payment, user)
          toast('Payment successful 🎉')
        } catch (e) {
          toast(e.message, 'err')
        }
      } else toast('Order placed 🎉')
      nav('/orders', { state: { placed: order.id } })
    } catch (e) {
      setErr(e.message)
      window.scrollTo({ top: 0, behavior: 'smooth' })
      // The order might exist but payment failed: go to orders so they can retry
      if (order) nav('/orders', { state: { placed: order.id } })
    } finally { setBusy(false) }
  }

  const F = ({ k, label, ...p }) => (
    <label className={errors[k] ? 'has-err' : ''}>{label}
      <input className="input" value={addr[k]} onChange={upd(k)} {...p} />
      {errors[k] && <small className="err-t">{errors[k]}</small>}
    </label>
  )

  return (
    <div className="page">
      <h1 className="page-title">Checkout</h1>
      {err && <div className="errbox">⚠ {err}</div>}
      <div className="two-col">
        <div className="stack">
          <section className="card pad-lg">
            <h3>1. Delivery address</h3>
            <div className="form-grid">
              <F k="name" label="Full name" autoComplete="name" />
              <F k="phone" label="Phone (10 digits)" inputMode="numeric" maxLength={10} autoComplete="tel" />
              <div className="span2"><F k="line" label="Address (house, street, area)" autoComplete="street-address" /></div>
              <F k="city" label="City" autoComplete="address-level2" />
              <F k="pincode" label="Pincode" inputMode="numeric" maxLength={6} autoComplete="postal-code" />
            </div>
          </section>

          {cart.needsRx && (
            <section className={`card pad-lg ${errors.rx ? 'has-err' : ''}`}>
              <h3>2. Prescription <span className="rx-pill">Required</span></h3>
              <p className="muted sm">Your cart has Rx medicines: {cart.lines.filter((l) => l.rx).map((l) => l.name).join(', ')}.</p>
              <label className="drop">
                <input type="file" accept="image/jpeg,image/png,image/webp,application/pdf" onChange={pickFile} />
                <span>{rxFile ? `📎 ${rxFile.name}` : '⬆ Click to upload prescription (JPG, PNG, WEBP or PDF · max 5 MB)'}</span>
              </label>
              {errors.rx && <small className="err-t">{errors.rx}</small>}
              <p className="muted sm">No prescription? <Link to="/doctors">Consult a doctor online</Link>.</p>
            </section>
          )}

          <section className="card pad-lg">
            <h3>{cart.needsRx ? '3' : '2'}. Payment method</h3>
            <label className={`opt ${method === 'online' ? 'on' : ''}`}>
              <input type="radio" name="pm" checked={method === 'online'} onChange={() => setMethod('online')} />
              <div><b>Pay online</b><p className="muted sm">UPI, debit/credit cards, net banking{mode === 'mock' && ' · demo mode (no real money)'}</p></div>
            </label>
            <label className={`opt ${method === 'cod' ? 'on' : ''}`}>
              <input type="radio" name="pm" checked={method === 'cod'} onChange={() => setMethod('cod')} />
              <div><b>Cash on delivery</b><p className="muted sm">Pay in cash when your order arrives</p></div>
            </label>
          </section>
        </div>

        <Summary totals={cart.totals} needsRx={false}>
          <ul className="mini">{cart.lines.map((l) => <li key={l.id}><span>{l.name} × {l.qty}</span><span>{rupee(l.price * l.qty)}</span></li>)}</ul>
          <button className="btn block" onClick={place} disabled={busy}>
            {busy ? 'Placing order…' : method === 'online' ? `Pay ${rupee(cart.totals.total)}` : 'Place order'}
          </button>
        </Summary>
      </div>
    </div>
  )
}
