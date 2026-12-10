import { Link } from 'react-router'
import ProjectLayout from '../components/ProjectLayout.jsx'
import DeadboltInspector from '../components/DeadboltInspector.jsx'
import { asset, misc } from '../data/experiences.js'
import { caseStudies } from '../data/projectDetails.js'
import { airMotor } from '../data/machineShop.js'
import { thumbnail } from '../data/media.js'

// Compact entries: one artifact, one engineering decision, one link.
const entries = [
  {
    id: 'air-motor',
    title: 'ME2900 Air Motor — Machining', scope: 'ME 2900 · Fabrication',
    decision: 'Four parts machined in the ME 2900 shop, with a bench video of the assembled air motor running.',
    image: airMotor.video.poster, alt: airMotor.video.posterAlt,
    path: `${airMotor.path}#run`, linkLabel: 'Watch the air motor run',
  },
  {
    id: 'lego-rover',
    title: 'LEGO Mindstorms Mars Rover', scope: 'Coursework · robotics',
    decision: 'A custom claw handles the mission tasks; Arduino distance sensors drive LED feedback. Separate from the NASA L’SPACE rover.',
    image: '/assets/Mars Rover.png', alt: 'LEGO Mindstorms rover coursework poster', light: true,
    href: '/assets/Mars Rover Lab report.pdf', linkLabel: 'Open the lab report (PDF)',
  },
  {
    title: '3D-printed enclosure', scope: 'Personal fabrication',
    decision: 'Printed the EchoVision housing so the camera, board, battery and speaker hold one fixed field of view.',
    image: '/assets/echovision/enclosure.jpg', alt: 'EchoVision printed enclosure', rotate: true,
    path: '/project/echovision', linkLabel: 'See the EchoVision packaging',
  },
  {
    title: 'Deadbolt lock drawings', scope: 'ENGR 1182 · SolidWorks',
    decision: 'Drew the plate, dial and deadbolt as separate dimensioned sheets; the set does not define the full mating geometry.',
    image: '/assets/deadbolt/deadbolt-subassembly.png', alt: 'Deadbolt subassembly drawing', light: true,
    path: '/drawings', linkLabel: 'Open the drawing set',
  },
]

function Entry({ entry }) {
  const link = entry.href
    ? <a href={asset(entry.href)} target="_blank" rel="noreferrer" className="text-sm text-hud underline underline-offset-4">{entry.linkLabel} ↗</a>
    : entry.path && <Link to={entry.path} className="text-sm text-hud underline underline-offset-4">{entry.linkLabel} →</Link>
  return (
    <article id={entry.id} className="glass-panel grid min-w-0 scroll-mt-28 grid-cols-1 gap-5 p-5 sm:grid-cols-[9rem_minmax(0,1fr)] sm:gap-6 sm:p-6">
      {entry.image
        ? <span className="glass-panel block aspect-[4/3] overflow-hidden rounded-2xl p-1"><span className="relative block h-full overflow-hidden rounded-xl"><img src={asset(thumbnail(entry.image))} alt={entry.alt} loading="lazy" style={entry.position ? { objectPosition: entry.position } : undefined} className={`${entry.rotate ? 'absolute left-1/2 top-1/2 h-[133.333%] w-3/4 max-w-none -translate-x-1/2 -translate-y-1/2 rotate-90' : 'h-full w-full'} ${entry.light ? 'bg-[#F4F6F8] object-contain' : 'object-cover'}`} /></span></span>
        : <span aria-hidden="true" className="hidden sm:block" />}
      <div className="min-w-0">
        <h2 className="text-lg text-white">{entry.title} <span className="ml-2 font-mono text-[11px] uppercase tracking-[0.08em] text-ti-400">{entry.scope}</span></h2>
        <p className="mt-2 max-w-[62ch] text-[15px] leading-relaxed text-ti-300">{entry.decision}</p>
        {link && <p className="mt-3">{link}</p>}
      </div>
    </article>
  )
}

export default function WorkshopIndex() {
  return (
    <ProjectLayout project={{ ...misc, title: 'Workshop', mobileTitle: 'Workshop' }} brief="Coursework and side builds in robotics, machining and printed hardware." status={caseStudies.misc.status} anchors={[["builds", "Builds"], ["lock", "Deadbolt inspection"]]}>
      <section id="builds" className="scroll-mt-32" aria-label="Workshop build index">
        <div className="space-y-5">
          {entries.map((entry) => <Entry key={entry.title} entry={entry} />)}
        </div>
      </section>
      <section id="lock" className="mt-14 scroll-mt-32 border-t border-white/10 pt-10" aria-labelledby="workshop-lock-title">
        <h2 id="workshop-lock-title" className="mb-6 text-2xl text-white">Deadbolt drawing inspection</h2>
        <DeadboltInspector />
      </section>
    </ProjectLayout>
  )
}
