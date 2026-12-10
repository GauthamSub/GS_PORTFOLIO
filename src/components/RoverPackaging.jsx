import { useId, useState } from 'react'
import { asset } from '../data/experiences.js'
import MediaGallery from './MediaGallery.jsx'
import { control, slider } from '../lib/controls.js'
import { GlassOption } from './LiquidGlass.jsx'
import RockerBogie from './RockerBogie.jsx'
import EvidenceTag from './EvidenceTag.jsx'
import Explorer from './Explorer.jsx'
import ArmTarget from './ArmTarget.jsx'
import { L1, L2 } from '../lib/samplingArm.js'

// Rover packaging review. A simplified side view traced from the PDR side-view
// sketch (front to the left, as drawn there): 1.5 m long, 1.8 m to the top of
// the antenna. Proportions inside that envelope are approximate. Each
// subsystem can be isolated; its source drawing and explanation follow it.
// Units: centimetres; y is drawn upward from the ground at y = 200.
const G = 200
const up = (z) => G - z
const CYAN = '#00E5FF'
const INK = '#DCE7EE'
const RIM = '#8AA5BA'

const SKETCH = { src: '/assets/MCA schematic.png', alt: 'PDR concept sketch of the rover, side and top views, with dimensions' }
const NX = { src: '/assets/Shovel Arm NX.png', alt: 'Siemens NX drawing of the sampling system, two links with joint diameters and a scoop detail' }

// One record per subsystem: the simplified model, the paired source drawing
// (annotated crop when one exists), and the explanation all read from it.
const SUBSYSTEMS = [
  {
    id: 'suspension',
    label: 'Suspension',
    source: SKETCH,
    crop: '/assets/nasa/suspension-annotated.png',
    constraint: 'Rough terrain and cave access require wheel travel and terrain clearance while controlling chassis attitude.',
    decision: 'I modeled the rocker-bogie suspension and chassis packaging in Siemens NX around these mobility constraints.',
    notes: ['Rocker-bogie, three wheels per side.', 'Rocker pivot on the body; bogie pivot at the rear carries the middle and rear wheels, as the side view shows.', 'Sketch dimensions describe the concept envelope, not measured rover performance.'],
  },
  {
    id: 'arm',
    label: 'Sampling Arm',
    source: NX,
    crop: '/assets/nasa/sampling-annotated.png',
    constraint: 'The cave-exploration concept includes a sampling mechanism that must fit the rover assembly.',
    decision: 'I produced a Siemens NX engineering drawing of the sampling arm. The drawing records the arm geometry; field validation was outside this concept study.',
    notes: ['Labelled "extendable scoop" in the sketch.', 'NX drawing: links of 1201.1 mm and 843.7 mm, joints Ø180 and Ø120, scoop 112.2 × 98 mm (detail A, 1:10).'],
  },
  {
    id: 'chassis',
    label: 'Chassis',
    source: SKETCH,
    crop: null, // no annotated crop: the full sketch is the paired drawing
    decision: 'I modeled the chassis in Siemens NX.',
    notes: ['Carries the rocker pivot and the top-mounted equipment.', 'Sketch envelope: 1.5 m long, 1.8 m to the top of the antenna.'],
  },
  {
    id: 'top',
    label: 'Top-Mounted Equipment',
    source: SKETCH,
    crop: '/assets/nasa/packaging-annotated.png',
    constraint: 'Sensor visibility, mechanical obstructions, and limited sunlight underground constrain sensing and power planning.',
    decision: 'I integrated the LiDAR mount and solar power system into the Siemens NX concept assembly, accounting for sensor visibility and packaging.',
    notes: ['Solar panels, camera and high-gain antenna, as labelled in the sketch.', 'LiDAR is part of the concept (portfolio page 3) but is not drawn in this sketch, so it is not placed here.'],
  },
]

