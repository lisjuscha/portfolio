// Service-worker registration, moved out of an inline <script> so a strict
// Content-Security-Policy (script-src 'self') does not block it. Bundled by
// Vite → same-origin. Uses BASE_URL so the path is correct under the Pages
// subpath. On a new SW install it triggers skipWaiting + reload.
export function registerServiceWorker(): void {
  if (!('serviceWorker' in navigator)) return
  window.addEventListener('load', () => {
    void navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).then(reg => {
      reg.addEventListener('updatefound', () => {
        const worker = reg.installing
        if (!worker) return
        worker.addEventListener('statechange', () => {
          if (worker.state === 'installed' && navigator.serviceWorker.controller) {
            worker.postMessage({ type: 'SKIP_WAITING' })
            window.location.reload()
          }
        })
      })
    })
  })
}
