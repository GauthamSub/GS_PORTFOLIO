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

function Roadster({ progress, fire, still, id }) {
  const flame = useTransform(fire, value => {
    const power = still ? .8 : clamp(value)
    return `scale(${.22 + power * .78} ${.64 + power * .36})`
  })
  const turn = useTransform(progress, value => `rotate(${still ? 25 : clamp(value) * 420})`)
  const visible = useTransform(fire, value => still ? .9 : clamp(value))
  return <>
    <defs>
      <linearGradient id={`${id}-jet`} x1="0" y1="0" x2="-29" y2="0" gradientUnits="userSpaceOnUse">
        <stop stopColor="var(--plume-core, #fff3d6)" />
        <stop offset=".38" stopColor="var(--plume-mid, #e9b654)" />
        <stop offset="1" stopColor="var(--plume-edge, #b7791f)" stopOpacity="0" />
      </linearGradient>
      <linearGradient id={`${id}-body`} x1="0" x2="0" y1="52" y2="97" gradientUnits="userSpaceOnUse">
        <stop stopColor="var(--model-light)" />
        <stop offset=".45" stopColor="var(--model-mid)" />
        <stop offset=".56" stopColor="var(--model-light)" />
        <stop offset="1" stopColor="var(--model-mid)" />
      </linearGradient>
    </defs>
    <path d="M20 107H176" {...edge} strokeOpacity=".26" />
    <g transform="translate(31 91)">
      <ScrollTransform value={flame} opacity={visible} data-plume="automotive" stroke="none">
        <path d="M0 -3C-10 -6 -18 -2 -29 -3C-22 -1 -21 0 -29 2C-19 1 -11 6 0 3Z" fill={`url(#${id}-jet)`} />
        <path d="M-1 -1.5Q-7 -2 -15 0Q-7 2 -1 1.5ZM-16 0L-20 -1L-24 0L-20 1Z" fill="var(--plume-core, #fff3d6)" fillOpacity=".88" />
      </ScrollTransform>
    </g>
    <g {...line} strokeLinejoin="round" strokeLinecap="round">
      {/* The body encloses separate wheel openings, with the front pointing right. */}
      <path d="M29 88L31 77Q34 70 49 69L63 67L77 55Q86 48 100 51Q108 53 122 66L148 70Q163 72 168 79L173 82L169 93L152 97A13 13 0 0 0 126 97H66A13 13 0 0 0 40 97L29 94Z" fill={`url(#${id}-body)`} />
      <path d="M68 67L81 57Q90 52 99 55Q106 57 116 66L72 68Z" fill="var(--model-dark)" />
      <path d="M96 55L101 67M80 58Q88 54 95 56M116 67L122 69M104 69L107 71H114L116 69L113 67Z" {...edge} />
      <path d="M35 75Q50 69 63 74M65 75Q100 72 127 74Q143 69 157 77M67 91H121L126 86M76 76L73 89H114L123 76M82 77H91" {...edge} />
      <path d="M31 77H43L38 81H30Z M154 77L165 79L171 82L161 82Z" fill="var(--plume-core)" strokeWidth=".8" />
      <path d="M30 86H38L34 92H28M158 90L169 87M154 95L173 91M69 96H123" strokeWidth="1" />
      {[53, 139].map(x => (
        <g key={x} transform={`translate(${x} 95)`}>
          <circle r="11.3" fill="var(--model-dark)" />
          <circle r="8.2" fill="var(--model-mid)" strokeWidth=".8" />
          <ScrollTransform value={turn} data-wheel-spokes>
            {[0, 60, 120, 180, 240, 300].map(angle => (
              <path key={angle} d="M-.8 -2.2L-2.3 -7H-.9L.8 -2.5L1.1 -7H2.2L1 -2.2Z" transform={`rotate(${angle})`} fill="currentColor" stroke="none" fillOpacity=".8" />
            ))}
          </ScrollTransform>
          <circle r="2.1" fill="var(--model-dark)" strokeWidth=".8" />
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
  const visible = useTransform(fire, value => still ? .9 : clamp(value))
  return <>
    <defs>
      <linearGradient id={`${id}-jet`} x1="0" y1="0" x2="0" y2="55" gradientUnits="userSpaceOnUse">
        <stop stopColor="var(--plume-core, #fff3d6)" />
        <stop offset=".38" stopColor="var(--plume-mid, #e9b654)" />
        <stop offset="1" stopColor="var(--plume-edge, #b7791f)" stopOpacity="0" />
      </linearGradient>
      <linearGradient id={`${id}-body`} x1="73" x2="107" y1="0" y2="0" gradientUnits="userSpaceOnUse">
        <stop stopColor="var(--model-mid)" />
        <stop offset=".36" stopColor="var(--model-light)" />
        <stop offset="1" stopColor="var(--model-dark)" />
      </linearGradient>
    </defs>
    <g transform="translate(90 88)">
      <ScrollTransform value={flame} opacity={visible} data-plume="aerospace" stroke="none">
        <path d="M-9 0C-15 12 -8 21 -10 30Q-11 40 0 56Q11 40 10 30C8 21 15 12 9 0Z" fill={`url(#${id}-jet)`} />
        <path d="M-6 0Q-8 9 -3 17L0 30L3 17Q8 9 6 0Z" fill="var(--plume-mid)" fillOpacity=".7" />
        <path d="M-5 1Q-6 6 0 13Q6 6 5 1ZM-3 15L0 12L3 15L0 22Z" fill="var(--plume-core)" />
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
    {kind === 'automotive' ? <Roadster progress={progress} fire={fire} still={still} id={id} /> : kind === 'aerospace' ? <Rocket progress={progress} fire={fire} still={still} id={id} /> : <RobotArm progress={progress} still={still} />}
  </svg>
}
