// Optional deep-dive below a page's primary evidence. Collapsed by default so
// the default view stays clean; the summary names what is inside and what kind
// of evidence it is (model / simulation vs measured), never cyan until opened.
export default function Explorer({ id, title, kind, children, className = '' }) {
  return (
    <details id={id} className={`group mt-6 scroll-mt-28 border-t border-white/10 pt-2 lg:scroll-mt-32 ${className}`} data-explorer={id}>
      <summary className="flex min-h-11 cursor-pointer list-none flex-wrap items-center gap-x-3 gap-y-1 py-2 text-white marker:hidden hover:text-hud focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-hud [&::-webkit-details-marker]:hidden">
        <span aria-hidden="true" className="font-mono text-ti-400 transition-transform group-open:rotate-90">›</span>
        <span className="text-[15px] font-medium">{title}</span>
        {kind && <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-amber-200">{kind}</span>}
      </summary>
      <div className="pb-2 pt-3">{children}</div>
    </details>
  )
}
