import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Builds the Content Security Policy and injects it as a <meta> tag in
// production builds only (the dev server needs inline scripts for HMR).
// Mirror the same policy as a real HTTP header on your host: see public/_headers.
function cspPlugin(endpoint) {
  let endpointOrigin = ''
  try {
    if (endpoint) endpointOrigin = ' ' + new URL(endpoint).origin
  } catch {
    throw new Error('VITE_ENQUIRY_ENDPOINT must be an absolute https URL')
  }
  const csp = [
    "default-src 'self'",
    // 'wasm-unsafe-eval' is required by the Draco decoder (WebAssembly) only.
    "script-src 'self' 'wasm-unsafe-eval'",
    "style-src 'self'",
    "img-src 'self' data: blob:",
    "font-src 'self'",
    `connect-src 'self' blob: data:${endpointOrigin}`,
    "worker-src 'self' blob:",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join('; ')
  return {
    name: 'inject-csp',
    apply: 'build',
    transformIndexHtml() {
      return [
        {
          tag: 'meta',
          attrs: { 'http-equiv': 'Content-Security-Policy', content: csp },
          injectTo: 'head-prepend',
        },
      ]
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_')
  return {
    plugins: [react(), tailwindcss(), cspPlugin(env.VITE_ENQUIRY_ENDPOINT)],
    build: {
      target: 'es2022',
      sourcemap: false,
      chunkSizeWarningLimit: 1400,
    },
  }
})
