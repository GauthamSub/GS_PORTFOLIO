import { useId, useRef } from 'react'
import useDemoSlider, { through } from '../lib/useDemoSlider.js'
import { slider } from '../lib/controls.js'
import { DemoControls, TrackMarks } from './DemoSliderParts.jsx'

// Rocker-bogie on one side, after the PDR side-view concept sketch: the rocker
// carries the front wheel and, at its rear end, the bogie pivot; the bogie
// carries the middle and rear wheels. Units are centimetres, rover facing
// right. Sketch values: 1.5 m wheelbase, 0.2 m wheels. Link offsets are
// illustrative, so this is a conceptual motion model, not the NX geometry.
//
// Wheel centres follow the terrain (a step under this side only, the far side
// on flat ground); the bogie and rocker are rigid links solved from them with
// small horizontal shifts ignored. The differential sets chassis pitch to the
// mean of the two rocker angles: here half of this side's. On first view, the
// demo slows at each wheel crossing. The figure and slider take manual input.

const INK = '#DCE7EE'
const DIM = '#91A8B6'
const CYAN = '#00E5FF'
const R = 10 // wheel radius
const STEP_H = 14 // step height, under one wheel diameter
const STEP_X = 260 // step edge, world x
const X = { rear: 0, mid: 55, front: 150 }
const BOGIE_PIVOT = [27.5, 30] // from the rear wheel centre, at rest
const ROCKER = { pivot: [57.5, 22], knee: [122.5, 0], front: [122.5, -30] } // from the bogie pivot, at rest
// Slider: front-wheel centre relative to the step edge, in cm.
const RANGE = [-35, 180]
const START = -26
// Front, middle and rear wheel centres over the step edge.
const MARKS = [
  { at: 0, label: 'F 0 cm' },
  { at: X.front - X.mid, label: 'M 95 cm' },
  { at: X.front - X.rear, label: 'R 150 cm' },
]
const DEMO = through([START, ...MARKS.map(({ at }) => at + 4), RANGE[1]])
const hundredths = (value) => Math.round(value * 100) / 100

const ground = (x) => {
  const u = Math.min(Math.max((x - (STEP_X - R)) / R, 0), 1)
  return (STEP_H * (1 - Math.cos(Math.PI * u))) / 2
}
const rot = ([x, y], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]
const add = (a, b) => [a[0] + b[0], a[1] + b[1]]
const deg = (a) => (a * 180) / Math.PI
const clamp = (v) => Math.min(Math.max(v, RANGE[0]), RANGE[1])

// Arc length of the same rounded profile used for the illustration. Wheel
// rotation follows travel in either direction, including during a scrub.
const arcSamples = [0]
for (let i = 1; i <= R * 2; i += 1) {
  const x = STEP_X - R + i / 2
  arcSamples.push(arcSamples[i - 1] + Math.hypot(0.5, ground(x) - ground(x - 0.5)))
}
function roll(x) {
  const at = Math.min(Math.max((x - STEP_X + R) * 2, 0), R * 2)
  const index = Math.min(Math.floor(at), arcSamples.length - 2)
  const climb = arcSamples[index] + (at - index) * (arcSamples[index + 1] - arcSamples[index])
  return deg((x + climb - at / 2) / R)
}

function solve(position) {
  const d = STEP_X + position - X.front
  const wheel = (x) => [d + x, R + ground(d + x)]
  const rear = wheel(X.rear)
  const mid = wheel(X.mid)
  const front = wheel(X.front)
  const bogie = Math.atan2(mid[1] - rear[1], X.mid - X.rear)
  const bp = add(rear, rot(BOGIE_PIVOT, bogie))
  const rest = Math.atan2(ROCKER.front[1], ROCKER.front[0])
  const rocker = Math.atan2(front[1] - bp[1], front[0] - bp[0]) - rest
  const at = (p) => add(bp, rot(p, rocker))
  return { d, rear, mid, front, bp, bogie, rocker, pivot: at(ROCKER.pivot), knee: at(ROCKER.knee), pitch: rocker / 2 }
}

const TREAD = Array.from({ length: 18 }, (_, i) => i * 20)
const SPOKES = [0, 60, 120, 180, 240, 300]

function RoverWheel({ point, x, id }) {
  return (
    <g transform={`translate(${point})`}>
      <circle cy="0.5" r={R} fill="#090E15" stroke="#05080F" strokeWidth="1.3" />
      <g transform={`rotate(${roll(x)})`}>
        <circle r="9.6" fill={`url(#${id}-tire)`} stroke="#64758A" strokeWidth="0.45" />
        <g fill="none" stroke="#8496A9" strokeOpacity="0.8" strokeWidth="0.62">
          {TREAD.map((angle) => <path key={angle} d="M-1.1 -9.2L0.8 -7.8" transform={`rotate(${angle})`} />)}
        </g>
        <circle r="6.8" fill="#101A26" stroke="#71889C" strokeWidth="0.55" />
        <circle r="5.7" fill="#162533" />
        <g stroke="#8DA5B8" strokeWidth="1.1" strokeLinecap="round">
          {SPOKES.map((angle) => <path key={angle} d="M0 -2.1V-5.3" transform={`rotate(${angle})`} />)}
        </g>
        <circle r="2.7" fill={INK} stroke="#263A4D" strokeWidth="0.55" />
        <circle r="0.9" fill="#344A5C" />
      </g>
    </g>
  )
}

