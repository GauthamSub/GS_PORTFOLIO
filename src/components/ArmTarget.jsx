import { useId, useRef, useState } from 'react'
import { control } from '../lib/controls.js'
import { L1, L2 } from '../lib/samplingArm.js'

// Planar two-link inverse kinematics for the sampling arm. Link lengths are the
// NX drawing's (Shovel Arm NX.png). Not documented, so stated as assumptions:
// the shoulder mount (placed at the origin), joint limits (none: free rotation)
// and the plane of motion. Unreachable targets are flagged; links never stretch.

const S = 0.068 // svg units per mm
const TARGET_LIMIT = 2400
const HALF_VIEW = 176 // room for the target marker at either coordinate limit
const MAX = L1 + L2
const MIN = Math.abs(L1 - L2)
const CYAN = '#00E5FF'
const INK = '#DCE7EE'
const DIM = '#91A8B6'
const RED = '#F87171'
const deg = (a) => (a * 180) / Math.PI
const clampTarget = (value) => Math.max(-TARGET_LIMIT, Math.min(TARGET_LIMIT, value))

export function solve([x, y]) {
  const r = Math.hypot(x, y)
  const reachable = r <= MAX && r >= MIN && r > 0
  if (!reachable) {
    // Point the straight (or folded) arm at the target, at its true length.
    const q1 = Math.atan2(y, x)
    const folded = r < MIN
    const q2 = folded ? Math.PI : 0
    const elbow = [L1 * Math.cos(q1), L1 * Math.sin(q1)]
    const tip = [elbow[0] + L2 * Math.cos(q1 + q2), elbow[1] + L2 * Math.sin(q1 + q2)]
    return { r, reachable, miss: folded ? MIN - r : r - MAX, folded, poses: [{ q1, q2, elbow, tip }] }
  }
  const c2 = Math.min(1, Math.max(-1, (r * r - L1 * L1 - L2 * L2) / (2 * L1 * L2)))
  const poses = [1, -1].map((sign) => {
    const q2 = sign * Math.acos(c2)
    const q1 = Math.atan2(y, x) - Math.atan2(L2 * Math.sin(q2), L1 + L2 * Math.cos(q2))
    const elbow = [L1 * Math.cos(q1), L1 * Math.sin(q1)]
    // Elbow-up: the elbow sits above the shoulder-to-target line.
    const up = x * elbow[1] - y * elbow[0] > 0
    return { q1, q2, elbow, tip: [x, y], up }
  })
  return { r, reachable, poses }
}

