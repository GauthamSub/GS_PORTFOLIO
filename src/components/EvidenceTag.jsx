// One label that tells measured data from illustrations, used in every
// figure header. Measured: white text, solid mark. Model or simulation:
// amber text, hollow mark. Never cyan (reserved for selection and links).
export default function EvidenceTag({ kind, children }) {
  const measured = kind === 'measured'
  return (
    <p
      className={`inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.08em] ${measured ? 'text-white' : 'text-amber-200'}`}
      data-evidence={kind}
    >
      <span aria-hidden="true" className={`size-2 ${measured ? 'bg-white' : 'border border-amber-200'}`} />
      {children}
    </p>
  )
}
