import { Link } from 'react-router-dom'
import { useCart, useToast } from '../store'
import { StockTag, catIcon, catLabel, discount, rupee } from './ui'

export default function MedicineCard({ m }) {
  const cart = useCart()
  const toast = useToast()
  const off = discount(m)
  const inCart = cart.lines.find((l) => l.id === m.id)

  return (
    <article className="card med">
      <Link to={`/medicine/${m.id}`} className={`med-art cat-${m.category}`}>
        <span>{catIcon(m.category)}</span>
        {m.rx && <em className="rx-pill abs">Rx</em>}
        {off > 0 && <em className="off abs-r">{off}% OFF</em>}
      </Link>
      <div className="med-body">
        <small className="muted">{catLabel(m.category)}</small>
        <Link to={`/medicine/${m.id}`} className="med-name">{m.name}</Link>
        <p className="muted sm">{m.generic} · {m.pack}</p>
        <StockTag stock={m.stock} />
        <div className="med-foot">
          <div className="price">
            <b>{rupee(m.price)}</b>
            {m.mrp > m.price && <s>{rupee(m.mrp)}</s>}
          </div>
          <button
            className="btn sm"
            disabled={m.stock <= 0}
            onClick={() => { cart.add(m); toast(`${m.name} added to cart`) }}
          >
            {inCart ? `In cart (${inCart.qty})` : 'Add'}
          </button>
        </div>
      </div>
    </article>
  )
}