export default function ArmTarget() {
  const [target, setTarget] = useState([1500, 400])
  const [draft, setDraft] = useState(null)
  const [elbow, setElbow] = useState('up')
  const ids = { x: useId(), y: useId() }
  const svgRef = useRef(null)
  const dragging = useRef(false)
  const sol = solve(target)
  const chosen = sol.reachable ? sol.poses.find((p) => p.up === (elbow === 'up')) ?? sol.poses[0] : sol.poses[0]
  const other = sol.reachable ? sol.poses.find((p) => p !== chosen) : null
  const singular = sol.reachable && sol.r > 0.98 * MAX
  const P = ([x, y]) => `${(x * S).toFixed(1)} ${(-y * S).toFixed(1)}`

  const fromPointer = (event) => {
    const box = svgRef.current.getBoundingClientRect()
    const u = (2 * HALF_VIEW) / box.width
    const x = ((event.clientX - box.left) * u - HALF_VIEW) / S
    const y = -((event.clientY - box.top) * u - HALF_VIEW) / S
    setTarget([x, y].map(value => clampTarget(Math.round(value / 10) * 10)))
  }
  const updateCoordinate = (axis, value) => {
    setTarget(previous => axis === 'x' ? [value, previous[1]] : [previous[0], value])
  }

  return (
    <div className="min-w-0" data-arm-target data-reachable={sol.reachable}>
      <svg
        ref={svgRef}
        viewBox={`-${HALF_VIEW} -${HALF_VIEW} ${2 * HALF_VIEW} ${2 * HALF_VIEW}`}
        role="img"
        aria-label={`Target at ${target[0]}, ${target[1]} millimetres: ${sol.reachable ? 'reachable' : 'out of reach'}.`}
        className="mx-auto block w-full max-w-[22rem] cursor-crosshair touch-none select-none bg-obsidian"
        onPointerDown={(e) => { dragging.current = true; e.currentTarget.setPointerCapture(e.pointerId); fromPointer(e) }}
        onPointerMove={(e) => dragging.current && fromPointer(e)}
        onPointerUp={() => (dragging.current = false)}
        onPointerCancel={() => (dragging.current = false)}
      >
        <path fillRule="evenodd" d={`M${MAX * S} 0A${MAX * S} ${MAX * S} 0 1 0 ${-MAX * S} 0A${MAX * S} ${MAX * S} 0 1 0 ${MAX * S} 0ZM${MIN * S} 0A${MIN * S} ${MIN * S} 0 1 1 ${-MIN * S} 0A${MIN * S} ${MIN * S} 0 1 1 ${MIN * S} 0Z`} fill="rgb(0 229 255 / 0.06)" stroke={CYAN} strokeOpacity="0.4" strokeDasharray="4 3" />
        <path d="M-174 0H174M0 -174V174" stroke={DIM} strokeOpacity="0.25" />
        {other && <path d={`M0 0L${P(other.elbow)}L${P(other.tip)}`} fill="none" stroke={INK} strokeOpacity="0.35" strokeWidth="2.5" strokeDasharray="5 4" strokeLinecap="round" data-pose="other" />}
        <path d={`M0 0L${P(chosen.elbow)}L${P(chosen.tip)}`} fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" data-pose="chosen" />
        <circle cx={chosen.elbow[0] * S} cy={-chosen.elbow[1] * S} r="4" fill="#0B111C" stroke={INK} strokeWidth="1.5" />
        {/* Shoulder: assumed mount at the origin */}
        <rect x="-6" y="-6" width="12" height="12" fill="#0B111C" stroke="#FCD34D" strokeWidth="1.5" strokeDasharray="2 2" />
        {!sol.reachable && <path d={`M${P(chosen.tip)}L${P(target)}`} stroke={RED} strokeWidth="1.2" strokeDasharray="3 3" />}
        <g transform={`translate(${target[0] * S} ${-target[1] * S})`} stroke={sol.reachable ? CYAN : RED} strokeWidth="1.6" fill="none">
          <circle r="6" />
          <path d="M-10 0H-3M3 0H10M0 -10V-3M0 3V10" />
        </g>
        <g fill={DIM} fontSize="10" className="font-mono">
          <text x="-146" y="-136" fill="#FCD34D">Shoulder (0, 0): assumed</text>
          <text x="-146" y="144">Reach {MIN.toFixed(1)}–{MAX.toFixed(1)} mm</text>
        </g>
      </svg>

      <div className="mt-3 grid grid-cols-2 gap-3">
        {[['x', 'Target x (mm)'], ['y', 'Target y (mm)']].map(([axis, text], i) => (
          <label key={axis} htmlFor={ids[axis]} className="font-mono text-[11px] text-ti-300">
            {text}
            <input
              id={ids[axis]}
              type="number"
              step="10"
              min={-TARGET_LIMIT}
              max={TARGET_LIMIT}
              value={draft?.axis === axis ? draft.text : target[i]}
              onChange={(event) => {
                const { value, valueAsNumber } = event.currentTarget
                setDraft({ axis, text: value })
                if (Number.isFinite(valueAsNumber) && Math.abs(valueAsNumber) <= TARGET_LIMIT) {
                  updateCoordinate(axis, valueAsNumber)
                }
              }}
              onBlur={(event) => {
                const value = event.currentTarget.valueAsNumber
                if (Number.isFinite(value)) updateCoordinate(axis, clampTarget(value))
                setDraft(null)
              }}
              onKeyDown={(event) => {
                if (event.key === 'Enter') event.currentTarget.blur()
              }}
              className="mt-1 block min-h-11 w-full border border-white/20 bg-obsidian px-3 text-[15px] tabular-nums text-white focus:border-hud focus:outline-2 focus:outline-hud md:min-h-9"
            />
          </label>
        ))}
      </div>
      <div role="group" aria-label="Elbow configuration" className="mt-3 flex flex-wrap gap-2">
        {[['up', 'Elbow up'], ['down', 'Elbow down']].map(([value, text]) => (
          <button key={value} type="button" aria-pressed={elbow === value} disabled={!sol.reachable} onClick={() => setElbow(value)} className={control(elbow === value)}>
            {text}
          </button>
        ))}
      </div>

      <p className={`mt-3 font-mono text-[12px] ${sol.reachable ? 'text-white' : 'text-red-300'}`} aria-live="polite" data-ik-readout>
        {sol.reachable
          ? `r = ${Math.round(sol.r)} mm · shoulder ${deg(chosen.q1).toFixed(1)}° · elbow ${deg(chosen.q2).toFixed(1)}° (two solutions)`
          : `Out of reach: r = ${Math.round(sol.r)} mm, ${Math.round(sol.miss)} mm ${sol.folded ? 'inside the inner limit' : 'beyond full extension'}. Links are not stretched.`}
      </p>
      {singular && <p className="mt-1 text-[13px] text-amber-200">Near full extension the two solutions merge: small target moves need large joint moves (a singular pose).</p>}
      <p className="mt-2 text-[13px] leading-relaxed text-ti-400">
        Links {L1} mm and {L2} mm from the NX drawing. Assumed, not documented: shoulder at (0, 0) on the chassis, motion in one plane, no joint limits. x forward, y up, millimetres.
      </p>
    </div>
  )
}
