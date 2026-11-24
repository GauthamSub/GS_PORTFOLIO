import { useId, useMemo, useState } from 'react'
import { control, slider } from '../lib/controls.js'
import { ZONES, zoneOf } from '../lib/parksenseZones.js'

// Event recorder: one deterministic 2 s scenario, replayed through the two
// firmware versions the report describes. Same inputs every time:
//   - the car steps across one threshold (threshold + 1 cm → threshold − 1 cm) at 1000 ms
//   - the ping at 400 ms gets no echo
//   - key "4" is pressed 700–850 ms, key "7" 1700–1850 ms
// From the report and sketch: the 30 ms pulseIn() timeout, the ~1 s blocking
// wait it replaced, the zone thresholds and the outputs per zone.
// Illustrative (not in the report): the 100 ms ping interval and key timing.
// During a missed echo the outputs hold their last state, as in the garage.

const END = 2000
const PING_MS = 100
const MISS_AT = 400
const STEP_AT = 1000
const US_PER_CM = 58 // HC-SR04 round trip, about 58 µs per cm
const WAIT = { timeout: 30, blocking: 1000 }
const KEYS = [
  { key: '4', down: 700, up: 850 },
  { key: '7', down: 1700, up: 1850 },
]
const PRESETS = [120, 70, 20]
const FIRMWARE = [
  ['timeout', '30 ms timeout'],
  ['blocking', '~1 s blocking wait'],
]

function run(threshold, firmware) {
  const distanceAt = (t) => (t < STEP_AT ? threshold + 1 : threshold - 1)
  const pings = []
  const blocked = []
  let t = 0
  while (t < END) {
    if (t === MISS_AT) {
      const wait = WAIT[firmware]
      pings.push({ t, miss: true, wait })
      blocked.push([t, t + wait])
      t = Math.ceil((t + wait) / PING_MS) * PING_MS // next scheduled ping once the loop is free
    } else {
      const d = distanceAt(t)
      pings.push({ t, d, echo: (d * US_PER_CM) / 1000 })
      t += PING_MS
    }
  }
  const isBlocked = (time) => blocked.some(([a, b]) => time >= a && time < b)
  // A press counts if the loop is free at any moment while the key is down.
  const keys = KEYS.map((k) => {
    let seen = null
    for (let time = k.down; time <= k.up; time += 1) if (!isBlocked(time)) { seen = time; break }
    return { ...k, seen }
  })
  // Outputs follow the last valid reading: zone segments over time.
  const segments = []
  let zone = null
  for (const p of pings) {
    if (p.miss) continue
    const z = zoneOf(p.d)
    if (z !== zone) {
      if (segments.length) segments[segments.length - 1].end = p.t
      segments.push({ start: p.t, end: END, zone: z })
      zone = z
    }
  }
  return { pings, blocked, keys, segments, isBlocked, distanceAt }
}

const pct = (t) => `${(t / END) * 100}%`
const span = (a, b) => ({ left: pct(a), width: `max(3px, ${((b - a) / END) * 100}%)` })

function Track({ label, children }) {
  return (
    <div className="grid grid-cols-[5.5rem_minmax(0,1fr)] items-center gap-3 sm:grid-cols-[8rem_minmax(0,1fr)]">
      <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-ti-400">{label}</span>
      <div className="relative h-8 border-b border-white/10">{children}</div>
    </div>
  )
}

