import { createElement, useId, useLayoutEffect, useRef } from 'react'
import { useTransform } from 'framer-motion'

const clamp = value => Math.max(0, Math.min(1, Number(value)))
const line = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, vectorEffect: 'non-scaling-stroke' }
const edge = { ...line, strokeWidth: .8, strokeOpacity: .65 }

// Motion treats `transform` as CSS, which cannot express SVG pivot syntax.
// Bind these attributes natively to keep every local mechanical pivot exact.
function ScrollTransform({ as = 'g', value, opacity, ...props }) {
  const ref = useRef(null)
  useLayoutEffect(() => {
    const bind = (motionValue, attribute) => {
      if (!motionValue) return () => {}
      const apply = next => ref.current?.setAttribute(attribute, String(next))
      apply(motionValue.get())
      return motionValue.on('change', apply)
    }
    const stopTransform = bind(value, 'transform')
    const stopOpacity = bind(opacity, 'opacity')
    return () => { stopTransform(); stopOpacity() }
  }, [value, opacity])
  return createElement(as, { ...props, ref, transform: value.get(), opacity: opacity?.get() })
}

function JetGradient({ id, x2 = 0, y2 = 0 }) {
  return (
    <linearGradient id={id} x1="0" y1="0" x2={x2} y2={y2} gradientUnits="userSpaceOnUse">
      <stop stopColor="#ff7056" />
      <stop offset=".32" stopColor="#ff293f" />
      <stop offset=".74" stopColor="#ec123f" />
      <stop offset="1" stopColor="#bf0039" stopOpacity="0" />
    </linearGradient>
  )
}

function Coupe({ progress, fire, still, id }) {
  const flame = useTransform(fire, value => {
    const power = still ? .8 : clamp(value)
    return `scale(${.40 + power * .60} ${.72 + power * .28})`
  })
  const turn = useTransform(progress, value => `rotate(${still ? 24 : clamp(value) * 432})`)
  const visible = useTransform(fire, value => still ? .95 : Math.sqrt(clamp(value)))
  return <>
    <defs>
      <JetGradient id={`${id}-jet`} x2={-34} />
      <linearGradient id={`${id}-body`} x1="0" y1="55" x2="0" y2="102" gradientUnits="userSpaceOnUse">
        <stop stopColor="var(--model-light)" />
        <stop offset=".55" stopColor="var(--model-mid)" />
        <stop offset="1" stopColor="var(--model-dark)" />
      </linearGradient>
    </defs>
    <g transform="translate(37 90)">
      <ScrollTransform value={flame} opacity={visible} data-plume="automotive" stroke="none">
        <path d="M1 -2.6C-11 -7 -20 -3 -34 -4C-23 -1 -26 1 -35 4C-22 2 -14 7 1 3.2Z" fill={`url(#${id}-jet)`} />
        <path d="M1 -1.4C-6 -3.2 -11 -1.5 -19 0C-11 1.5 -6 3 1 1.7Z" fill="#ff9c87" />
        <path d="M-22 -1L-27 -1.6L-30 0L-26 1Z" fill="#ff4254" fillOpacity=".86" />
      </ScrollTransform>
    </g>
    <g {...line} strokeLinejoin="round" strokeLinecap="round" data-coupe-profile>
      {/* Trace the rendered coupe's fastback roof, rear haunch and low nose. */}
      <path
        d="M34 76Q34 71 40 69L59 65C74 61 84 55 96 55C107 55 118 61 128 65C137 66 151 68 161 72Q169 76 173 82Q176 86 173 92L161 96C161 86 156 80 148 80C140 80 135 87 137 97L84 101C86 90 81 82 72 82C63 82 57 89 59 100L45 98Q34 95 33 90Z"
        fill={`url(#${id}-body)`}
      />
      <path d="M61 70C75 64 85 58 96 58C106 58 115 62 124 68C110 69 87 72 68 73Q62 73 61 70Z" fill="var(--model-dark)" />
      <path d="M87 61L91 71M114 64L110 70M124 68L129 71L126 73L119 72Z" {...edge} />
      <path d="M36 84C46 86 51 84 58 80C70 75 84 75 99 74C120 73 135 72 145 74Q157 74 168 80M91 75L90 93L120 91L129 74M99 78L107 77M84 97L136 94" {...edge} />
      <path d="M35 77Q45 82 55 80M157 74Q167 78 170 83Q163 82 159 79Z" strokeWidth="1.1" fill="var(--model-light)" />
      <path d="M34 89L40 91M164 90L171 87" {...edge} />
      {[[72, 93], [148, 91]].map(([x, y]) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <circle r="10.5" fill="var(--model-dark)" />
          <circle r="7.4" fill="var(--model-mid)" strokeWidth=".8" />
          <ScrollTransform value={turn} data-wheel-spokes>
            <path d="M0 -7V7M-6.06 -3.5L6.06 3.5M-6.06 3.5L6.06 -3.5" strokeWidth=".8" vectorEffect="non-scaling-stroke" />
          </ScrollTransform>
          <circle r="1.7" fill="var(--model-light)" strokeWidth=".6" />
        </g>
      ))}
    </g>
  </>
}

