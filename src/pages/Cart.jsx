import { useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../api'
import { useAuth, useCart } from '../store'
import { Empty, Qty, catIcon, rupee } from '../components/ui'

export function Summary({ totals, needsRx, children }) {
  return (
    <aside className="card summary">
      <h3>Order summary</h3>
      <dl>
        <dt>Subtotal</dt><dd>{rupee(totals.subtotal)}</dd>
        <dt>Delivery</dt><dd>{totals.delivery === 0 ? <span className="green-t">FREE</span> : rupee(totals.delivery)}</dd>
        <dt className="total">Total</dt><dd className="total">{rupee(totals.total)}</dd>
      </dl>
      {totals.savings > 0 && <p className="saved">🎉 You save {rupee(totals.savings)} on this order</p>}
      {totals.delivery > 0 && <p className="muted sm">Add {rupee(499 - totals.subtotal)} more for free delivery.</p>}
      {needsRx && <p className="note">📄 Prescription needed for Rx items.</p>}
      {children}
    </aside>
  )
}

export default function Cart() {
  const cart = useCart()
  const { user } = useAuth()
  const nav = useNavigate()

  // Make sure prices and stock are up to date
  useEffect(() => { if (cart.lines.length) api.medicines().then((r) => cart.sync(r.medicines)).catch(() => {}) }, []) // eslint-disable-line

  if (cart.lines.length === 0)
    return <div className="page"><Empty icon="🛒" title="Your cart is empty" to="/medicines" cta="Browse medicines">Add medicines to get started.</Empty></div>

  return (
    <div className="page">
      <h1 className="page-title">Your cart</h1>
      <div className="two-col">
        <div className="card list">
          {cart.lines.map((l) => (
            <div className="line" key={l.id}>
              <div className={`thumb cat-${l.category}`}>{catIcon(l.category)}</div>
              <div className="grow">
                <Link to={`/medicine/${l.id}`} className="med-name">{l.name}</Link>
                <p className="muted sm">{l.pack} {l.rx && <span className="rx-pill">Rx</span>}</p>
                <button className="link danger" onClick={() => cart.remove(l.id)}>Remove</button>
              </div>
              <Qty value={l.qty} onChange={(q) => cart.setQty(l.id, q)} max={Math.min(50, l.stock)} />
              <div className="line-price"><b>{rupee(l.price * l.qty)}</b>{l.mrp > l.price && <s>{rupee(l.mrp * l.qty)}</s>}</div>
            </div>
          ))}
        </div>
        <Summary totals={cart.totals} needsRx={cart.needsRx}>
          <button className="btn block" onClick={() => nav(user ? '/checkout' : '/login', { state: { from: '/checkout' } })}>
            {user ? 'Proceed to checkout' : 'Log in to checkout'}
          </button>
        </Summary>
      </div>
    </div>
  )
}