export default function ParkSenseRecorder() {
  const [threshold, setThreshold] = useState(70)
  const [firmware, setFirmware] = useState('blocking')
  const [at, setAt] = useState(800)
  const id = useId()
  const sim = useMemo(() => run(threshold, firmware), [threshold, firmware])

  // State at the scrubber
  const last = [...sim.pings].reverse().find((p) => p.t <= at)
  const lastValid = [...sim.pings].reverse().find((p) => p.t <= at && !p.miss)
  const waiting = sim.pings.find((p) => p.miss && at >= p.t && at < p.t + p.wait)
  const seg = sim.segments.find((s) => at >= s.start && at < s.end) ?? sim.segments[0]
  const z = ZONES[seg.zone]
  const keyNow = sim.keys.filter((k) => k.seen !== null && k.seen <= at).at(-1)
  const lost = sim.keys.filter((k) => k.seen === null)
  const lostNow = lost.find((k) => at >= k.down)
  const echoState = waiting
    ? `no echo · waiting in pulseIn() (${at - waiting.t} of ${waiting.wait} ms)`
    : last?.miss
      ? 'no echo · timed out, reading treated as out of range'
      : `echo ${last ? last.echo.toFixed(2) : '—'} ms (${lastValid?.d ?? '—'} cm)`

  return (
    <div className="space-y-5" data-recorder data-firmware={firmware} data-threshold={threshold}>
      <p className="max-w-[68ch] text-sm leading-relaxed text-ti-300">
        One scenario, two firmware versions. The car steps from {threshold + 1} cm to {threshold - 1} cm at {STEP_AT} ms, the {MISS_AT} ms ping gets no echo, and two keys are pressed. Everything else follows from the wait.
      </p>

      <div className="flex flex-wrap gap-x-6 gap-y-3">
        <div role="group" aria-label="Threshold crossing" className="flex flex-wrap gap-2">
          {PRESETS.map((value) => (
            <button key={value} type="button" aria-pressed={threshold === value} onClick={() => setThreshold(value)} className={control(threshold === value)}>
              {value + 1} → {value - 1} cm
            </button>
          ))}
        </div>
        <div role="group" aria-label="Firmware" className="flex flex-wrap gap-2">
          {FIRMWARE.map(([value, text]) => (
            <button key={value} type="button" aria-pressed={firmware === value} onClick={() => setFirmware(value)} className={control(firmware === value)}>
              {text}
            </button>
          ))}
        </div>
      </div>

      <p className="font-mono text-[12px] text-ti-300" data-rule>
        {ZONES[zoneOf(threshold + 1)].label} ({ZONES[zoneOf(threshold + 1)].test}) → {ZONES[zoneOf(threshold - 1)].label} ({ZONES[zoneOf(threshold - 1)].test}). At exactly {threshold} cm: {ZONES[zoneOf(threshold)].label}.
      </p>

      {/* Tracks share one time axis; the cursor marks the scrubbed instant */}
      <div className="relative space-y-1" aria-hidden="true">
        <Track label="Distance">
          <span className="absolute inset-y-2 bg-white/10" style={span(0, STEP_AT)} />
          <span className="absolute inset-y-2 bg-white/20" style={span(STEP_AT, END)} />
          <span className="absolute top-1/2 -translate-y-1/2 pl-1 font-mono text-[11px] text-ti-100" style={{ left: pct(0) }}>{threshold + 1} cm</span>
          <span className="absolute top-1/2 -translate-y-1/2 pl-1 font-mono text-[11px] text-ti-100" style={{ left: pct(STEP_AT) }}>{threshold - 1} cm</span>
        </Track>
        <Track label="Echo pulse">
          {sim.pings.map((p) => (
            <span
              key={p.t}
              data-ping={p.miss ? 'miss' : 'echo'}
              className={`absolute inset-y-2 ${p.miss ? 'bg-amber-300/70' : 'bg-ti-300'}`}
              style={p.miss ? span(p.t, p.t + p.wait) : { left: pct(p.t), width: '2px' }}
            />
          ))}
        </Track>
        <Track label="4×4 keypad">
          {sim.keys.map((k) => (
            <span
              key={k.key}
              data-key={k.key}
              data-lost={k.seen === null}
              className={`absolute inset-y-1 flex items-center justify-center border font-mono text-[11px] ${k.seen === null ? 'border-red-400 bg-red-400/20 text-red-200' : 'border-white/40 bg-white/10 text-white'}`}
              style={span(k.down, k.up)}
            >
              {k.key}
            </span>
          ))}
        </Track>
        <Track label="LED matrix">
          {sim.segments.map((s) => (
            <span key={s.start} className="absolute inset-y-2 border-l border-obsidian" style={{ ...span(s.start, s.end), backgroundColor: `${ZONES[s.zone].color}55` }} />
          ))}
        </Track>
        <Track label="SG90 servo">
          {sim.segments.map((s) => (
            <span key={s.start} className="absolute inset-y-2 flex items-center border-l border-obsidian pl-1 font-mono text-[11px] text-white" style={{ ...span(s.start, s.end), backgroundColor: 'rgb(255 255 255 / 0.06)' }}>
              {ZONES[s.zone].angle}°
            </span>
          ))}
        </Track>
        {/* Cursor */}
        <div className="pointer-events-none absolute inset-y-0 left-[calc(5.5rem+0.75rem)] right-0 sm:left-[calc(8rem+0.75rem)]">
          <span className="absolute inset-y-0 w-px bg-hud" style={{ left: pct(at) }} />
        </div>
      </div>

      <div className="grid grid-cols-[5.5rem_minmax(0,1fr)] items-center gap-3 sm:grid-cols-[8rem_minmax(0,1fr)]">
        <label htmlFor={id} className="font-mono text-[11px] uppercase tracking-[0.08em] text-ti-400">Time</label>
        <div>
          <input id={id} type="range" min="0" max={END} step="10" value={at} onChange={(e) => setAt(Number(e.target.value))} aria-valuetext={`${at} milliseconds`} className={slider} />
          <div className="flex justify-between font-mono text-[11px] text-ti-400" aria-hidden="true">
            <span>0</span><span>500</span><span>1000</span><span>1500</span><span>2000 ms</span>
          </div>
        </div>
      </div>

      {/* Readout at the scrubbed instant */}
      <dl className="grid gap-x-6 gap-y-2 border-t border-white/10 pt-4 font-mono text-[12px] sm:grid-cols-2" aria-live="polite" data-recorder-readout>
        {[
          ['t', `${at} ms · loop ${sim.isBlocked(at) ? 'blocked in pulseIn()' : 'running'}`],
          ['Distance', `${sim.distanceAt(at)} cm actual · last reading ${lastValid ? `${lastValid.d} cm` : '—'}`],
          ['Echo', echoState],
          ['Keypad', lostNow && lostNow.seen === null && at >= lostNow.down ? `key ${lostNow.key} pressed ${lostNow.down}–${lostNow.up} ms: lost, loop blocked` : keyNow ? `key ${keyNow.key} read at ${keyNow.seen} ms` : 'no key yet'],
          ['LED matrix', `${z.label} · ${z.iconName}`],
          ['SG90', `${z.angle}°`],
        ].map(([k, v]) => (
          <div key={k} className="flex gap-3">
            <dt className="w-20 shrink-0 text-ti-400">{k}</dt>
            <dd className={k === 'Keypad' && v.includes('lost') ? 'text-red-300' : 'text-white'}>{v}</dd>
          </div>
        ))}
      </dl>

      <p className="text-sm leading-relaxed text-ti-300" data-recorder-summary>
        {lost.length
          ? `With the ~1 s wait, key ${lost.map((k) => k.key).join(', ')} is lost: it is pressed and released while the loop is stuck in pulseIn(). The threshold change at ${STEP_AT} ms also reaches the matrix and servo only at ${sim.segments[1]?.start ?? '—'} ms.`
          : `With the 30 ms timeout, both keys are read and the threshold change at ${STEP_AT} ms reaches the matrix and servo at the next ping.`}
      </p>
      <p className="text-[13px] leading-relaxed text-ti-400">
        From the report and sketch: the 30 ms timeout, the ~1 s blocking wait, the thresholds and outputs. Illustrative inputs, identical for both versions: the 100 ms ping interval, the key timing and the distance step. Outputs hold during a missed echo, as in the garage view.
      </p>
    </div>
  )
}
