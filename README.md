# MediCare Plus – Online Pharmacy (Frontend)

React web app for an online pharmacy: browse medicines, add to cart, order, pay online, upload prescriptions and chat with a doctor.

**Live demo:** https://medicareplus-frontend.vercel.app

**Backend code:** https://github.com/harsha7788/medicareplus-backend

> The backend runs on a free plan, so the first load after a period of inactivity can take about a minute.

## Tech stack
- React 18, Vite, React Router
- Plain CSS, responsive layout
- Deployed on Vercel

## Features
- Signup and login
- Medicine search and catalogue, with an Rx badge for prescription medicines
- Cart and checkout with Cash on Delivery or online payment
- Order tracking from Placed to Delivered
- Admin dashboard: manage orders and medicine stock
- Doctor consultation chat and a medicine assistant

## Run locally
1. Install Node.js.
2. Run `npm install`.
3. Run `npm run dev`. The app opens at http://localhost:5173.
4. The backend must be running. By default the app calls `http://localhost:5000`. To use another backend, set `VITE_API_URL`.
