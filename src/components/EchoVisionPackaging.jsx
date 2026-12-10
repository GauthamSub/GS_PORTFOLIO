import { useEffect, useState } from 'react'
import MediaGallery from './MediaGallery.jsx'
import { asset } from '../data/experiences.js'
import { control } from '../lib/controls.js'
import { GlassOption } from './LiquidGlass.jsx'

// Both 16:10 derivatives are padded to preserve the full photo. Shape
// coordinates use the displayed orientation, including the enclosure's half
// turn. Only features visible in a photo get a shape.
const VIEWS = [
  {
    id: 'enclosure',
    label: 'Enclosure',
    src: '/assets/echovision/landscape/enclosure.webp',
    original: '/assets/echovision/enclosure.jpg',
    size: [1184, 740],
    rotate180: true,
    alt: 'EchoVision printed enclosure: dark front band with the camera aperture, grey shell with speaker grille holes',
    caption: 'Printed enclosure, exterior only',
  },
  {
    id: 'wiring',
    label: 'Bench',
    src: '/assets/echovision/landscape/wiring.webp',
    original: '/assets/echovision/wiring.jpg',
    size: [896, 560],
    alt: 'EchoVision electronics on a bench: ESP32 board on a screw-terminal breakout, jumper leads and a small speaker',
    caption: 'Bench electronics, outside the enclosure',
  },
]

const COMPONENTS = [
  {
    id: 'camera',
    label: 'Camera',
    role: 'Frames the driver.',
    enclosure: { shape: { circle: [794, 320, 30] }, tag: 'Camera lens', status: 'Visible', note: 'The lens shows through the aperture in the dark front band.' },
    wiring: { status: 'Not in photo', note: 'The bench photo does not show a separate camera.' },
  },
  {
    id: 'board',
    label: 'Controller',
    role: 'Runs the TinyML drowsiness model.',
    enclosure: { status: 'Not visible', note: 'Housed inside the shell; this exterior photo does not show its mounting.' },
    wiring: { shape: { rect: [390, 175, 232, 140] }, tag: 'ESP32 board', status: 'Visible', note: 'An ESP32 board on a screw-terminal breakout, wired outside the enclosure.' },
  },
  {
    id: 'speaker',
    label: 'Speaker',
    role: 'Sounds the alert.',
    enclosure: { shape: { ellipse: [351, 483, 78, 104] }, tag: 'Speaker grille', status: 'Grille visible', note: 'The grille holes are the speaker outlet; the speaker itself is hidden by the shell.' },
    wiring: { shape: { rect: [15, 439, 174, 105] }, tag: 'Speaker', status: 'Visible', note: 'The alert speaker, on two leads.' },
  },
  {
    id: 'power',
    label: 'Power',
    role: 'Battery supply inside the housing.',
    enclosure: { status: 'Not visible', note: 'Battery packaging was part of the design; this photo does not show where it sits.' },
    wiring: { status: 'Not in photo', note: 'No battery is visible, so power routing cannot be traced here.' },
  },
]

// Packaging constraints, each tied to the component whose geometry it governs
// and to the photo that shows it. "Built" is what the photos document;
// "next" is a proposal, not built and not measured.
const CONSTRAINTS = [
  {
    id: 'fov',
    label: 'Camera FOV clearance',
    component: 'camera',
    built: 'The lens shows through an aperture in the dark front band; the housing holds the camera at a fixed field of view.',
    next: 'Record the aperture size and the camera view angle in CAD so clearance can be checked before printing. Neither is documented yet.',
  },
  {
    id: 'audio',
    label: 'Audio outlet path',
    component: 'speaker',
    built: 'Grille holes in the grey shell are the speaker outlet. The speaker itself sits behind the shell and is not visible.',
    next: 'Compare alert loudness through the grille with the bare bench speaker. No sound measurement is on record.',
  },
  {
    id: 'service',
    label: 'Service / board access',
    component: 'board',
    built: 'The ESP32 board was wired and run outside the enclosure (bench photo). The exterior photo does not show how it is mounted or reached.',
    next: 'Add and document an opening or removable panel for programming and wiring. None is shown in the photos.',
  },
]