function Chassis({ point, pitch, id }) {
  return (
    <g transform={`translate(${point}) rotate(${-deg(pitch)})`} strokeLinejoin="round">
      {/* A shallow extrusion gives the side elevation visible deck and end faces. */}
      <path d="M-75-21L-67-28H72L78-21L77 0L68 7H-68L-75 1Z" fill="#112534" stroke="#506A7C" strokeWidth="0.75" />
      <path d="M-75-21L-67-28H72L78-21Z" fill="#426074" stroke="#718DA0" strokeWidth="0.55" />
      <path d="M-75-21H78V-3L68 7H-68L-75 1Z" fill={`url(#${id}-body)`} stroke="#A5B7C6" strokeWidth="0.7" />
      <path d="M-71 0H72M-54-19V-4M37-19V-4" fill="none" stroke="#A1B5C6" strokeOpacity=".3" strokeWidth="0.6" />
      <path d="M-68-16H-59M-68-13H-59M-68-10H-59M43-15H69M43-11H69M43-7H69" fill="none" stroke="#0B1924" strokeWidth="1" strokeLinecap="round" />
      <path d="M77-15H80V-8H77" fill="#CFE4E8" stroke="#425E70" strokeWidth="0.65" />
      <path d="M-2-25L6-29H54L48-25Z" fill="#253E53" stroke="#86A5B9" strokeWidth="0.5" />
      <path d="M9-25L16-29M20-25L27-29M31-25L38-29M42-25L49-29" stroke="#97B8CB" strokeOpacity=".66" strokeWidth="0.4" />
      <path d="M-38-26V-39L-30-43" fill="none" stroke="#ADBFCD" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M-38-44H-26L-24-41L-27-37H-38Z" fill="#355469" stroke="#C2D5DE" strokeWidth="0.6" />
      <path d="M-30-41H-26" stroke="#9AE8EE" strokeWidth="1.1" />
    </g>
  )
}

