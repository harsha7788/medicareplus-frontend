import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { api, getToken, setToken, setUnauthorizedHandler } from './api'

/* ---------- Toasts ---------- */
const ToastCtx = createContext(null)
export const useToast = () => useContext(ToastCtx)

export function ToastProvider({ children }) {
  const [items, setItems] = useState([])
  const push = useCallback((text, type = 'ok') => {
    const id = Math.random()
    setItems((l) => [...l, { id, text, type }])
    setTimeout(() => setItems((l) => l.filter((t) => t.id !== id)), 3800)
  }, [])
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="toasts" role="status" aria-live="polite">
        {items.map((t) => (
          <div key={t.id} className={`toast ${t.type}`}>{t.text}</div>
        ))}
      </div>
    </ToastCtx.Provider>
  )
}

/* ---------- Auth ---------- */
const AuthCtx = createContext(null)
export const useAuth = () => useContext(AuthCtx)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(!!getToken())

  useEffect(() => {
    setUnauthorizedHandler(() => { setToken(null); setUser(null) })
    if (!getToken()) return
    api.me().then((r) => setUser(r.user)).catch(() => setToken(null)).finally(() => setLoading(false))
  }, [])

  const value = useMemo(() => ({
    user, loading,
    isAdmin: user?.role === 'admin',
    async login(email, password) {
      const r = await api.login(email, password)
      setToken(r.token); setUser(r.user); return r.user
    },
    async register(name, email, password) {
      const r = await api.register(name, email, password)
      setToken(r.token); setUser(r.user); return r.user
    },
    logout() { setToken(null); setUser(null) },
  }), [user, loading])

  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>
}

/* ---------- Cart (kept in the browser) ---------- */
const CartCtx = createContext(null)
export const useCart = () => useContext(CartCtx)
const CART_KEY = 'mp_cart'

export function CartProvider({ children }) {
  // lines: [{ id, name, price, mrp, rx, pack, category, stock, qty }]
  const [lines, setLines] = useState(() => {
    try { return JSON.parse(localStorage.getItem(CART_KEY)) || [] } catch { return [] }
  })
  useEffect(() => { localStorage.setItem(CART_KEY, JSON.stringify(lines)) }, [lines])

  const value = useMemo(() => {
    const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0)
    const savings = lines.reduce((s, l) => s + (l.mrp - l.price) * l.qty, 0)
    const delivery = lines.length === 0 || subtotal >= 499 ? 0 : 40 // same rule as the backend
    return {
      lines,
      count: lines.reduce((s, l) => s + l.qty, 0),
      totals: { subtotal, savings, delivery, total: subtotal + delivery },
      needsRx: lines.some((l) => l.rx),
      add(m, qty = 1) {
        setLines((ls) => {
          const found = ls.find((l) => l.id === m.id)
          const max = Math.min(50, m.stock)
          if (found) return ls.map((l) => (l.id === m.id ? { ...l, qty: Math.min(max, l.qty + qty), stock: m.stock, price: m.price, mrp: m.mrp } : l))
          return [...ls, { id: m.id, name: m.name, price: m.price, mrp: m.mrp, rx: m.rx, pack: m.pack, category: m.category, stock: m.stock, qty: Math.min(max, qty) }]
        })
      },
      setQty(id, qty) {
        setLines((ls) => ls.map((l) => (l.id === id ? { ...l, qty: Math.max(1, Math.min(50, l.stock || 50, qty)) } : l)))
      },
      remove(id) { setLines((ls) => ls.filter((l) => l.id !== id)) },
      clear() { setLines([]) },
      // refresh prices / stock from the server
      sync(medicines) {
        setLines((ls) => ls.flatMap((l) => {
          const m = medicines.find((x) => x.id === l.id)
          if (!m || m.stock < 1) return []
          return [{ ...l, price: m.price, mrp: m.mrp, rx: m.rx, stock: m.stock, qty: Math.min(l.qty, m.stock) }]
        }))
      },
    }
  }, [lines])

  return <CartCtx.Provider value={value}>{children}</CartCtx.Provider>
}
