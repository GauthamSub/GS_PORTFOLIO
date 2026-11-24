import { useCallback, useEffect, useRef, useState } from 'react'

// One automatic demo per case-study slider.
//
//   idle ──(section mostly in view, after `delay`)──▶ demonstrating ──▶ idle (done)
//                                                       │  ▲
//                                              Pause    ▼  │ Resume
//                                                      paused
//   any phase ──(pointerdown / touchstart / focus / key on the control)──▶ manual
//
// The demo starts once per mount and never restarts on its own; Replay runs it
// once more. Leaving the viewport or hiding the tab freezes it in place (the
// status reads Paused) and it carries on when the section is back. Under
// prefers-reduced-motion the slider stays still, even if the preference changes
// during a demonstration. Re-enabling motion lets the visitor replay it.

const VIEW_SHARE = 0.6 // of the section, or of the viewport for tall sections
const MAX_STEP_MS = 50 // a long frame gap (tab switch, jank) never skips ahead

export const ease = (t) => (1 - Math.cos(Math.PI * t)) / 2

// Path through waypoints: each leg eased, leg time proportional to its length.
export function through(points) {
  const legs = points.slice(1).map((v, i) => Math.abs(v - points[i]))
  const total = legs.reduce((a, b) => a + b, 0) || 1
  return (p) => {
    let at = p * total
    for (let i = 0; i < legs.length; i += 1) {
      if (at <= legs[i] || i === legs.length - 1) {
        const k = legs[i] ? Math.min(at / legs[i], 1) : 1
        return points[i] + (points[i + 1] - points[i]) * ease(k)
      }
      at -= legs[i]
    }
    return points[points.length - 1]
  }
}

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'

export default function useDemoSlider({ ref, initial, path, duration, delay = 900, round = Math.round }) {
  const [reduce, setReduce] = useState(() => window.matchMedia(REDUCED_MOTION_QUERY).matches)
  const [value, setValue] = useState(initial)
  const [phase, setPhase] = useState('idle') // idle | demonstrating | paused | manual
  const [visible, setVisible] = useState(false)
  const [ran, setRan] = useState(false)
  const phaseRef = useRef(phase)
  const progress = useRef(0)
  const pathRef = useRef(path)
  const roundRef = useRef(round)
  pathRef.current = path
  roundRef.current = round

  const go = useCallback((next) => {
    phaseRef.current = next
    setPhase(next)
  }, [])

  useEffect(() => {
    const media = window.matchMedia(REDUCED_MOTION_QUERY)
    const update = () => {
      setReduce(media.matches)
      if (media.matches && ['demonstrating', 'paused'].includes(phaseRef.current)) {
        go('idle')
      }
    }
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [go])

  // "Visible" = most of the section on screen and the tab in front.
  useEffect(() => {
    const el = ref.current
    if (!el) return undefined
    let inView = false
    const update = () => setVisible(inView && !document.hidden)
    const io = new IntersectionObserver(
      ([entry]) => {
        const viewport = entry.rootBounds?.height ?? window.innerHeight
        const need = VIEW_SHARE * Math.min(entry.boundingClientRect.height, viewport)
        inView = entry.isIntersecting && entry.intersectionRect.height >= need
        update()
      },
      { threshold: Array.from({ length: 21 }, (_, i) => i / 20) },
    )
    io.observe(el)
    document.addEventListener('visibilitychange', update)
    return () => {
      io.disconnect()
      document.removeEventListener('visibilitychange', update)
    }
  }, [ref])

  // First substantial view: hold the initial state briefly, then demonstrate once.
  useEffect(() => {
    if (reduce || ran || !visible || phase !== 'idle') return undefined
    const timer = setTimeout(() => {
      if (phaseRef.current !== 'idle' || window.matchMedia(REDUCED_MOTION_QUERY).matches) return
      progress.current = 0
      setRan(true)
      go('demonstrating')
    }, delay)
    return () => clearTimeout(timer)
  }, [reduce, ran, visible, phase, delay, go])

  // Frame-rate independent sweep: progress advances by real elapsed time.
  const running = phase === 'demonstrating' && visible && !reduce
  useEffect(() => {
    if (!running) return undefined
    let frame
    let last
    const tick = (t) => {
      if (phaseRef.current !== 'demonstrating') return
      const dt = last === undefined ? 0 : Math.min(t - last, MAX_STEP_MS)
      last = t
      progress.current = Math.min(progress.current + dt / duration, 1)
      setValue(roundRef.current(pathRef.current(progress.current)))
      if (progress.current < 1) frame = requestAnimationFrame(tick)
      else go('idle')
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [running, duration, go])

  // The visitor's first touch wins, at whatever value they chose.
  const takeover = useCallback(() => {
    if (phaseRef.current !== 'manual') go('manual')
  }, [go])
  const set = useCallback(
    (next) => {
      takeover()
      setValue(next)
    },
    [takeover],
  )

  const status = phase === 'demonstrating' && !visible ? 'paused' : phase
  return {
    value,
    set,
    status,
    phase,
    ran,
    reduce,
    initial,
    // Don't announce every animation frame.
    live: status === 'demonstrating' ? 'off' : 'polite',
    takeover,
    pause: () => go('paused'),
    resume: () => go('demonstrating'),
    replay: () => {
      progress.current = 0
      setValue(roundRef.current(pathRef.current(0)))
      setRan(true)
      go('demonstrating')
    },
    reset: () => {
      setRan(true)
      setValue(initial)
      go('idle')
    },
    inputProps: {
      value,
      onChange: (event) => set(Number(event.target.value)),
      onPointerDown: takeover,
      onTouchStart: takeover,
      onFocus: takeover,
      onKeyDown: takeover,
    },
  }
}
