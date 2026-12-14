import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth, useToast } from '../store'
import { Logo } from '../components/ui'

export default function Auth({ mode }) {
  const isReg = mode === 'register'
  const { user, login, register } = useAuth()
  const toast = useToast()
  const nav = useNavigate()
  const loc = useLocation()
  const from = loc.state?.from || '/'
  const [f, setF] = useState({ name: '', email: '', password: '' })
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)

  if (user) return <Navigate to={from} replace />
  const upd = (k) => (e) => setF({ ...f, [k]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    setErr('')
    if (isReg && f.name.trim().length < 2) return setErr('Please enter your name.')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) return setErr('Please enter a valid email.')
    if (isReg && f.password.length < 8) return setErr('Password must be at least 8 characters.')
    setBusy(true)
    try {
      const u = isReg ? await register(f.name.trim(), f.email.trim(), f.password) : await login(f.email.trim(), f.password)
      toast(`Welcome, ${u.name.split(' ')[0]}!`)
      nav(u.role === 'admin' && from === '/' ? '/admin' : from, { replace: true })
    } catch (e2) { setErr(e2.message) } finally { setBusy(false) }
  }

  return (
    <div className="page auth-wrap">
      <form className="card auth" onSubmit={submit} noValidate>
        <Logo size={44} />
        <h1>{isReg ? 'Create your account' : 'Welcome back'}</h1>
        <p className="muted">{isReg ? 'Sign up to order medicines and consult doctors.' : 'Log in to continue.'}</p>
        {err && <div className="errbox">⚠ {err}</div>}
        {isReg && <label>Full name<input className="input" value={f.name} onChange={upd('name')} autoComplete="name" /></label>}
        <label>Email<input className="input" type="email" value={f.email} onChange={upd('email')} autoComplete="email" /></label>
        <label>Password<input className="input" type="password" value={f.password} onChange={upd('password')} autoComplete={isReg ? 'new-password' : 'current-password'} placeholder={isReg ? 'At least 8 characters' : ''} /></label>
        <button className="btn block" disabled={busy}>{busy ? 'Please wait…' : isReg ? 'Create account' : 'Log in'}</button>
        <p className="muted center-t">
          {isReg ? <>Already have an account? <Link to="/login" state={loc.state}>Log in</Link></> : <>New here? <Link to="/register" state={loc.state}>Create an account</Link></>}
        </p>
      </form>
    </div>
  )
}
