import { useId, useState } from 'react'
import { slider } from '../lib/controls.js'
import { TESTS } from './SnInspector.jsx'

// Diameter sensitivity at constant bending moment, for one tabulated test.
// The deck computes σa from the measured waist diameter (slide 8: σ = My/I,
// I = πd⁴/64). The diameters themselves are not tabulated, so this works in
// ratios: σ(d) / σ(d₀) = (d₀ / d)³. The ± uncertainty is the visitor's
// hypothetical input, not a measured tolerance. θ comes from the section above.

const RED = '#F87171'
const CYAN = '#00E5FF'
const INK = '#DCE7EE'
const byCycles = TESTS.slice().sort((a, b) => a.cycles - b.cycles)

export default function DiameterLab({ theta }) {
  const [testId, setTestId] = useState(13)
  const [tol, setTol] = useState(1)
  const ids = { test: useId(), tol: useId() }
  const test = TESTS.find((t) => t.id === testId)
  const u = tol / 100
  const nominal = test.stress
  const high = nominal / (1 - u) ** 3 // diameter under nominal: higher stress
  const low = nominal / (1 + u) ** 3
  const c = Math.cos((theta * Math.PI) / 180)
  const state = Math.abs(c) < 0.05 ? 'neutral axis' : c > 0 ? 'tension' : 'compression'
  const at = (s) => s * c
  const f = (v) => v.toFixed(1)
  // Range bar: ±25 % of nominal across the full width.
  const x = (s) => `${50 + ((s / nominal - 1) / 0.5) * 100}%`

  return (
    <div className="space-y-4" data-diameter-lab>
      <ol className="space-y-1 font-mono text-[12px] leading-relaxed text-ti-100">
        <li>M fixed by the load; I = πd⁴ / 64; outer fibre c = d / 2</li>
        <li>σ = M·c / I = 32M / (πd³)  ⇒  σ ∝ d⁻³</li>
        <li>σ(d) / σ(d₀) = (d₀ / d)³ ≈ 1 − 3·Δd / d₀</li>
      </ol>

      <div className="grid gap-4 sm:grid-cols-2">
        <label htmlFor={ids.test} className="block font-mono text-[11px] text-ti-300">
          Tabulated test (measured σa)
          <select
            id={ids.test}
            value={testId}
            onChange={(e) => setTestId(Number(e.target.value))}
            className="mt-1 block min-h-11 w-full border border-white/20 bg-obsidian px-3 text-[15px] text-white focus:border-hud focus:outline-2 focus:outline-hud md:min-h-9"
          >
            {byCycles.map((t) => (
              <option key={t.id} value={t.id}>
                T{t.id} · {t.stress} MPa · {t.runout ? 'runout' : 'failure'}
              </option>
            ))}
          </select>
        </label>
        <div>
          <label htmlFor={ids.tol} className="flex justify-between font-mono text-[11px] text-ti-300">
            Diameter uncertainty (hypothetical) <output htmlFor={ids.tol} className="tabular-nums text-white">± {tol.toFixed(1)} %</output>
          </label>
          <input id={ids.tol} type="range" min="0" max="5" step="0.1" value={tol} onChange={(e) => setTol(Number(e.target.value))} aria-valuetext={`plus or minus ${tol.toFixed(1)} percent`} className={slider} />
        </div>
      </div>

      {/* Stress amplitude bounds */}
      <div aria-hidden="true" className="relative h-8 border-b border-white/10">
        <span className="absolute inset-y-2 bg-white/15" style={{ left: x(low), width: `calc(${x(high)} - ${x(low)})` }} />
        <span className="absolute inset-y-0 w-px bg-white" style={{ left: x(nominal) }} />
      </div>

      <dl className="grid gap-x-6 gap-y-1.5 font-mono text-[12px] sm:grid-cols-2" aria-live="polite" data-diameter-readout>
        <div className="flex gap-3"><dt className="w-28 shrink-0 text-ti-400">σa, measured</dt><dd className="text-white">{nominal} MPa (T{test.id}, slide {test.slide})</dd></div>
        <div className="flex gap-3"><dt className="w-28 shrink-0 text-ti-400">σa range</dt><dd className="text-white">{f(low)} to {f(high)} MPa (−{f((1 - low / nominal) * 100)} / +{f((high / nominal - 1) * 100)} %)</dd></div>
        <div className="flex gap-3 sm:col-span-2">
          <dt className="w-28 shrink-0 text-ti-400">At θ = {theta}°</dt>
          <dd style={{ color: Math.abs(c) < 0.05 ? INK : c > 0 ? RED : CYAN }}>
            σ = σa·cos θ = {f(at(nominal))} MPa ({f(Math.min(at(low), at(high)))} to {f(Math.max(at(low), at(high)))}) · {state}
          </dd>
        </div>
      </dl>

      <p className="text-[13px] leading-relaxed text-ti-400">
        Each σa above was computed in the deck from the measured waist diameter; those diameters are not tabulated here, so the model works in ratios. A 1 % undersize waist raises σa by about 3 %. The uncertainty is a hypothetical input, not a measured tolerance. θ follows the section above.
      </p>
    </div>
  )
}