// The alert path, in order. A functional explanation, not a photographed installation.
const PATH = ['camera', 'board', 'speaker']
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// The photo that shows a component: the current one if it has a shape there,
// otherwise the other one. Phones show one photo at a time.
const viewFor = (id, current) => {
  const item = COMPONENTS.find((c) => c.id === id)
  return item[current].shape ? current : VIEWS.find((v) => item[v.id].shape)?.id ?? current
}

// Bounding box of a shape, in derivative pixels: [left, top, right, bottom].
function bounds({ circle, ellipse, rect }) {
  if (circle) return [circle[0] - circle[2], circle[1] - circle[2], circle[0] + circle[2], circle[1] + circle[2]]
  if (ellipse) return [ellipse[0] - ellipse[2], ellipse[1] - ellipse[3], ellipse[0] + ellipse[2], ellipse[1] + ellipse[3]]
  return [rect[0], rect[1], rect[0] + rect[2], rect[1] + rect[3]]
}

function Frame({ view, current, visited, annotate, onSelect }) {
  const [w, h] = view.size
  const marked = COMPONENTS.filter((item) => item[view.id].shape)

  return (
    <figure className="min-w-0" data-echo-frame={view.id}>
      {/* 16:10 box with the 16:10 derivative: image, shapes and labels share one coordinate system */}
      <div className="relative aspect-[16/10] overflow-hidden bg-obsidian">
        <img src={asset(view.src)} alt={view.alt} width={w} height={h} loading="lazy" className={`absolute inset-0 h-full w-full object-contain ${view.rotate180 ? 'rotate-180' : ''}`} />
        {annotate && (
          <>
            <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="xMidYMid meet" aria-hidden="true" className="absolute inset-0 h-full w-full">
              {marked.map((item) => {
                const on = item.id === current
                const seen = visited.includes(item.id)
                const { circle, ellipse, rect } = item[view.id].shape
                const common = {
                  fill: on ? 'rgb(0 229 255 / 0.14)' : 'transparent',
                  stroke: on || seen ? '#00E5FF' : '#FFFFFF',
                  strokeOpacity: on ? 1 : seen ? 0.6 : 0.7,
                  strokeWidth: on ? 2.5 : 1.5,
                  strokeDasharray: seen && !on ? '6 5' : undefined,
                  'data-state': on ? 'current' : seen ? 'visited' : 'idle',
                  vectorEffect: 'non-scaling-stroke',
                  className: 'cursor-pointer',
                  onClick: () => onSelect(item.id),
                  'data-shape': item.id,
                }
                if (circle) return <circle key={item.id} cx={circle[0]} cy={circle[1]} r={circle[2]} {...common} />
                if (ellipse) return <ellipse key={item.id} cx={ellipse[0]} cy={ellipse[1]} rx={ellipse[2]} ry={ellipse[3]} {...common} />
                return <rect key={item.id} x={rect[0]} y={rect[1]} width={rect[2]} height={rect[3]} {...common} />
              })}
            </svg>
            {/* Upright HTML tags, anchored to each shape's box in the same derivative pixels */}
            {marked.map((item) => {
              const [left, top, , bottom] = bounds(item[view.id].shape)
              const on = item.id === current
              const seen = visited.includes(item.id)
              const above = top / h > 0.12
              return (
                <span
                  key={item.id}
                  aria-hidden="true"
                  style={{ left: `${(left / w) * 100}%`, top: `${((above ? top : bottom) / h) * 100}%` }}
                  className={`pointer-events-none absolute whitespace-nowrap px-1.5 py-0.5 font-mono text-[11px] font-medium ${above ? '-translate-y-full' : ''} ${
                    on ? 'bg-hud text-obsidian' : seen ? 'bg-obsidian/85 text-hud' : 'bg-obsidian/85 text-white'
                  }`}
                >
                  {item[view.id].tag}
                </span>
              )
            })}
          </>
        )}
      </div>
      <figcaption className="mt-2 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-sm text-ti-300">
        <span>{view.caption}</span>
        <a href={asset(view.original)} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center text-hud underline decoration-hud/40 underline-offset-4 hover:decoration-hud md:min-h-0">
          Open original ↗
        </a>
      </figcaption>
    </figure>
  )
}

