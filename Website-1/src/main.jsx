import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import './lp.css'
import './theme-blue.css'
import './theme-clean.css'
import './theme-cerah.css'
import './fieldAlerts.js'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
