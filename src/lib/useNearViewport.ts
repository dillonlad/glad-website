import { useEffect, useRef, useState } from 'react'

/**
 * Becomes true (and stays true) once the element comes within `rootMargin` of the viewport,
 * so a section can fetch its data just before the visitor scrolls to it.
 * The default margin starts loading a full screen ahead.
 */
export function useNearViewport<T extends Element>(rootMargin = '100% 0px') {
  const ref = useRef<T>(null)
  const [near, setNear] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || near) return
    if (!('IntersectionObserver' in window)) {
      setNear(true)
      return
    }
    const io = new IntersectionObserver(([entry]) => entry.isIntersecting && setNear(true), { rootMargin })
    io.observe(el)
    return () => io.disconnect()
  }, [near, rootMargin])
  return [ref, near] as const
}