function Rocket({ progress, fire, still, id }) {
  const flame = useTransform([progress, fire], ([position, power]) => {
    const p = still ? 1 : clamp(position), f = still ? .8 : clamp(power)
    const ripple = still ? 0 : Math.sin(p * 38 + 1.4) * .028 * f
    return `scale(${(.65 + f * .35 - ripple).toFixed(4)} ${(.22 + f * .78 + ripple).toFixed(4)})`
  })
  const visible = useTransform(fire, value => still ? .95 : Math.sqrt(clamp(value)))
  return <>
    <defs>
      <JetGradient id={`${id}-jet`} y2={55} />
      <linearGradient id={`${id}-body`} x1="73" x2="107" y1="0" y2="0" gradientUnits="userSpaceOnUse">
        <stop stopColor="var(--model-mid)" />
        <stop offset=".36" stopColor="var(--model-light)" />
        <stop offset="1" stopColor="var(--model-dark)" />
      </linearGradient>
    </defs>
    <g transform="translate(90 88)">
      <ScrollTransform value={flame} opacity={visible} data-plume="aerospace" stroke="none">
        <path d="M-9 0C-15 12 -8 21 -10 30Q-11 40 0 56Q11 40 10 30C8 21 15 12 9 0Z" fill={`url(#${id}-jet)`} />
        <path d="M-6 0Q-8 9 -3 17L0 30L3 17Q8 9 6 0Z" fill="#ff4254" fillOpacity=".7" />
        <path d="M-5 1Q-6 6 0 13Q6 6 5 1ZM-3 15L0 12L3 15L0 22Z" fill="#ff9c87" />
      </ScrollTransform>
    </g>
    <g {...line} strokeLinecap="round" strokeLinejoin="round">
      <path d="M74 56L61 75L58 91L65 87L78 75ZM106 56L119 75L122 91L115 87L102 75Z" fill="var(--model-mid)" />
      <path d="M90 12C79 24 74 36 74 49V72L79 80H101L106 72V49C106 36 101 24 90 12Z" fill={`url(#${id}-body)`} />
      <path d="M78 31Q90 27 102 31M75 57H105M74 72H106M80 62H100V67H80Z" {...edge} />
      <path d="M83 35Q81 41 81 52M101 36V53M68 76L63 83M112 76L117 83" {...edge} />
      <path d="M83 80L81 88H99L97 80Z" fill="var(--model-dark)" />
      <path d="M81 88H99M84 84H96" strokeWidth="1" />
    </g>
  </>
}

