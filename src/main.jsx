import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import { BRAND } from './config/brand.js'
import './index.css'

document.title = `${BRAND.name} — ${BRAND.tagline}`

const root = createRoot(document.getElementById('root'))

// Development only: /?studio renders a bare ring for scripts/render-photos.mjs.
if (import.meta.env.DEV && new URLSearchParams(window.location.search).has('studio')) {
  import('./Studio.jsx').then(({ default: Studio }) => root.render(<Studio />))
} else {
  root.render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}
