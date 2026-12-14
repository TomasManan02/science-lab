import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './styles.css'
import { ProgressProvider } from './lib/store.jsx'

createRoot(document.getElementById('root')).render(
  <ProgressProvider>
    <App />
  </ProgressProvider>
)
