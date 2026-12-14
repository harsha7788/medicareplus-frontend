# MediCare Plus – Frontend (React + Vite)

Frontend for the Spring Boot + MySQL backend.

## Run
1. Start MySQL and the Spring Boot backend (port **5000**).
2. In this folder:
   ```bash
   npm install
   npm run dev
   ```
3. Open http://localhost:5173  (the port must stay 5173 – your backend's CORS allows only that).

Backend URL is set in `.env` (`VITE_API_URL=http://localhost:5000`).

## Pages
Home · Medicines (search / filter / sort) · Medicine detail · Cart · Checkout (address, prescription upload, online/COD) ·
My Orders (tracker, cancel, pay now, view prescription) · Consult Doctor + chat · Login / Register ·
Admin (orders: advance status; medicines: add, edit price/stock) · floating AI assistant.

Admin login = the `app.admin.email` / `app.admin.password` from your application.properties.