function RobotArm({ progress, still }) {
  const shoulder = useTransform(progress, value => `rotate(${-28 + (still ? 1 : clamp(value)) * 66} 0 0)`)
  const elbow = useTransform(progress, value => `rotate(${85 - (still ? 1 : clamp(value)) * 140} 0 0)`)
  const wrist = useTransform(progress, value => `rotate(${-45 + (still ? 1 : clamp(value)) * 100} 0 0)`)
  const upperJaw = useTransform(progress, value => `translate(0 ${-2 - (still ? 1 : clamp(value)) * 6})`)
  const lowerJaw = useTransform(progress, value => `translate(0 ${2 + (still ? 1 : clamp(value)) * 6})`)
  return <g {...line} strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 139H78" {...edge} strokeOpacity=".26" />
    <path d="M28 135L33 131H67L72 135V139H28Z" fill="var(--model-dark)" />
    <path d="M37 131L39 123L45 119H55L61 123L63 131Z" fill="var(--model-mid)" />
    <path d="M40 129H60M33 135H67" {...edge} />
    <g transform="translate(50 120)">
      <ScrollTransform value={shoulder} data-joint="shoulder" data-arm-joint="shoulder">
        <path d="M-8 -4L-6 -19L-6 -37L-3 -43H4L7 -38L6 -20L9 -5Z" fill="var(--model-mid)" />
        <path d="M-4 -9L-3 -20V-36H2V-20L4 -9Z" fill="var(--model-light)" strokeWidth=".7" />
        <circle r="8.1" fill="var(--model-dark)" />
        <circle r="4.2" fill="var(--model-light)" strokeWidth=".8" />
        <path d="M-1 0H1M0 -1V1" strokeWidth=".7" />
        <g transform="translate(0 -45)">
          <ScrollTransform value={elbow} data-joint="elbow" data-arm-joint="elbow">
            <path d="M3 -6H17L31 -4H40V4H31L17 6H3Z" fill="var(--model-mid)" />
            <path d="M11 -2H19L31 -1H37V1H31L19 2H11Z" fill="var(--model-light)" strokeWidth=".6" />
            <circle r="6.8" fill="var(--model-dark)" />
            <circle r="3.2" fill="var(--model-light)" strokeWidth=".8" />
            <g transform="translate(45 0)">
              <ScrollTransform value={wrist} data-joint="wrist" data-arm-joint="wrist">
                <path d="M2 -3H9L11 -8H16V8H11L9 3H2Z" fill="var(--model-mid)" />
                <circle r="5.4" fill="var(--model-dark)" />
                <circle r="2.2" fill="var(--model-light)" strokeWidth=".8" />
                <g data-joint="gripper" data-arm-joint="gripper">
                  <ScrollTransform as="path" value={upperJaw} d="M15 -1H22L27 1L29 4H25L21 2H15Z" fill="var(--model-mid)" strokeWidth=".8" />
                  <ScrollTransform as="path" value={lowerJaw} d="M15 1H22L27 -1L29 -4H25L21 -2H15Z" fill="var(--model-mid)" strokeWidth=".8" />
                </g>
              </ScrollTransform>
            </g>
          </ScrollTransform>
        </g>
      </ScrollTransform>
    </g>
  </g>
}

// Every frame comes from scroll values supplied by ScrollBridge. There are no
// time-based plume loops, so reduced motion and an idle scroll remain still.
export default function BridgeArtwork({ kind, progress, fire, still }) {
  const id = `bridge-plume-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`
  return <svg viewBox="0 0 180 160" fill="none" stroke="currentColor" className="block h-auto w-full overflow-visible" aria-hidden="true" data-artwork={kind} data-kind={kind}>
    {kind === 'automotive' ? <Coupe progress={progress} fire={fire} still={still} id={id} /> : kind === 'aerospace' ? <Rocket progress={progress} fire={fire} still={still} id={id} /> : <RobotArm progress={progress} still={still} />}
  </svg>
}
