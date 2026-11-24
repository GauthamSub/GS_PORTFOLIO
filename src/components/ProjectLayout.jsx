import { Link } from 'react-router'
import { asset, experiences, misc } from '../data/experiences.js'
import { thumbnail } from '../data/media.js'

// Shared shell for every project subpage (Stark HUD theme), laid out as an
// engineering spec sheet. The 3-bar menu, grid, and corner reticles come from
// RootLayout. This adds, top to bottom:
//   back link → org / title / logo plate → one-sentence contribution →
//   role / timeline / status / tools → jump links → primary artifact →
//   result / team → page sections (children) → one "Next project" link.
//
//   <ProjectLayout
//     project={experiences.find((p) => p.slug === 'honda')}
//     contribution="What I did." status="Where it stands." result="What it showed." team="Team scope."
//     anchors={[['artifact', 'Artifact'], ['decisions', 'Decisions']]}
//   >
//     <section id="artifact" className={anchorOffset}>…</section>
//   </ProjectLayout>

// Put this on every anchor target. The menu button and the top band are fixed
// over the first 6rem (7rem on lg), so a target must stop below them.
export const anchorOffset = 'scroll-mt-28 lg:scroll-mt-32'

// Walk order for the Next link: the seven teeth, then the Workshop, then wrap.
const sequence = [...experiences, { ...misc, label: 'Workshop' }]

const eyebrow = 'font-mono text-xs uppercase tracking-[0.08em] text-ti-400'
const label = 'font-mono text-[11px] uppercase tracking-[0.08em] text-ti-400'

// Marion's red darkens toward the image edge, so its edge is faded into the plate.
const featherMask = {
  maskImage:
    'linear-gradient(to right, transparent, #000 9%, #000 91%, transparent), linear-gradient(to bottom, transparent, #000 9%, #000 91%, transparent)',
  maskComposite: 'intersect',
}

// Role, timeline, status, tools: one compact row, above the artifact, so the
// visitor knows what the page is before a multi-screen module starts. Status is
// amber: work in progress, never read as a selection or a finished result.
function Facts({ project, status }) {
  const cells = [
    ['Role', project.specRole || project.role],
    ['Timeline', project.period],
    ['Status', status],
    ['Tools', project.tools],
  ].filter(([, value]) => value)
  if (!cells.length || project.slug === 'drawings') return null

  return (
    <dl aria-label="Project facts" className="mt-8 flex flex-wrap gap-x-8 gap-y-3 border-t border-white/10 pt-5" data-facts>
      {cells.map(([term, value]) => (
        <div key={term} className="min-w-0 max-w-full">
          <dt className={label}>{term}</dt>
          <dd className={`mt-1 break-words text-[15px] leading-snug ${term === 'Status' ? 'text-amber-200' : 'text-ti-100'}`} {...(term === 'Status' ? { 'data-status': true } : {})}>{value}</dd>
        </div>
      ))}
    </dl>
  )
}

// What the work showed and what was team work, after the artifact.
function Findings({ result, team }) {
  const rows = [
    ['Result', result],
    ['Team scope', team],
  ].filter(([, text]) => text)
  if (!rows.length) return null
  return (
    <dl className="mt-8 grid max-w-[68ch] gap-5">
      {rows.map(([term, text]) => (
        <div key={term}>
          <dt className={label}>{term}</dt>
          <dd className="mt-1 leading-relaxed text-ti-100">{text}</dd>
        </div>
      ))}
    </dl>
  )
}

// One clear way forward at the foot of every case study.
function NextLink({ project }) {
  return (
    <nav aria-label="Next project" className="mt-20 border-t border-white/10 pt-8">
      <Link
        to={project.path}
        rel="next"
        className="group inline-flex min-h-11 flex-col gap-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-hud"
      >
        <span className={label}>Next project</span>
        <span className="text-2xl font-medium tracking-[-0.01em] text-white transition-colors group-hover:text-hud">
          {project.label} <span aria-hidden="true">→</span>
        </span>
      </Link>
    </nav>
  )
}

// Pages outside the walk order (Workshop subpages) pass their own `back` link
// and, optionally, their own `next` project.
export default function ProjectLayout({ project, contribution, status, result, team, brief, anchors = [], primaryArtifact, indexControls, back = { to: '/#gear-hub', label: 'All work' }, next, children }) {
  const position = sequence.findIndex((item) => item.slug === project.slug)
  const following = next ?? (position >= 0 ? sequence[(position + 1) % sequence.length] : null)

  return (
    <main className="reading-surface mx-auto min-h-svh max-w-5xl px-6 pb-24 pt-24 text-readout md:px-10 lg:pt-28">
      <title>{`${project.title || project.label} - Gautham Subramanian`}</title>

      <Link to={back.to} className="group inline-flex min-h-11 items-center gap-2 text-sm text-ti-300 transition-colors hover:text-hud">
        <span aria-hidden="true" className="transition-transform duration-300 group-hover:-translate-x-1">←</span>
        {back.label}
      </Link>

      <header className="mt-6 sm:mt-10">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
          <div className="min-w-0 flex-1 basis-72">
            <p className={eyebrow}>{project.org}</p>
            <h1 className="mt-2 text-3xl font-medium leading-[1.08] tracking-[-0.02em] text-white sm:mt-4 sm:text-5xl">
              <span className="sm:hidden">{project.mobileTitle || project.label}</span>
              <span className="hidden sm:inline">{project.title || project.label}</span>
            </h1>
          </div>
          {project.logo && (
            <div
              style={{ backgroundColor: project.plate }}
              className="hidden h-24 shrink-0 items-center rounded-sm px-6 py-4 sm:flex"
            >
              <img
                src={asset(thumbnail(project.logo))}
                alt={`${project.label} logo`}
                style={project.feather ? featherMask : undefined}
                className="max-h-full max-w-[11rem] object-contain"
              />
            </div>
          )}
        </div>
        {brief && <p className="mt-6 max-w-[60ch] text-lg leading-relaxed text-ti-100">{brief}</p>}
        {contribution && (
          <p className="mt-6 max-w-[62ch] text-lg leading-relaxed text-white sm:text-xl" data-contribution>{contribution}</p>
        )}
      </header>

      <Facts project={project} status={status} />
      {/* Jump links sit above the modules they reach. Plain hash links: the
          browser moves both the scroll position and the keyboard starting
          point; every target carries a scroll-margin for the fixed header. */}
      {anchors.length > 1 && (
        <nav aria-label="On this page" className="mt-4">
          <ul className="flex flex-wrap gap-x-6 gap-y-1 text-sm">
            {anchors.map(([id, text]) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  className="inline-flex min-h-[44px] items-center text-ti-100 underline decoration-white/25 underline-offset-[5px] transition-colors hover:text-hud hover:decoration-hud"
                >
                  {text}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}

      {indexControls && <div className="mt-8">{indexControls}</div>}
      {primaryArtifact && <div className="mt-8">{primaryArtifact}</div>}
      <Findings result={result} team={team} />

      <div className="mt-12">{children}</div>

      {following && <NextLink project={following} />}
    </main>
  )
}
