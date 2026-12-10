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
