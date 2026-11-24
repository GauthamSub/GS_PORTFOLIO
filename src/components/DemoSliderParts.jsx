import { control } from '../lib/controls.js'

const LABEL = { demonstrating: 'Demonstrating', paused: 'Paused', manual: 'Manual' }

// Keep the primary playback button mounted so it retains keyboard focus when
// switching between Play, Pause, Resume and Replay.
// Under reduced motion there is no demo, so only Reset can show.
export function DemoControls({ demo, reset = null, disabled = false }) {
  const { status, phase } = demo
  const showReset = reset && demo.value !== demo.initial
  const action = {
    demonstrating: ['Pause', demo.pause],
    paused: ['Resume', demo.resume],
    manual: ['Replay', demo.replay],
    idle: [demo.ran ? 'Replay' : 'Play demo', demo.replay],
  }[phase]
  return (
    <div className="flex flex-wrap items-center gap-2" data-demo-status={status}>
      {!demo.reduce && (
        <>
          <button type="button" onClick={action[1]} disabled={disabled} className={`${control()} min-w-24 justify-center`}>{action[0]}</button>
          <span role="status" className="font-mono text-xs text-ti-300">{LABEL[status] ?? ''}</span>
        </>
      )}
      {!demo.reduce && phase === 'paused' && (
        <button type="button" onClick={demo.replay} disabled={disabled} className={control()}>Replay</button>
      )}
      {showReset && (
        <button type="button" onClick={demo.reset} disabled={disabled} className={control()}>{reset}</button>
      )}
    </div>
  )
}

// Threshold ticks under a native range input. The thumb centre travels from
// half a thumb in from each end, so marks use the same inset (16 px thumb).
// Negative margin lifts the ticks to the track: inputs are h-11 (44 px) on
// phones and md:h-6 (24 px) above, with the track on the centre line. Inputs
// sit on z-[1] so the thumb covers a tick it passes over.
export function TrackMarks({ min, max, marks }) {
  return (
    <div aria-hidden="true" className="pointer-events-none relative -mt-[19px] h-6 font-mono text-[11px] text-ti-400 md:-mt-[9px]" data-track-marks>
      {marks.map(({ at, label }) => (
        <span
          key={at}
          className="absolute top-0 flex -translate-x-1/2 flex-col items-center whitespace-nowrap"
          style={{ left: `calc(8px + (100% - 16px) * ${(at - min) / (max - min)})` }}
        >
          <span className="h-1.5 w-px bg-ti-400" />
          {label}
        </span>
      ))}
    </div>
  )
}