function Part({ id, active, children }) {
  const on = active === 'all' || active === id
  return (
    <g
      data-subsystem={id}
      data-active={on}
      opacity={on ? 1 : 0.5}
      fill="#172B3A"
      stroke={active === id ? '#77DFED' : RIM}
      strokeWidth={active === id ? 1.1 : 0.8}
      strokeLinejoin="round"
      className="transition-[opacity,stroke] duration-200 motion-reduce:transition-none"
    >
      {children}
    </g>
  )
}

function Diagram({ active }) {
  const id = useId()
  return (
    <svg viewBox="-40 0 210 222" role="img" aria-label="Rover concept side elevation, front at left, with the selected subsystem highlighted" className="h-full w-full">
      <defs>
        <linearGradient id={`${id}-stage`} x2="0" y2="1">
          <stop stopColor="#0A111B" />
          <stop offset="1" stopColor="#102436" />
        </linearGradient>
        <linearGradient id={`${id}-hull`} x2="0" y2="1">
          <stop stopColor="#7897AB" />
          <stop offset=".2" stopColor="#4F6F84" />
          <stop offset="1" stopColor="#253B4D" />
        </linearGradient>
        <radialGradient id={`${id}-tire`}>
          <stop offset=".6" stopColor="#263849" />
          <stop offset=".83" stopColor="#0B1521" />
          <stop offset="1" stopColor="#324557" />
        </radialGradient>
        <pattern id={`${id}-grid`} width="10" height="10" patternUnits="userSpaceOnUse">
          <path d="M10 0H0V10" fill="none" stroke="#91A8B6" strokeOpacity=".15" strokeWidth=".45" />
        </pattern>
      </defs>
      <rect x="-40" width="210" height="222" fill={`url(#${id}-stage)`} />
      <rect x="-40" width="210" height="222" fill={`url(#${id}-grid)`} />
      <path d={`M-38 ${G}H168`} stroke={INK} strokeOpacity="0.35" strokeWidth=".7" />
      <Part id="chassis" active={active}>
        <path d={`M0 ${up(76)}L7 ${up(81)}H138L145 ${up(76)}L138 ${up(63)}H0Z`} fill="#3D5B70" />
        <path d={`M0 ${up(76)}H145V${up(59)}L135 ${up(52)}H8L0 ${up(60)}Z`} fill={`url(#${id}-hull)`} />
        <path d={`M7 ${up(58)}H138M30 ${up(73)}V${up(61)}M105 ${up(73)}V${up(61)}`} fill="none" strokeOpacity=".45" strokeWidth=".62" />
        <path d={`M112 ${up(70)}H136M112 ${up(67)}H136M112 ${up(64)}H136`} fill="none" stroke="#182837" strokeWidth="1.3" strokeLinecap="round" />
        <path d={`M2 ${up(72)}H9V${up(67)}H2`} fill="#C3D7DF" stroke="#40586A" strokeWidth=".55" />
      </Part>
      <Part id="suspension" active={active}>
        {/* Rocker: front leg, pivot on the body, rear end at the bogie pivot */}
        {/* Bogie: diagonal to the middle wheel, leg to the rear wheel */}
        <g fill="none" strokeLinecap="round">
          <path d={`M88 ${up(14)}L112 ${up(46)}H136V${up(14)}`} stroke="#248696" strokeWidth="5" />
          <path d={`M88 ${up(14)}L112 ${up(46)}H136V${up(14)}`} stroke="#94D7E1" strokeWidth="1.3" />
          <path d={`M14 ${up(14)}V${up(48)}L70 ${up(64)}L112 ${up(46)}`} stroke="#5A758A" strokeWidth="6" />
          <path d={`M14 ${up(14)}V${up(48)}L70 ${up(64)}L112 ${up(46)}`} strokeWidth="1.5" />
        </g>
        {[14, 88, 136].map((x) => (
          <g key={x} transform={`translate(${x} ${up(14)})`}>
            <circle r="14" fill={`url(#${id}-tire)`} />
            <circle r="12.3" fill="none" stroke="#9AB4C6" strokeWidth="1.4" strokeDasharray="1.8 2.6" />
            <circle r="8.8" fill="#132232" strokeWidth=".65" />
            <path d="M0-6V6M-5.2-3L5.2 3M-5.2 3L5.2-3" fill="none" stroke="#9FB8CA" strokeWidth="1.4" />
            <circle r="3" fill={INK} stroke="#24394C" strokeWidth=".8" />
          </g>
        ))}
        <circle cx="70" cy={up(64)} r="3.7" />
        <circle cx="112" cy={up(46)} r="3.7" />
        <g fill={INK} stroke="none">
          <circle cx="70" cy={up(64)} r="1.3" />
          <circle cx="112" cy={up(46)} r="1.3" />
        </g>
      </Part>
      <Part id="top" active={active}>
        <path d={`M78 ${up(79)}L128 ${up(85)}L134 ${up(93)}L84 ${up(87)}Z`} fill="#2C4962" />
        <path d={`M78 ${up(79)}L128 ${up(85)}V${up(81)}L78 ${up(76)}Z`} fill="#173249" />
        <path d={`M90 ${up(80.4)}L96 ${up(88.4)}M102 ${up(81.9)}L108 ${up(89.9)}M114 ${up(83.3)}L120 ${up(91.3)}`} fill="none" strokeWidth=".55" />
        <path d={`M9 ${up(81)}H21V${up(88)}H9Z`} fill="#2C4860" />
        <path d={`M13 ${up(88)}V${up(165)}H16V${up(88)}Z`} fill="#809BAC" />
        <path d={`M8 ${up(148)}H22V${up(156)}H8Z`} fill="#456477" />
        <circle cx="11.5" cy={up(152)} r="1.8" fill="#B5DBE9" stroke="none" />
        <path d={`M3 ${up(172)}Q14 ${up(159)} 25 ${up(172)}Q14 ${up(161)} 3 ${up(172)}Z`} fill="#91ACBF" strokeWidth="1" />
        <path d={`M14 ${up(165)}V${up(180)}`} fill="none" strokeWidth="1.2" />
      </Part>
      <Part id="arm" active={active}>
        <path d={`M0 ${up(68)}L-16 ${up(80)}L-24 ${up(34)}`} fill="none" stroke="#47677B" strokeWidth="5.6" />
        <path d={`M0 ${up(68)}L-16 ${up(80)}L-24 ${up(34)}`} fill="none" strokeWidth="1.4" />
        <circle cy={up(68)} r="3.5" />
        <circle cx="-16" cy={up(80)} r="3.5" />
        <path d={`M-30 ${up(34)}H-18L-21 ${up(22)}H-30L-34 ${up(27)}Z`} fill="#48697E" />
        <path d={`M-33 ${up(27)}H-25L-21 ${up(31)}`} fill="none" strokeWidth=".65" />
      </Part>
      {/* Sketch dimensions */}
      <g stroke="#91A8B6" fill="#91A8B6" fontSize="7.5" className="font-mono">
        <path d={`M0 ${G + 8}H150M0 ${G + 5}V${G + 11}M150 ${G + 5}V${G + 11}`} fill="none" strokeWidth="0.75" />
        <text x="75" y={G + 15} textAnchor="middle" stroke="none">1.5 m</text>
        <path d={`M160 ${up(0)}V${up(180)}M157 ${up(0)}H163M157 ${up(180)}H163`} fill="none" strokeWidth="0.75" />
        <text x="166" y={up(90)} stroke="none" transform={`rotate(-90 166 ${up(90)})`} textAnchor="middle">1.8 m</text>
      </g>
    </svg>
  )
}

