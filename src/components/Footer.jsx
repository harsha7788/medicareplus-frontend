import { Link } from 'react-router-dom'
export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-in">
        <div>
          <b>MediCare Plus</b>
          <p>Genuine medicines, delivered to your door. Free delivery on orders of ₹499 and above.</p>
        </div>
        <div>
          <b>Shop</b>
          <p><Link to="/medicines">All medicines</Link></p>
          <p><Link to="/doctors">Consult a doctor</Link></p>
        </div>
        <div>
          <b>Good to know</b>
          <p>Medicines marked <span className="rx-pill">Rx</span> need a valid prescription.</p>
        </div>
      </div>
      <div className="copy">© {new Date().getFullYear()} MediCare Plus. Information on this site is not a substitute for professional medical advice.</div>
    </footer>
  )
}
