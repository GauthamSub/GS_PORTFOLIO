import ProjectLayout, { anchorOffset } from '../components/ProjectLayout.jsx'
import MachineShopInspector from '../components/MachineShopInspector.jsx'
import MediaGallery from '../components/MediaGallery.jsx'
import Explorer from '../components/Explorer.jsx'
import { airMotor, gallery, parts, traveler } from '../data/machineShop.js'
import { experiences } from '../data/experiences.js'

// Another ME 2900 project.
const parksense = experiences.find((item) => item.slug === 'parksense')

const STATE = { done: ['Done', 'text-white'], pending: ['Pending', 'text-amber-200'], none: ['No record', 'text-ti-400'] }

// Process flow for the set, then each part's visible geometry and what the
// geometry does and does not tell us about how it was made.
function Traveler() {
  return (
    <div className="space-y-8" data-traveler>
      <ol className="grid gap-x-6 gap-y-4 sm:grid-cols-5">
        {traveler.map((item, i) => {
          const [text, tone] = STATE[item.state]
          return (
            <li key={item.stage} className="min-w-0 border-t border-white/15 pt-3" data-stage={item.state}>
              <p className="font-mono text-[11px] text-ti-400">{String(i + 1).padStart(2, '0')}</p>
              <p className="mt-1 text-[15px] text-white">{item.stage}</p>
              <p className={`mt-1 font-mono text-[11px] uppercase tracking-[0.08em] ${tone}`}>{text}</p>
              <p className="mt-2 text-[13px] leading-relaxed text-ti-300">{item.note}</p>
            </li>
          )
        })}
      </ol>
      <div
        role="region"
        aria-label="Manufacturing process table"
        tabIndex={0}
        className="overflow-x-auto focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-hud"
      >
        <table className="w-full min-w-[34rem] border-collapse text-left text-[14px]">
          <caption className="sr-only">Each component: visible geometry and process notes</caption>
          <thead className="font-mono text-[11px] uppercase tracking-[0.08em] text-ti-400">
            <tr className="border-b border-white/10">
              <th scope="col" className="py-2 pr-4 font-normal">Part</th>
              <th scope="col" className="py-2 pr-4 font-normal">Visible geometry</th>
              <th scope="col" className="py-2 font-normal">Process notes</th>
            </tr>
          </thead>
          <tbody>
            {parts.map((part) => (
              <tr key={part.id} className="border-b border-white/[0.06] align-top">
                <th scope="row" className="py-3 pr-4 font-normal text-white"><span className="mr-2 font-mono text-xs text-ti-400">{part.number}</span>{part.label}</th>
                <td className="py-3 pr-4 text-ti-100">{part.features.map((f) => f.name).join(' · ')}</td>
                <td className="py-3 text-ti-300">{part.process}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

// Workshop subpage, outside the gear-hub sequence. airMotor.video stays null
// until a real assembly / run recording exists; no player renders before then.
export default function AirMotorPage() {
  return (
    <ProjectLayout
      project={airMotor}
      contribution={airMotor.contribution}
      status={airMotor.status}
      back={{ to: '/misc#air-motor', label: 'Workshop' }}
      next={parksense}
      primaryArtifact={
        <section id="inspector" aria-label="Component inspector" className={anchorOffset}>
          <MachineShopInspector />
        </section>
      }
    >
      <Explorer id="traveler" title="Manufacturing traveler" kind="Recorded scope only" className="mb-12 mt-0">
        <Traveler />
      </Explorer>

      <section id="photos" aria-labelledby="air-motor-photos" className={anchorOffset}>
        <h2 id="air-motor-photos" className="text-2xl text-white">More photos</h2>
        <p className="mt-2 max-w-[62ch] text-[15px] leading-relaxed text-ti-300">
          Other faces and layouts of the same four parts.
        </p>
        <div className="mt-6">
          <MediaGallery images={gallery} />
        </div>
      </section>

    </ProjectLayout>
  )
}
