import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth, useCart } from '../store'
import { Logo } from './ui'

export default function Navbar() {
  const { user, isAdmin, logout } = useAuth()
  const { count } = useCart()
  const nav = useNavigate()
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const close = () => setOpen(false)

  const search = (e) => {
    e.preventDefault()
    nav(`/medicines?q=${encodeURIComponent(q.trim())}`)
    close()
  }

  return (
    <header className="nav">
      <div className="nav-in">
        <Link to="/" className="brand" onClick={close}><Logo /> <span>MediCare <b>Plus</b></span></Link>

        <form className="nav-search" onSubmit={search}>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search medicines, e.g. Paracetamol" aria-label="Search medicines" />
          <button aria-label="Search">⌕</button>
        </form>

        <button className="burger" onClick={() => setOpen(!open)} aria-label="Menu">{open ? '✕' : '☰'}</button>

        <nav className={`links ${open ? 'open' : ''}`} onClick={close}>
          <NavLink to="/medicines">Medicines</NavLink>
          <NavLink to="/doctors">Consult Doctor</NavLink>
          {user && <NavLink to="/orders">My Orders</NavLink>}
          {isAdmin && <NavLink to="/admin">Admin</NavLink>}
          <NavLink to="/cart" className="cart-link">🛒 Cart{count > 0 && <span className="badge">{count}</span>}</NavLink>
          {user ? (
            <span className="user-box">
              <span className="hello">Hi, {user.name.split(' ')[0]}</span>
              <button className="btn ghost sm" onClick={() => { logout(); nav('/') }}>Logout</button>
            </span>
          ) : (
            <>
              <NavLink to="/login">Login</NavLink>
              <Link to="/register" className="btn sm">Sign up</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  )
}
