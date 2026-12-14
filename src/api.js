const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000'
const TOKEN_KEY = 'mp_token'

export const getToken = () => localStorage.getItem(TOKEN_KEY)
export const setToken = (t) => (t ? localStorage.setItem(TOKEN_KEY, t) : localStorage.removeItem(TOKEN_KEY))

let onUnauthorized = () => {}
export const setUnauthorizedHandler = (fn) => (onUnauthorized = fn)

async function request(path, { method = 'GET', body, form } = {}) {
  const headers = {}
  const token = getToken()
  if (token) headers.Authorization = `Bearer ${token}`
  let payload
  if (form) payload = form
  else if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
    payload = JSON.stringify(body)
  }
  let res
  try {
    res = await fetch(BASE + path, { method, headers, body: payload })
  } catch {
    throw new Error('Cannot reach the server. Is the Spring Boot backend running on ' + BASE + '?')
  }
  if (res.status === 401 && token && !path.startsWith('/api/auth/login')) onUnauthorized()
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`)
  return data
}

export const api = {
  health: () => request('/api/health'),
  login: (email, password) => request('/api/auth/login', { method: 'POST', body: { email, password } }),
  register: (name, email, password) => request('/api/auth/register', { method: 'POST', body: { name, email, password } }),
  me: () => request('/api/auth/me'),

  medicines: () => request('/api/medicines'),
  medicine: (id) => request(`/api/medicines/${id}`),
  addMedicine: (m) => request('/api/medicines', { method: 'POST', body: m }),
  updateMedicine: (id, patch) => request(`/api/medicines/${id}`, { method: 'PATCH', body: patch }),

  placeOrder: (o) => request('/api/orders', { method: 'POST', body: o }),
  myOrders: () => request('/api/orders/mine'),
  allOrders: () => request('/api/orders'),
  cancelOrder: (id) => request(`/api/orders/${id}/cancel`, { method: 'POST' }),
  advanceOrder: (id) => request(`/api/orders/${id}/advance`, { method: 'POST' }),

  paymentConfig: () => request('/api/payments/config'),
  mockConfirm: (orderId) => request('/api/payments/mock-confirm', { method: 'POST', body: { orderId } }),
  verifyPayment: (body) => request('/api/payments/verify', { method: 'POST', body }),
  retryPayment: (orderId) => request('/api/payments/retry', { method: 'POST', body: { orderId } }),

  uploadPrescription: (file) => {
    const form = new FormData()
    form.append('file', file)
    return request('/api/prescriptions', { method: 'POST', form })
  },
  // Prescription files need the login token, so fetch as a blob and open it
  async openPrescription(id) {
    const res = await fetch(`${BASE}/api/prescriptions/${id}`, { headers: { Authorization: `Bearer ${getToken()}` } })
    if (!res.ok) throw new Error('Could not open the prescription.')
    const url = URL.createObjectURL(await res.blob())
    window.open(url, '_blank')
  },

  doctors: () => request('/api/doctors'),
  doctorHistory: (id) => request(`/api/doctors/${id}/messages`),
  doctorStart: (id) => request(`/api/doctors/${id}/start`, { method: 'POST' }),
  doctorSend: (id, text) => request(`/api/doctors/${id}/messages`, { method: 'POST', body: { text } }),

  chatStatus: () => request('/api/chat/status'),
  chat: (messages) => request('/api/chat', { method: 'POST', body: { messages } }),
}