export default function RockerBogie() {
  const figureRef = useRef(null)
  const demo = useDemoSlider({ ref: figureRef, initial: START, path: DEMO, duration: 7300, round: hundredths })
  const position = demo.value
  const displayedPosition = Math.round(position)
  const id = useId()
  const last = useRef(null)
  const dragged = useRef(START) // unrounded drag position, cm
  const s = solve(position)

  // Horizontal drag drives the rover, in viewBox units (cm) per pixel.
  const drag = {
    onPointerDown: (event) => {
      if (!event.isPrimary || event.button !== 0) return
      demo.takeover()
      dragged.current = position
      last.current = event.clientX
      event.currentTarget.setPointerCapture(event.pointerId)
    },
    onPointerMove: (event) => {
      if (last.current === null) return
      const svg = event.currentTarget
      const scale = svg.viewBox.baseVal.width / svg.getBoundingClientRect().width
      const dx = (event.clientX - last.current) * scale
      last.current = event.clientX
      dragged.current = clamp(dragged.current + dx)
      demo.set(hundredths(dragged.current))
    },
    onPointerUp: () => (last.current = null),
    onPointerCancel: () => (last.current = null),
    onLostPointerCapture: () => (last.current = null),
  }

  // World to screen: y up becomes y down; the camera follows the rover.
  const cx = s.d + 75
  const P = ([x, y]) => `${(x - cx).toFixed(1)} ${(-y).toFixed(1)}`
  const slope = Array.from({ length: R * 2 + 1 }, (_, i) => STEP_X - R + i / 2)
  const terrain = [cx - 130, ...slope, cx + 130].map((x, i) => `${i ? 'L' : 'M'}${P([x, ground(x)])}`).join('')
  const bogieLink = `M${P(s.mid)}L${P(s.bp)}L${P(add(s.rear, rot([0, 22], s.bogie)))}L${P(s.rear)}`
  const rockerLink = `M${P(s.bp)}L${P(s.pivot)}L${P(s.knee)}L${P(s.front)}`
  const stepX = STEP_X - cx
  const lift = (w) => (w[1] - R).toFixed(0)

  return (
    <div ref={figureRef} className="min-w-0" data-rocker-bogie>
      <div className="overflow-hidden rounded-sm border border-white/10 bg-obsidian">
        <svg
          viewBox="-130 -122 260 148"
          role="img"
          aria-label={`Front wheel ${Math.abs(displayedPosition)} centimetres ${displayedPosition < 0 ? 'before' : 'past'} the ${STEP_H} centimetre step edge. Rocker ${deg(s.rocker).toFixed(1)} degrees, chassis ${deg(s.pitch).toFixed(1)} degrees.`}
          className="block w-full cursor-ew-resize touch-pan-y select-none"
          {...drag}
        >
          <defs>
            <linearGradient id={`${id}-stage`} x2="0" y2="1">
              <stop stopColor="#0A111B" />
              <stop offset="1" stopColor="#102436" />
            </linearGradient>
            <linearGradient id={`${id}-body`} x2="0" y2="1">
              <stop stopColor="#89A5B7" />
              <stop offset=".18" stopColor="#58758A" />
              <stop offset="1" stopColor="#253B4D" />
            </linearGradient>
            <radialGradient id={`${id}-tire`}>
              <stop offset=".6" stopColor="#263849" />
              <stop offset=".83" stopColor="#0B1521" />
              <stop offset="1" stopColor="#324557" />
            </radialGradient>
            <linearGradient id={`${id}-soil`} x2="0" y2="1">
              <stop stopColor="#26313A" />
              <stop offset="1" stopColor="#141C25" />
            </linearGradient>
            <pattern id={`${id}-grid`} width="10" height="10" patternUnits="userSpaceOnUse">
              <path d="M10 0H0V10" fill="none" stroke="#91A8B6" strokeOpacity=".15" strokeWidth=".45" />
            </pattern>
            <pattern id={`${id}-grain`} width="15" height="8" patternUnits="userSpaceOnUse">
              <path d="M1 3h3M8 6h1.5M13 2h1" stroke="#A7B7BB" strokeOpacity=".2" strokeWidth=".6" strokeLinecap="round" />
            </pattern>
          </defs>
          <rect x="-130" y="-122" width="260" height="148" fill={`url(#${id}-stage)`} />
          <rect x="-130" y="-122" width="260" height="148" fill={`url(#${id}-grid)`} />
          <path d={`${terrain}V26H-130Z`} fill={`url(#${id}-soil)`} />
          <path d={`${terrain}V26H-130Z`} fill={`url(#${id}-grain)`} />
          <path d={terrain} fill="none" stroke="#98ABB8" strokeWidth="0.85" />
          <path d={`M${stepX} -${STEP_H}V13`} stroke={CYAN} strokeOpacity=".6" strokeWidth=".6" strokeDasharray="2 2" />
          <Chassis point={P(s.pivot)} pitch={s.pitch} id={id} />
          <g fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d={bogieLink} stroke="#050B11" strokeWidth="6.2" />
            <path d={bogieLink} stroke="#198EA3" strokeWidth="4.4" />
            <path d={bogieLink} stroke="#81E2EE" strokeOpacity=".8" strokeWidth="1.25" />
            <path d={rockerLink} stroke="#050B11" strokeWidth="7" />
            <path d={rockerLink} stroke="#7892A6" strokeWidth="5.1" />
            <path d={rockerLink} stroke={INK} strokeOpacity=".8" strokeWidth="1.4" />
          </g>
          {[s.rear, s.mid, s.front].map((w, i) => (
            <RoverWheel key={i} point={P(w)} x={w[0]} id={id} />
          ))}
          {[s.pivot, s.bp].map((p, i) => (
            <g key={i} transform={`translate(${P(p)})`}>
              <circle r="3.7" fill="#122230" stroke={i ? '#80DFED' : INK} strokeWidth="0.8" />
              <circle r="1.3" fill={i ? '#80DFED' : INK} />
            </g>
          ))}
          <g fill={DIM} fontSize="6.5" className="font-mono" textAnchor="middle">
            <text x={Math.min(Math.max(stepX, -103), 103)} y="21">{STEP_H} cm step</text>
          </g>
        </svg>
      </div>

      <div className="mt-3">
        <label htmlFor={id} className="flex justify-between font-mono text-[11px] text-ti-300">
          Front wheel relative to step <output htmlFor={id} className="shrink-0 tabular-nums text-white">{displayedPosition} cm</output>
        </label>
        <input
          id={id}
          type="range"
          min={RANGE[0]}
          max={RANGE[1]}
          {...demo.inputProps}
          value={displayedPosition}
          aria-valuetext={`${Math.abs(displayedPosition)} centimetres ${displayedPosition < 0 ? 'before' : 'past'} the step edge`}
          className={slider}
        />
        <TrackMarks min={RANGE[0]} max={RANGE[1]} marks={MARKS} />
      </div>
      <div className="mt-2">
        <DemoControls demo={demo} />
      </div>
      <dl className="mt-2 grid grid-cols-3 gap-2 font-mono text-[11px]" aria-live={demo.live}>
        {[
          ['Lift F/M/R', `${lift(s.front)}/${lift(s.mid)}/${lift(s.rear)} cm`],
          ['Rocker', `${deg(s.rocker).toFixed(1)}°`],
          ['Chassis', `${deg(s.pitch).toFixed(1)}°`],
        ].map(([k, v]) => (
          <div key={k}>
            <dt className="text-ti-400">{k}</dt>
            <dd className="tabular-nums text-white">{v}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-2 text-sm leading-relaxed text-ti-300">
        The step is under this side only. The differential averages both rockers, so the chassis pitches half as far as the rocker. Link offsets are illustrative.
      </p>
    </div>
  )
}