// Planar reach of the two-link arm, in mm. Links from the NX drawing; the
// shoulder mounting point and joint limits are not documented, so the
// envelope is drawn about the shoulder with free rotation in one plane.
const S = 0.068 // svg units per mm

function Reach() {
  const [shoulder, setShoulder] = useState(35)
  const [elbow, setElbow] = useState(-80)
  const reset = () => { setShoulder(35); setElbow(-80) }
  const ids = [useId(), useId()]
  const a1 = (shoulder * Math.PI) / 180
  const a2 = a1 + (elbow * Math.PI) / 180
  const e = [L1 * Math.cos(a1), L1 * Math.sin(a1)]
  const t = [e[0] + L2 * Math.cos(a2), e[1] + L2 * Math.sin(a2)]
  const P = ([x, y]) => `${(x * S).toFixed(1)} ${(-y * S).toFixed(1)}`
  const reach = Math.hypot(...t)
  const arm = `M0 0L${P(e)}L${P(t)}`

  return (
    <div className="min-w-0" data-reach>
      <svg viewBox="-150 -150 300 300" role="img" aria-label={`Planar reach envelope from ${(L1 - L2).toFixed(1)} to ${(L1 + L2).toFixed(1)} millimetres. Tool tip ${Math.round(reach)} millimetres from the shoulder.`} className="mx-auto block w-full max-w-[22rem] rounded-sm border border-white/10 bg-[#101D2A]">
        <circle r={(L1 + L2) * S} fill="#162B3A" stroke="#587B90" strokeWidth=".8" strokeDasharray="3 3" />
        <circle r={(L1 - L2) * S} fill="#101D2A" stroke="#587B90" strokeWidth=".8" strokeDasharray="3 3" />
        <path d={`M-145 0H145M0 -145V145`} stroke="#91A8B6" strokeOpacity="0.25" />
        <path d={`M0 0L${P(t)}`} fill="none" stroke="#8FABC0" strokeOpacity=".6" strokeWidth=".8" strokeDasharray="3 3" />
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d={arm} stroke="#0B131E" strokeWidth="12" />
          <path d={arm} stroke="#698BA2" strokeWidth="9" />
          <path d={arm} stroke="#B9D0DC" strokeWidth="1.6" />
        </g>
        <circle r={(180 / 2) * S * 1.6} cx={e[0] * S} cy={-e[1] * S} fill="#203A4C" stroke="#92BCD0" strokeWidth="1.2" />
        <circle r="3" cx={e[0] * S} cy={-e[1] * S} fill={INK} />
        <circle r={(120 / 2) * S * 1.6} fill="#203A4C" stroke="#92BCD0" strokeWidth="1.2" />
        <circle r="2.4" fill={INK} />
        <circle cx={t[0] * S} cy={-t[1] * S} r="4.2" fill="#0B1926" stroke={CYAN} strokeWidth="1.35" />
      </svg>
      {[
        [ids[0], 'Shoulder', shoulder, setShoulder, -180, 180],
        [ids[1], 'Elbow', elbow, setElbow, -180, 180],
      ].map(([id, name, value, set, min, max]) => (
        <div key={name} className="mt-2">
          <label htmlFor={id} className="flex justify-between font-mono text-[11px] text-ti-300">
            {name} angle (°) <output htmlFor={id} className="tabular-nums text-white">{value}°</output>
          </label>
          <input id={id} type="range" min={min} max={max} value={value} onChange={(ev) => set(Number(ev.target.value))} className={slider} />
        </div>
      ))}
      <div className="mt-2 flex justify-end">
        <button type="button" onClick={reset} disabled={shoulder === 35 && elbow === -80} className={control()}>Reset</button>
      </div>
      <p className="mt-2 font-mono text-[11px] text-white" aria-live="polite" data-reach-tip>
        Tool tip: {Math.round(t[0])}, {Math.round(t[1])} mm · {Math.round(reach)} mm from the shoulder
      </p>
      <p className="mt-1 text-sm leading-relaxed text-ti-300">
        Links of {L1} mm and {L2} mm from the NX drawing. The drawings do not give the shoulder's mounting point or the joint limits, so the envelope assumes free rotation in one plane about the shoulder: an annulus from {(L1 - L2).toFixed(1)} to {(L1 + L2).toFixed(1)} mm.
      </p>
    </div>
  )
}

