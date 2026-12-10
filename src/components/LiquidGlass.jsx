import { useEffect } from 'react'
import { motion, useReducedMotion } from 'framer-motion'

// Rim displacement map. Red carries x, green carries y, 50% grey means no
// shift. Both ramps sample inward at the rim; a blurred neutral plate keeps the
// centre flat, so only the edge bends, like light through a rounded bezel.
const MAP = `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'>
    <defs>
      <linearGradient id='x'><stop offset='0' stop-color='#f00'/><stop offset='1' stop-color='#000'/></linearGradient>
      <linearGradient id='y' x2='0' y2='1'><stop offset='0' stop-color='#0f0'/><stop offset='1' stop-color='#000'/></linearGradient>
      <filter id='b'><feGaussianBlur stdDeviation='12'/></filter>
    </defs>
    <rect width='200' height='200' fill='#000'/>
    <rect width='200' height='200' fill='url(#x)'/>
    <rect width='200' height='200' fill='url(#y)' style='mix-blend-mode:screen'/>
    <rect x='26' y='26' width='148' height='148' rx='36' fill='#808080' filter='url(#b)'/>
  </svg>`,
)}`

// Chromium supports SVG refraction in backdrop-filter. Other browsers use the CSS frost.
export function GlassFilter() {
  useEffect(() => {
    if (!('userAgentData' in navigator)) return
    const root = document.documentElement
    root.dataset.glass = 'refract'
    return () => { delete root.dataset.glass }
  }, [])
  return (
    <svg aria-hidden="true" width="0" height="0" className="pointer-events-none absolute">
      <filter id="lg-refract" x="0" y="0" width="100%" height="100%" primitiveUnits="objectBoundingBox" colorInterpolationFilters="sRGB">
        <feImage href={MAP} x="0" y="0" width="1" height="1" preserveAspectRatio="none" result="map" />
        <feDisplacementMap in="SourceGraphic" in2="map" scale="0.022" xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </svg>
  )
}

export function GlassLens({ id }) {
  const reduceMotion = useReducedMotion()
  return (
    <motion.span
      layoutId={reduceMotion ? undefined : id}
      aria-hidden="true"
      transition={{ type: 'spring', stiffness: 410, damping: 30 }}
      className="glass-lens glass-choice-lens"
    />
  )
}

export function GlassOption({ selected, lensId, children, align = 'center', className = '', ...props }) {
  return (
    <button
      {...props}
      type="button"
      aria-pressed={selected}
      className={`glass-choice glass-focus inline-flex min-h-11 items-center rounded-xl px-3 py-2 text-sm font-medium leading-snug ${align === 'start' ? 'justify-start text-left' : 'justify-center'} ${className}`}
    >
      {selected && <GlassLens id={lensId} />}
      <span className="glass-choice-label inline-flex items-center gap-2">{children}</span>
    </button>
  )
}

// One delegated listener for the project surfaces, with no React renders on hover.
export function useGlassPointer(ref) {
  useEffect(() => {
    const root = ref.current
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const targets = '.glass-panel, .glass-control:not(:disabled), .glass-field:not(:disabled), .project-glass :is(.glass-choice, .glass-surface):not(:disabled)'
    let active = null
    let frame = 0

    function clear() {
      cancelAnimationFrame(frame)
      frame = 0
      if (active) active.removeAttribute('data-glass-hover')
      active = null
    }

    function move(event) {
      if (motion.matches || event.pointerType !== 'mouse' || event.buttons || !(event.target instanceof Element)) return
      const surface = event.target.closest(targets)
      if (surface !== active) {
        clear()
        active = surface
      }
      if (!surface) return
      const { clientX, clientY } = event
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        if (!root.contains(surface)) return clear()
        const box = surface.getBoundingClientRect()
        if (!box.width || !box.height) return
        const percent = (offset, size) => `${Math.max(0, Math.min(100, 100 * offset / size)).toFixed(1)}%`
        surface.style.setProperty('--glass-pointer-x', percent(clientX - box.left, box.width))
        surface.style.setProperty('--glass-pointer-y', percent(clientY - box.top, box.height))
        surface.setAttribute('data-glass-hover', '')
      })
    }

    function leave(event) {
      if (active && !active.contains(event.relatedTarget)) clear()
    }

    root.addEventListener('pointermove', move, { passive: true })
    root.addEventListener('pointerup', move, { passive: true })
    root.addEventListener('pointerout', leave, { passive: true })
    root.addEventListener('pointerdown', clear, { passive: true })
    root.addEventListener('pointercancel', clear, { passive: true })
    motion.addEventListener('change', clear)
    return () => {
      clear()
      root.removeEventListener('pointermove', move)
      root.removeEventListener('pointerup', move)
      root.removeEventListener('pointerout', leave)
      root.removeEventListener('pointerdown', clear)
      root.removeEventListener('pointercancel', clear)
      motion.removeEventListener('change', clear)
    }
  }, [ref])
}
