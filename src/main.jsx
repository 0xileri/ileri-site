import React from 'react'
import { hydrateRoot } from 'react-dom/client'
import App from './App.jsx'
import { tabFromPath } from './routes.js'
import './styles.css'

hydrateRoot(
  document.getElementById('root'),
  <React.StrictMode>
    <App initialTab={tabFromPath(window.location.pathname)} />
  </React.StrictMode>,
)
