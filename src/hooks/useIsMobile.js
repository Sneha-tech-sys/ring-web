import { useSyncExternalStore } from 'react'

const query = () => window.matchMedia('(max-width: 767px), (pointer: coarse)')
const subscribe = (callback) => {
  const mq = query()
  mq.addEventListener('change', callback)
  return () => mq.removeEventListener('change', callback)
}

// Phones and touch devices get a lighter 3D budget.
export function useIsMobile() {
  return useSyncExternalStore(subscribe, () => query().matches)
}
