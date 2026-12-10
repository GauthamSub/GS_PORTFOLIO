import { Link, useLocation } from 'react-router'
import { asset, experiences, misc } from '../data/experiences.js'
import { thumbnail } from '../data/media.js'
import { GlassLens } from './LiquidGlass.jsx'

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

// Keep jump targets clear of the fixed navigation.
export const anchorOffset = 'scroll-mt-20'

// Walk order for the Next link: the seven teeth, then the Workshop, then wrap.
const sequence = [...experiences, { ...misc, label: 'Workshop' }]

const eyebrow = 'font-mono text-xs uppercase tracking-[0.08em] text-ti-400'
const label = 'font-mono text-[11px] uppercase tracking-[0.08em] text-ti-400'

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
    <dl aria-label="Project facts" className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-white/10 pt-4 sm:mt-7 sm:flex sm:flex-wrap sm:gap-x-8 sm:pt-5" data-facts>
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
        className="glass-surface glass-segmented glass-choice glass-focus group inline-grid min-w-[min(100%,17rem)] grid-cols-[minmax(0,1fr)_auto] items-center gap-4 rounded-2xl px-4 py-3.5"
      >
        <span className="grid gap-1">
          <span className={label}>Next project</span>
          <span className="text-xl font-medium tracking-tight text-white">{project.label}</span>
        </span>
        <span aria-hidden="true" className="grid size-9 place-items-center rounded-full bg-white/5 text-hud motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5">→</span>
      </Link>
    </nav>
  )
}

// Pages outside the walk order (Workshop subpages) pass their own `back` link
// and, optionally, their own `next` project.
export default function ProjectLayout({ project, contribution, status, result, team, brief, anchors = [], primaryArtifact, indexControls, back = { to: '/#gear-hub', label: 'All work' }, next, children }) {
  const { hash } = useLocation()
  const position = sequence.findIndex((item) => item.slug === project.slug)
  const following = next ?? (position >= 0 ? sequence[(position + 1) % sequence.length] : null)

  return (
    <main className="project-glass reading-surface mx-auto min-h-svh max-w-5xl px-6 pb-24 pt-20 text-readout sm:pt-24 md:px-10 lg:pt-28">

      <Link to={back.to} className="glass-surface glass-segmented glass-choice glass-focus group inline-flex min-h-11 items-center gap-2 rounded-full px-3.5 text-sm font-medium">
        <span aria-hidden="true" className="text-[var(--glass-accent)] motion-safe:transition-transform motion-safe:group-hover:-translate-x-0.5">←</span>
        {back.label}
      </Link>

      <header className="mt-4 sm:mt-8">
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
              className={`logo-interaction hidden h-24 shrink-0 items-center rounded-sm sm:flex ${
                project.logoCover ? 'w-44 overflow-hidden' : 'px-6 py-4'
              }`}
            >
              <img
                src={asset(thumbnail(project.logo))}
                alt={project.logoAlt || `${project.label} logo`}
                className={`logo-motion ${project.logoCover ? 'h-full w-full scale-[1.4] object-cover' : 'max-h-full max-w-[11rem] object-contain'}`}
              />
            </div>
          )}
        </div>
        {brief && <p className="mt-4 max-w-[60ch] text-base leading-relaxed text-ti-100 sm:mt-5 sm:text-lg">{brief}</p>}
        {contribution && (
          <p className="mt-4 max-w-[62ch] text-base leading-relaxed text-white sm:mt-5 sm:text-xl" data-contribution>{contribution}</p>
        )}
      </header>

      <Facts project={project} status={status} />
      {/* Jump links sit above the modules they reach. Plain hash links: the
          browser moves both the scroll position and the keyboard starting
          point; every target carries a scroll-margin for the fixed header. */}
      {anchors.length > 1 && (
        <nav aria-label="On this page" className="glass-surface glass-segmented mt-5 max-w-full rounded-2xl p-1 sm:w-fit">
          <ul className="grid grid-cols-2 gap-1 text-sm sm:flex sm:flex-wrap">
            {anchors.map(([id, text]) => {
              const target = `#${id}`
              const current = hash === target
              return (
                <li key={id}>
                  <a
                    href={target}
                    aria-current={current ? 'location' : undefined}
                    className="glass-choice glass-focus flex min-h-11 items-center rounded-xl px-3 font-medium"
                  >
                    {current && <GlassLens id={`jump-lens-${project.slug}`} />}
                    <span className="glass-choice-label">{text}</span>
                  </a>
                </li>
              )
            })}
          </ul>
        </nav>
      )}

      {indexControls && <div className="mt-8">{indexControls}</div>}
      {primaryArtifact && <div className="mt-6 sm:mt-8">{primaryArtifact}</div>}
      <Findings result={result} team={team} />

      <div className="mt-12">{children}</div>

      {following && <NextLink project={following} />}
    </main>
  )
}
