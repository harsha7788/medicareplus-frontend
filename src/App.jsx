import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import ChatWidget from './components/ChatWidget'
import { useAuth } from './store'
import Home from './pages/Home'
import Medicines from './pages/Medicines'
import MedicineDetail from './pages/MedicineDetail'
import Cart from './pages/Cart'
import Checkout from './pages/Checkout'
import Orders from './pages/Orders'
import Doctors from './pages/Doctors'
import DoctorChat from './pages/DoctorChat'
import Auth from './pages/Auth'
import Admin from './pages/Admin'

function Protected({ children, admin }) {
  const { user, loading, isAdmin } = useAuth()
  const loc = useLocation()
  if (loading) return <div className="page center"><div className="spinner" /></div>
  if (!user) return <Navigate to="/login" state={{ from: loc.pathname + loc.search }} replace />
  if (admin && !isAdmin) return <Navigate to="/" replace />
  return children
}

function ScrollTop() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return null
}

export default function App() {
  return (
    <>
      <ScrollTop />
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/medicines" element={<Medicines />} />
          <Route path="/medicine/:id" element={<MedicineDetail />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<Protected><Checkout /></Protected>} />
          <Route path="/orders" element={<Protected><Orders /></Protected>} />
          <Route path="/doctors" element={<Doctors />} />
          <Route path="/doctors/:id" element={<Protected><DoctorChat /></Protected>} />
          <Route path="/login" element={<Auth mode="login" />} />
          <Route path="/register" element={<Auth mode="register" />} />
          <Route path="/admin" element={<Protected admin><Admin /></Protected>} />
          <Route path="*" element={<div className="page center"><h2>Page not found</h2></div>} />
        </Routes>
      </main>
      <Footer />
      <ChatWidget />
    </>
  )
}
