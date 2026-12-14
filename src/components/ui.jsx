import { Link } from 'react-router-dom'

export const rupee = (n) => '₹' + Number(n || 0).toLocaleString('en-IN')

export const CATEGORIES = {
  pain: { label: 'Pain Relief', icon: '💊' },
  cold: { label: 'Cold & Cough', icon: '🤧' },
  digestive: { label: 'Digestive', icon: '🫄' },
  diabetes: { label: 'Diabetes', icon: '🩸' },
  heart: { label: 'Heart Care', icon: '❤️' },
  antibiotic: { label: 'Antibiotics', icon: '🧫' },
  vitamins: { label: 'Vitamins', icon: '🍊' },
  skin: { label: 'Skin Care', icon: '🧴' },
}
export const catIcon = (c) => CATEGORIES[c]?.icon || '💊'
export const catLabel = (c) => CATEGORIES[c]?.label || c

export const STEPS = ['Placed', 'Confirmed', 'Packed', 'Shipped', 'Delivered']

export function Logo({ size = 30 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="#0d9488" />
      <path d="M13 7h6v6h6v6h-6v6h-6v-6H7v-6h6z" fill="#fff" />
    </svg>
  )
}

export function Spinner() { return <div className="center pad"><div className="spinner" /></div> }

export function ErrorBox({ children, retry }) {
  return (
    <div className="errbox">
      <span>⚠ {children}</span>
      {retry && <button className="btn ghost sm" onClick={retry}>Try again</button>}
    </div>
  )
}

export function Empty({ icon = '📭', title, children, to, cta }) {
  return (
    <div className="empty">
      <div className="empty-icon">{icon}</div>
      <h3>{title}</h3>
      {children && <p>{children}</p>}
      {to && <Link to={to} className="btn">{cta}</Link>}
    </div>
  )
}

export function StockTag({ stock }) {
  if (stock <= 0) return <span className="tag red">Out of stock</span>
  if (stock <= 10) return <span className="tag amber">Only {stock} left</span>
  return <span className="tag green">In stock</span>
}

export function discount(m) {
  return m.mrp > m.price ? Math.round(((m.mrp - m.price) / m.mrp) * 100) : 0
}

export function Qty({ value, onChange, max = 50 }) {
  return (
    <div className="qty">
      <button type="button" onClick={() => onChange(value - 1)} disabled={value <= 1} aria-label="Decrease">−</button>
      <span>{value}</span>
      <button type="button" onClick={() => onChange(value + 1)} disabled={value >= max} aria-label="Increase">+</button>
    </div>
  )
}

export function Tracker({ status, cancelled }) {
  if (cancelled) return <div className="tracker-cancel">✕ This order was cancelled</div>
  return (
    <ol className="tracker">
      {STEPS.map((s, i) => (
        <li key={s} className={i < status || status === STEPS.length - 1 ? 'done' : i === status ? 'now' : ''}>
          <span className="dot">{i < status || status === STEPS.length - 1 ? '✓' : i + 1}</span>
          <span className="lbl">{s}</span>
        </li>
      ))}
    </ol>
  )
}
