import { useEffect, useRef, useState } from 'react'
import { asset } from '../data/experiences.js'
import { thumbnail } from '../data/media.js'
import { control } from '../lib/controls.js'
import EvidenceTag from './EvidenceTag.jsx'

// S–N inspector: the specimen and the chart, linked. Every plotted point is a
// test the rotating-beam deck states in text (stress amplitude, cycles, slide).
// The deck reports 14 tests; the other six appear only as markers on its
// slide 17 chart, so they are not re-plotted here. The source chart is one
// click away in the same frame.
const DECK = '/assets/Project Presentation-Rotating Beam Fatigue.pdf'
export const TESTS = [
  { id: 11, stress: 439.62, cycles: 9500, slide: 21, specimen: 'RBF_B1_S9_M70_70' },
  { id: 4, stress: 251.28, cycles: 17200, slide: 22, specimen: 'RBF_B1_S4_M40_70' },
  { id: 14, stress: 376.92, cycles: 45300, slide: 14 },
  { id: 9, stress: 188.46, cycles: 64700, slide: 23, specimen: 'RBF_B1_S7_M30_70' },
  { id: 13, stress: 314.01, cycles: 264900, slide: 13 },
  { id: 1, stress: 314.01, cycles: 887000, slide: 18, specimen: 'RBF_B1_S1_M50_70' },
  { id: 2, stress: 314.01, cycles: 2664000, slide: 20, specimen: 'RBF_B1_S2_M50_50' },
  // Slide 15 marks this 10,000,000-cycle result with an asterisk: a runout.
  { id: 12, stress: 251.28, cycles: 10000000, slide: 15, runout: true },
]

// Plot frame: log N from 10^3 to 10^8, log σ from 100 to 1000 MPa, as on slide 17.
const X0 = 58
const X1 = 404
const Y0 = 16
const Y1 = 250
const px = (n) => X0 + ((Math.log10(n) - 3) / 5) * (X1 - X0)
const py = (s) => Y1 - (Math.log10(s) - 2) * (Y1 - Y0)
const FIT = (n) => 816.0 * n ** -0.078 // experimental fit, slide 17
const RED = '#F87171'
const CYAN = '#00E5FF'
const INK = '#DCE7EE'
const DIM = '#91A8B6'

const fmt = (n) => n.toLocaleString('en-US')