export default function EchoVisionPackaging() {
  const [selected, setSelected] = useState('camera')
  const [viewId, setViewId] = useState('enclosure') // phones and tablets: one photo at a time
  const [annotate, setAnnotate] = useState(true)
  const [step, setStep] = useState(null) // alert-path trace: index into PATH, or null
  const [tracePaused, setTracePaused] = useState(false)
  const [mode, setMode] = useState('components') // or 'constraints'
  const [constraintId, setConstraintId] = useState('fov')
  const constraint = CONSTRAINTS.find((item) => item.id === constraintId)
  // One timeline: during a trace the stage IS the selection, so the badge,
  // the marker, the readout and the phone photo all read from `current`.
  const current = mode === 'constraints' ? constraint.component : step === null ? selected : PATH[step]
  const visited = step === null ? [] : PATH.slice(0, step)
  const done = step === PATH.length - 1
  const tracing = step !== null && !done
  const component = COMPONENTS.find((item) => item.id === current)

  // Advance one stage at a time; reduced motion jumps to the end state.
  useEffect(() => {
    if (step === null) return undefined
    setViewId((v) => viewFor(PATH[step], v))
    if (tracePaused || step >= PATH.length - 1) return undefined
    const timer = setTimeout(() => setStep((s) => s + 1), 1100)
    return () => clearTimeout(timer)
  }, [step, tracePaused])

  const trace = () => {
    if (tracing) {
      setTracePaused((paused) => !paused)
      return
    }
    setAnnotate(true)
    setTracePaused(false)
    setStep(reducedMotion() ? PATH.length - 1 : 0)
  }
  const pickConstraint = (id) => {
    setConstraintId(id)
    setViewId((v) => viewFor(CONSTRAINTS.find((item) => item.id === id).component, v))
  }
  const switchMode = (next) => {
    setMode(next)
    setStep(null)
    setViewId((v) => viewFor(next === 'constraints' ? constraint.component : selected, v))
  }
  const choose = (id) => {
    setMode('components')
    setStep(null)
    setSelected(id)
    setViewId((v) => viewFor(id, v))
  }

  return (
    <section className="min-w-0" data-echovision-packaging aria-labelledby="packaging-heading">
      <div className="rounded-xl border border-white/10 bg-[#0B111C] p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 id="packaging-heading" className="text-xl text-white">Enclosure &amp; bench electronics</h3>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => setAnnotate((v) => !v)} className={control()}>
              {annotate ? 'Hide annotations' : 'Show annotations'}
            </button>
            {mode === 'components' && (
              <button type="button" onClick={trace} className={control()}>
                {tracing ? (tracePaused ? 'Resume trace' : 'Pause trace') : done ? 'Replay alert path' : 'Trace alert path'}
              </button>
            )}
          </div>
        </div>

        <div role="group" aria-label="Inspector view" className="glass-surface glass-segmented mt-4 flex w-fit max-w-full flex-wrap gap-1 rounded-2xl p-1" data-echo-mode={mode}>
          {[['components', 'Components'], ['constraints', 'Packaging constraints']].map(([value, text]) => (
            <GlassOption key={value} selected={mode === value} lensId="echo-mode-lens" onClick={() => switchMode(value)}>
              {text}
            </GlassOption>
          ))}
        </div>

        <div role="group" aria-label="Photo" className="glass-surface glass-segmented mt-3 grid grid-cols-2 gap-1 rounded-2xl p-1 lg:hidden">
          {VIEWS.map((view) => (
            <GlassOption key={view.id} selected={viewId === view.id} lensId="echo-photo-lens" onClick={() => setViewId(view.id)}>
              {view.label}
            </GlassOption>
          ))}
        </div>

        <div className="mt-4 grid gap-5 lg:grid-cols-2">
          {VIEWS.map((view) => (
            <div key={view.id} className={view.id === viewId ? '' : 'max-lg:hidden'}>
              <Frame view={view} current={current} visited={visited} annotate={annotate} onSelect={choose} />
            </div>
          ))}
        </div>

        {mode === 'constraints' ? (
          <div className="mt-5 grid gap-5 md:grid-cols-[minmax(0,15rem)_minmax(0,1fr)]" data-constraints>
            <div role="group" aria-label="Packaging constraint" className="glass-surface glass-segmented grid gap-1 self-start rounded-2xl p-1">
              {CONSTRAINTS.map((item) => (
                <GlassOption key={item.id} selected={constraintId === item.id} lensId="echo-constraint-lens" aria-controls="echovision-constraint" onClick={() => pickConstraint(item.id)} align="start">
                  {item.label}
                </GlassOption>
              ))}
            </div>
            <div id="echovision-constraint" aria-live="polite" className="min-w-0 border-l-2 border-white/20 pl-4">
              <p className="text-lg text-white">{constraint.label}</p>
              <p className="mt-1 text-[13px] text-ti-400">Governs: {component.label}</p>
              <dl className="mt-3 space-y-3 text-sm leading-relaxed">
                <div>
                  <dt className="font-mono text-[11px] uppercase tracking-[0.08em] text-white">Built · prototype, Feb–Mar 2026</dt>
                  <dd className="mt-0.5 text-ti-300">{constraint.built}</dd>
                </div>
                <div>
                  <dt className="font-mono text-[11px] uppercase tracking-[0.08em] text-amber-200">Proposed next iteration · not built</dt>
                  <dd className="mt-0.5 text-ti-300">{constraint.next}</dd>
                </div>
              </dl>
            </div>
          </div>
        ) : (
        <div className="mt-5 grid gap-5 md:grid-cols-[minmax(0,15rem)_minmax(0,1fr)]">
          <div role="group" aria-label="Component" className="glass-surface glass-segmented grid grid-cols-2 gap-1 self-start rounded-2xl p-1 md:grid-cols-1">
            {COMPONENTS.map((item) => (
              <GlassOption
                key={item.id}
                selected={current === item.id}
                lensId="echo-component-lens"
                aria-controls="echovision-part-detail"
                onClick={() => choose(item.id)}
                data-visited={visited.includes(item.id)}
                align="start"
                className={visited.includes(item.id) && current !== item.id ? 'outline-1 -outline-offset-1 outline-dashed outline-hud/50' : ''}
              >
                {item.label}
              </GlassOption>
            ))}
          </div>

          <div id="echovision-part-detail" aria-live="polite" className="min-w-0 border-l-2 border-white/20 pl-4">
            {step !== null && (
              <p className="mb-1 font-mono text-[11px] uppercase tracking-[0.08em] text-hud" data-trace-stage={step + 1}>
                Alert path · stage {step + 1} of {PATH.length}{done ? ' · complete' : ''}
              </p>
            )}
            <p className="text-lg text-white">{component.label}</p>
            <p className="mt-1 text-[15px] text-ti-100">{component.role}</p>
            <dl className="mt-3 space-y-2 text-sm leading-relaxed">
              {VIEWS.map((view) => (
                <div key={view.id}>
                  <dt className="font-mono text-[11px] uppercase tracking-[0.08em] text-ti-400">
                    {view.label} · <span className={component[view.id].shape ? 'text-ti-100' : 'text-amber-200'}>{component[view.id].status}</span>
                  </dt>
                  <dd className="mt-0.5 text-ti-300">{component[view.id].note}</dd>
                </div>
              ))}
            </dl>
            {step !== null && (
              <p className="mt-3 font-mono text-[11px] text-ti-300" data-alert-path>
                Alert path: {PATH.map((id, i) => (
                  <span key={id} className={id === current ? 'text-white' : visited.includes(id) ? 'text-hud' : ''}>
                    {i > 0 && ' → '}{COMPONENTS.find((c) => c.id === id).label}
                  </span>
                ))}. Functional order, not a photographed installation.
              </p>
            )}
          </div>
        </div>

        )}

        <p className="mt-5 text-sm leading-relaxed text-ti-400">
          Outlines mark only what each photo shows. Neither photo shows the assembled interior.
        </p>
      </div>

      <details className="mt-8 border-t border-white/10 pt-5">
        <summary className="min-h-11 cursor-pointer py-2 font-mono text-sm text-ti-100 underline decoration-white/25 underline-offset-4 hover:text-hud">Cockpit reference · no installed prototype or in-vehicle test</summary>
        <p className="my-4 max-w-[65ch] text-sm leading-relaxed text-ti-300">The Honda S2000 cockpit is a packaging reference. It does not show EchoVision installed.</p>
        <MediaGallery images={[{ src: '/assets/echovision/cockpit-reference.jpg', alt: 'Honda S2000 cockpit used only as a packaging reference', caption: 'Reference photo only · Honda S2000 cockpit' }]} compact />
      </details>
    </section>
  )
}