export default function RoverPackaging() {
  const [active, setActive] = useState('arm')
  const item = SUBSYSTEMS.find((entry) => entry.id === active)
  const drawing = {
    src: item.crop ?? item.source.src,
    originalSrc: item.source.src,
    alt: item.crop ? `${item.label}: annotated detail from ${item.source.alt}` : item.source.alt,
    caption: `${item.label} · ${item.source === NX ? 'Siemens NX sampling-system drawing' : 'PDR side and top view sketch'}`,
    lightMatte: true,
  }
  const mechanism = active === 'arm' || active === 'suspension'

  return (
    <section id="packaging-review" className="mb-8 scroll-mt-28 rounded-xl border border-white/10 bg-[#0B111C] p-4 sm:p-5 lg:scroll-mt-32" aria-labelledby="packaging-review-heading" data-rover-packaging data-active={active}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 id="packaging-review-heading" className="text-xl text-white">Subsystem packaging review</h3>
        <EvidenceTag kind="model">Conceptual geometry · derived from PDR drawings</EvidenceTag>
      </div>
      <div className="glass-surface glass-segmented mt-4 flex w-fit max-w-full flex-wrap gap-1 rounded-2xl p-1" role="group" aria-label="Subsystem">
        {SUBSYSTEMS.map((entry) => (
          <GlassOption key={entry.id} selected={active === entry.id} lensId="rover-subsystem-lens" aria-controls="subsystem-detail" onClick={() => setActive(entry.id)}>
            {entry.label}
          </GlassOption>
        ))}
      </div>

      {/* Model and source drawing, side by side: always the same subsystem */}
      <div className="mt-4 grid items-start gap-5 md:grid-cols-2">
        <figure className="min-w-0">
          <div className="aspect-[210/222] w-full bg-obsidian" data-frame="conceptual">
            <Diagram active={active} />
          </div>
          <figcaption className="mt-2 font-mono text-[11px] text-ti-300">Simplified from the side-view sketch. Proportions inside the 1.5 × 1.8 m envelope are approximate.</figcaption>
        </figure>
        <div className="min-w-0" data-source={item.source === NX ? 'nx' : 'sketch'}>
          <MediaGallery key={active} images={[drawing]} />
        </div>
      </div>

      <div className={`mt-6 grid items-start gap-6 ${mechanism ? 'lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]' : ''}`}>
        <div id="subsystem-detail" className="min-w-0 border-l-2 border-white/20 pl-4" aria-live="polite">
          <p className="text-lg text-white">{item.label}</p>
          <dl className="mt-3 space-y-3 text-sm leading-relaxed">
            {item.constraint && (
              <div><dt className="font-mono text-[11px] uppercase tracking-[0.08em] text-ti-400">Mission constraint</dt><dd className="mt-1 text-ti-300">{item.constraint}</dd></div>
            )}
            <div><dt className="font-mono text-[11px] uppercase tracking-[0.08em] text-ti-400">Siemens NX design decision</dt><dd className="mt-1 text-ti-300">{item.decision}</dd></div>
          </dl>
          <ul className="mt-3 space-y-1 text-[13px] leading-relaxed text-ti-300">
            {item.notes.map((note) => <li key={note}>{note}</li>)}
          </ul>
          <a href={asset(item.source.src)} target="_blank" rel="noreferrer" className="mt-3 inline-flex min-h-11 items-center text-sm text-hud underline underline-offset-4">
            Open full original drawing ↗
          </a>
        </div>
        {/* Mechanism model only for the subsystem it belongs to */}
        {active === 'suspension' && (
          <div className="min-w-0" data-mechanism="suspension">
            <p className="mb-2 font-mono text-[11px] uppercase tracking-[0.08em] text-ti-400">Suspension · step climb <span className="text-amber-200">· conceptual model</span></p>
            <RockerBogie />
          </div>
        )}
        {active === 'arm' && (
          <div className="min-w-0" data-mechanism="arm">
            <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-ti-400">Sampling arm · planar reach <span className="text-amber-200">· conceptual model</span></p>
            <Reach />
            <Explorer id="arm-target" title="Target solver · inverse kinematics" kind="Conceptual geometry">
              <ArmTarget />
            </Explorer>
          </div>
        )}
      </div>
    </section>
  )
}