// CSV of the eight tests stated in the deck text, with slide references.
function downloadCsv() {
  const rows = [['test', 'stress_amplitude_MPa', 'cycles', 'result', 'source_slide', 'specimen']]
  for (const t of TESTS.slice().sort((a, b) => a.cycles - b.cycles)) {
    rows.push([`T${t.id}`, t.stress, t.cycles, t.runout ? 'runout (no failure at 1e7)' : 'failure', t.slide, t.specimen ?? ''])
  }
  const csv = rows.map((r) => r.map((v) => (/[",]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : v)).join(',')).join('\n')
  const url = URL.createObjectURL(new Blob([`${csv}\n`], { type: 'text/csv' }))
  const a = Object.assign(document.createElement('a'), { href: url, download: 'gearlab-rbf-tabulated-tests.csv' })
  document.body.append(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}

// SVG units per CSS pixel for a viewBox `width` wide. Text sizes are
// max(desktop size, 11 px × this), so phone labels stay readable instead of
// shrinking with the drawing.
function useUnits(width) {
  const ref = useRef(null)
  const [k, setK] = useState(1)
  useEffect(() => {
    const el = ref.current
    if (!el) return undefined
    const ro = new ResizeObserver(([entry]) => {
      const w = entry.contentRect.width
      if (w) setK(width / w)
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [width])
  return [ref, (base, px = 11) => Math.max(base, px * k), k]
}
const pow10 = (e) => `10${'⁰¹²³⁴⁵⁶⁷⁸⁹'[e]}`

// Specimen profile (as the hero rig): Ø44 shanks, Ø34 steps, Ø18 waist. Schematic.
const SPECIMEN =
  'M-150 -22H-66L-60 -17H-52C-30 -17 -22 -9 0 -9C22 -9 30 -17 52 -17H60L66 -22H150V22H66L60 17H52' +
  'C30 17 22 9 0 9C-22 9 -30 17 -52 17H-60L-66 22H-150Z'

function Specimen({ test }) {
  const color = test ? (test.runout ? CYAN : RED) : DIM
  const [ref, fs] = useUnits(340)
  return (
    <svg ref={ref} viewBox="-170 -70 340 140" role="img" aria-label="Specimen profile with the smallest cross-section highlighted, and a magnified view of the waist" className="w-full">
      <defs>
        <clipPath id="sn-lens">
          <circle cx="0" cy="-35" r="30" />
        </clipPath>
        <linearGradient id="sn-al" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5E6873" />
          <stop offset="0.4" stopColor="#C2CAD3" />
          <stop offset="1" stopColor="#4A535D" />
        </linearGradient>
      </defs>
      {/* Specimen sits low; the lens floats clear above its waist */}
      <g transform="translate(0 30)">
      <path d="M-165 0H165" stroke={DIM} strokeOpacity="0.4" strokeDasharray="8 3 2 3" />
      <path d={SPECIMEN} fill="url(#sn-al)" stroke={INK} strokeWidth="1.2" />
      {/* Critical region: the waist, where d is smallest and bending stress highest */}
      <path d="M-22 -10.5C-11 -9 11 -9 22 -10.5V10.5C11 9 -11 9 -22 10.5Z" fill={color} fillOpacity="0.45" stroke={color} strokeWidth="1.5" className="transition-colors" data-waist />
      <path d="M0 -9V9" stroke="#FFFFFF" strokeWidth="1" />
      <text x="0" y="33" textAnchor="middle" fill={INK} fontSize={fs(8)} className="font-mono">d min</text>
      </g>
      {/* Inspection lens: the waist at 2.6×, lifted above the specimen */}
      <path d="M0 -4V21" stroke={color} strokeWidth="1" strokeDasharray="2 2" />
      <circle cx="0" cy="-35" r="31" fill="#05080F" stroke={color} strokeWidth="1.5" />
      <g clipPath="url(#sn-lens)">
        <g transform="translate(0 -35) scale(2.6)">
          <path d={SPECIMEN} fill="url(#sn-al)" stroke={INK} strokeWidth="0.5" />
          <path d="M-22 -10.5C-11 -9 11 -9 22 -10.5V10.5C11 9 -11 9 -22 10.5Z" fill={color} fillOpacity="0.35" />
          <path d="M0 -9V9" stroke="#FFFFFF" strokeWidth="0.4" />
          <path d="M-12 -9.3H12M-12 9.3H12" stroke={color} strokeWidth="0.8" />
        </g>
      </g>
      <text x="36" y="-54" fill={RED} fontSize={fs(8)} className="font-mono">+σ tension</text>
      <text x="36" y="-12" fill={CYAN} fontSize={fs(8)} className="font-mono">−σ compression</text>
      <text x="-165" y="-56" fill={DIM} fontSize={fs(7.5)} className="font-mono">×2.6 waist</text>
      <text x="165" y="68" textAnchor="end" fill={DIM} fontSize={fs(7.5)} className="font-mono">Slide 8 · not to scale</text>
    </svg>
  )
}

const layers = [
  ['failures', 'Failures'],
  ['runouts', 'Runouts'],
  ['fit', 'Fit'],
]

export default function SnInspector() {
  const [sel, setSel] = useState(13)
  const [show, setShow] = useState({ failures: true, runouts: true, fit: true })
  const [source, setSource] = useState(false)
  const [chartRef, fs, k] = useUnits(420)
  const visibleIn = (layers) => (t) => (t.runout ? layers.runouts : layers.failures)
  const visible = visibleIn(show)
  const test = TESTS.find((t) => t.id === sel) ?? null
  // Hiding the selected point's layer moves the selection to the nearest
  // visible test (by cycles); with nothing visible the selection clears, so
  // the readout never describes an invisible marker.
  const toggle = (id) => {
    const next = { ...show, [id]: !show[id] }
    setShow(next)
    if (test && visibleIn(next)(test)) return
    const candidates = TESTS.filter(visibleIn(next))
    const nearest = test ? candidates.sort(
      (a, b) => Math.abs(Math.log10(a.cycles / test.cycles)) - Math.abs(Math.log10(b.cycles / test.cycles)),
    )[0] : candidates[0]
    setSel(nearest ? nearest.id : null)
  }
  // Point hit areas: at least 44 px across on any screen.
  const hit = Math.max(11, 22 * k)
  const dot = Math.max(5, 6 * k)
  const fitPath = Array.from({ length: 51 }, (_, k) => {
    const n = 10 ** (3 + k / 10)
    return `${k ? 'L' : 'M'}${px(n).toFixed(1)} ${py(FIT(n)).toFixed(1)}`
  }).join('')

  // Arrow keys move between the visible tests in chart order (by cycles).
  const order = TESTS.filter(visible).sort((a, b) => a.cycles - b.cycles)
  const onKey = (event) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key]
    if (!step || !order.length) return
    event.preventDefault()
    const i = order.findIndex((t) => t.id === sel)
    setSel(order[i < 0 ? 0 : (i + step + order.length) % order.length].id)
  }

  const btn = control

  return (
    <section className="border border-white/10 bg-[#0B111C] p-4 sm:p-5" aria-labelledby="sn-heading" data-sn-inspector>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 id="sn-heading" className="text-xl text-white">Specimen and S–N chart, linked</h3>
        <EvidenceTag kind="measured">Measured · 6061-T6 · R = −1 · 8 of 14 tests tabulated</EvidenceTag>
      </div>

      <div className="mt-4 grid items-start gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        {/* Specimen */}
        <div className="min-w-0">
          <Specimen test={test && visible(test) ? test : null} />
          <p className="mt-2 text-[13px] leading-relaxed text-ti-300">
            Bending stress peaks at the outer fibres of the smallest diameter: σ = 32M / (πd³) (slide 8). Every point on the chart is that stress amplitude, at the waist.
          </p>
        </div>

        {/* Chart */}
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Chart layers">
            {layers.map(([id, text]) => (
              <button key={id} type="button" aria-pressed={show[id]} disabled={source} onClick={() => toggle(id)} className={`${btn(show[id])} disabled:opacity-40`}>
                {text}
              </button>
            ))}
            <button type="button" aria-pressed={source} onClick={() => setSource((v) => !v)} className={btn(source)}>
              Source chart · slide 17
            </button>
          </div>

          <div className="mt-2 aspect-[42/29] w-full bg-obsidian">
            {source ? (
              <img src={asset(thumbnail('/assets/gearlab/sn-figure.png'))} alt="Slide 17 S-N chart: experimental failures, runouts at ten million cycles, reference data and the experimental fit" className="h-full w-full bg-[#F4F6F8] object-contain p-1" />
            ) : (
              <svg ref={chartRef} viewBox="0 0 420 290" role="group" aria-label="S-N chart of the tabulated tests. Use the arrow keys to move between tests." tabIndex={0} onKeyDown={onKey} className="block h-full w-full outline-none focus-visible:ring-2 focus-visible:ring-hud/60" data-sn-chart>
                {/* Axes and grid: fixed, whatever is shown */}
                {[3, 4, 5, 6, 7, 8].map((e) => (
                  <g key={e}>
                    <path d={`M${px(10 ** e)} ${Y0}V${Y1}`} stroke={DIM} strokeOpacity="0.18" />
                    <text x={px(10 ** e)} y={Y1 + 4 + fs(10)} textAnchor="middle" fill={DIM} fontSize={fs(10)} className="font-mono">{pow10(e)}</text>
                  </g>
                ))}
                {(k > 1 ? [100, 200, 500, 1000] : [100, 200, 300, 400, 500, 600, 800, 1000]).map((s) => (
                  <g key={s}>
                    <path d={`M${X0} ${py(s)}H${X1}`} stroke={DIM} strokeOpacity={s === 100 || s === 1000 ? 0.3 : 0.12} />
                    <text x={X0 - 6} y={py(s) + fs(9) / 3} textAnchor="end" fill={DIM} fontSize={fs(9)} className="font-mono">{s}</text>
                  </g>
                ))}
                <path d={`M${X0} ${Y0}V${Y1}H${X1}`} fill="none" stroke={DIM} strokeOpacity="0.6" />
                <text x={(X0 + X1) / 2} y="286" textAnchor="middle" fill={INK} fontSize={fs(10)} className="font-mono">Cycles to failure, N</text>
                <text x={fs(10)} y={(Y0 + Y1) / 2} textAnchor="middle" fill={INK} fontSize={fs(10)} className="font-mono" transform={`rotate(-90 ${fs(10)} ${(Y0 + Y1) / 2})`}>σa, MPa</text>
                <path d={`M${px(1e7)} ${Y0}V${Y1}`} stroke={CYAN} strokeOpacity="0.45" strokeDasharray="3 4" />
                <text x={px(1e7) - 4} y={Y0 + fs(9)} textAnchor="end" fill={CYAN} fillOpacity="0.8" fontSize={fs(9)} className="font-mono">Runout 10⁷</text>
                {show.fit && <path d={fitPath} fill="none" stroke={RED} strokeOpacity="0.75" strokeWidth="1.5" />}

                {/* Guides from the selected test to both axes */}
                {test && visible(test) && (() => {
                  const f = fs(9.5)
                  const w = (text) => text.length * f * 0.62 + 6
                  const sLabel = `${test.stress} MPa`
                  const nLabel = fmt(test.cycles)
                  const right = test.cycles >= 1e7
                  return (
                    <g data-guides>
                      <path d={`M${X0} ${py(test.stress)}H${px(test.cycles)}V${Y1}`} fill="none" stroke="#FFFFFF" strokeOpacity="0.7" strokeDasharray="4 3" />
                      <rect x={X0 + 2} y={py(test.stress) - f - 5} width={w(sLabel)} height={f + 3} fill="#05080F" />
                      <text x={X0 + 5} y={py(test.stress) - 5} fill="#FFFFFF" fontSize={f} className="font-mono">{sLabel}</text>
                      <rect x={px(test.cycles) - (right ? w(nLabel) + 2 : 4)} y={Y1 - f - 5} width={w(nLabel)} height={f + 3} fill="#05080F" />
                      <text x={px(test.cycles) + (right ? -5 : 0)} y={Y1 - 5} textAnchor={right ? 'end' : 'start'} fill="#FFFFFF" fontSize={f} className="font-mono">{nLabel}</text>
                    </g>
                  )
                })()}

                {TESTS.filter(visible).map((t) => {
                  const on = t.id === sel
                  const c = t.runout ? CYAN : RED
                  return (
                    <g key={t.id} onClick={() => setSel(t.id)} className="cursor-pointer" data-test={t.id} data-selected={on}>
                      <circle cx={px(t.cycles)} cy={py(t.stress)} r={hit} fill="transparent" />
                      {on && <circle cx={px(t.cycles)} cy={py(t.stress)} r={dot + 4} fill="none" stroke="#FFFFFF" strokeWidth="1.2" />}
                      <circle cx={px(t.cycles)} cy={py(t.stress)} r={dot} fill={t.runout ? '#05080F' : c} stroke={c} strokeWidth="2" />
                      {t.runout && <path d={`M${px(t.cycles) + dot + 2} ${py(t.stress)}h9m-3 -3l3 3l-3 3`} fill="none" stroke={c} strokeWidth="1.3" />}
                    </g>
                  )
                })}
              </svg>
            )}
          </div>

          {/* The same tests as a table: same selection, keyboard and screen-reader route */}
          <div className="mt-3 overflow-x-auto">
            <table className="w-full border-collapse text-left font-mono text-[12px] tabular-nums" data-sn-table>
              <caption className="sr-only">Tabulated rotating-beam tests, sorted by cycles. Select a test to show it on the chart.</caption>
              <thead className="text-ti-400">
                <tr className="border-b border-white/10">
                  <th scope="col" className="py-1.5 pr-3 font-normal">Test</th>
                  <th scope="col" className="py-1.5 pr-3 text-right font-normal">σa, MPa</th>
                  <th scope="col" className="py-1.5 pr-3 text-right font-normal">N, cycles</th>
                  <th scope="col" className="py-1.5 pr-3 font-normal">Result</th>
                  <th scope="col" className="py-1.5 text-right font-normal">Slide</th>
                </tr>
              </thead>
              <tbody>
                {TESTS.slice().sort((a, b) => a.cycles - b.cycles).map((t) => {
                  const on = t.id === sel
                  const shown = visible(t)
                  return (
                    <tr key={t.id} data-row={t.id} data-selected={on} className={`border-b border-white/[0.06] ${on ? 'bg-white/[0.06] text-white' : shown ? 'text-ti-100' : 'text-ti-400'}`}>
                      <th scope="row" className="py-0.5 pr-3 font-normal">
                        <button
                          type="button"
                          aria-pressed={on}
                          disabled={!shown}
                          onClick={() => setSel(t.id)}
                          className={`min-h-[44px] min-w-[44px] cursor-pointer px-1 text-left underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-hud disabled:cursor-not-allowed disabled:no-underline md:min-h-[30px] ${on ? 'text-hud' : ''}`}
                        >
                          T{t.id}
                        </button>
                      </th>
                      <td className="pr-3 text-right">{t.stress}</td>
                      <td className="pr-3 text-right">{fmt(t.cycles)}</td>
                      <td className={`pr-3 ${shown ? (t.runout ? 'text-hud' : 'text-red-300') : ''}`}>{t.runout ? 'Runout' : 'Failure'}{shown ? '' : ' · hidden'}</td>
                      <td className="text-right">{t.slide}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          <button type="button" onClick={downloadCsv} className={`${control()} mt-3`} data-csv>
            Download CSV · 8 tabulated tests
          </button>
        </div>
      </div>

      {/* Readout */}
      <div className="mt-4 grid gap-x-6 gap-y-1 border-t border-white/10 pt-3 font-mono text-[12px] sm:grid-cols-[auto_1fr]" aria-live="polite" data-sn-readout={test ? test.id : 'none'}>
        {test ? (
          <>
            <p className="text-white">
              Test {test.id}
              {test.specimen && <span className="ml-2 text-ti-300">{test.specimen}</span>}
            </p>
            <p className={test.runout ? 'text-hud' : 'text-red-300'}>
              {test.stress} MPa · {fmt(test.cycles)} cycles · {test.runout ? 'Runout: reached 10⁷ cycles without failure' : 'Failure'}
            </p>
            <p className="text-ti-300 sm:col-span-2">
              {test.runout ? 'Marked with an asterisk on the slide: not a failure-life measurement. ' : ''}Source: deck slide {test.slide}.{' '}
              <a href={`${asset(DECK)}#page=${test.slide}`} target="_blank" rel="noreferrer" className="text-hud underline underline-offset-4">
                Open slide ↗
              </a>
            </p>
          </>
        ) : (
          <p className="text-ti-300 sm:col-span-2">Turn on Failures or Runouts to inspect a test.</p>
        )}
      </div>
      <p className="mt-3 text-sm leading-relaxed text-ti-300">
        Fit on slide 17: σ = 816.0 · N^−0.078. The deck reports 14 tests from 125.64 to 565.38 MPa; six of them appear only as markers on the source chart, so they are not re-plotted. Reference data from the chart is omitted.
      </p>
    </section>
  )
}
