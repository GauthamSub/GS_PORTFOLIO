import RoverPackaging from './RoverPackaging.jsx'

// NASA primary artifact: one subsystem selector (inside RoverPackaging) drives
// the simplified model, the paired source drawing, the explanation and the
// mechanism model, so they always describe the same subsystem.
export default function NasaSubsystems() {
  return (
    <div>
      <RoverPackaging />
      <p className="max-w-[70ch] text-sm leading-relaxed text-ti-300">Concept drawings from preliminary design. No built rover or field test is claimed.</p>
    </div>
  )
}
