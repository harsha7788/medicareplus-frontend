import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Port 5173 must stay: the Spring Boot CORS setting (app.client-url) allows only this origin.
export default defineConfig({
  plugins: [react()],
  server: { port: 5173, strictPort: true },
})
