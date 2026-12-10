import { useLayoutEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import { asset, experiences, links, misc } from '../data/experiences.js'
import { quickLinks } from './GlassDock.jsx'

const projects = [...experiences, { ...misc, label: 'Workshop' }]
const action = 'glass-focus glass-drawer-link inline-flex min-h-11 items-center gap-1 rounded-lg px-3 text-sm font-medium'
const projectRow = `${action} glass-project-row w-full justify-between gap-2`

export default function NavMenu({ activeQuickLink }) {
  const [phase, setPhase] = useState('closed')
  const panel = useRef(null)
  const { key, pathname } = useLocation()
  const closing = phase === 'closing'

  useLayoutEffect(() => {
    if (panel.current.open) panel.current.close()
  }, [key])

  const show = () => {
    panel.current.showModal()
    setPhase('open')
  }
  const close = () => setPhase('closing')

  return (
    <div className="glass-navigation">
      <button
        type="button"
        aria-label="Open navigation"
        aria-haspopup="dialog"
        aria-expanded={phase !== 'closed'}
        aria-controls="site-drawer"
        onClick={show}
        className="glass-surface glass-focus glass-trigger fixed left-4 top-4 z-50 grid size-12 cursor-pointer place-items-center rounded-full"
      >
        <MenuGlyph />
      </button>

      <dialog
        id="site-drawer"
        ref={panel}
        aria-label="Site navigation"
        className="glass-drawer"
        data-navigation-tone="dark"
        data-phase={phase}
        onClose={(event) => {
          if (!event.currentTarget.open) setPhase('closed')
        }}
        onCancel={(event) => {
          event.preventDefault()
          close()
        }}
        onClick={(event) => {
          if (event.target.closest('a')) close()
          if (event.target !== event.currentTarget) return
          const box = event.currentTarget.getBoundingClientRect()
          if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) {
            close()
          }
        }}
      >
        <div
          aria-hidden="true"
          className="glass-surface glass-drawer-material"
          onAnimationEnd={(event) => {
            if (event.animationName === 'glass-drawer-retract') panel.current.close()
          }}
        />
        <div className="glass-drawer-header flex min-h-16 items-center gap-2 pb-2 pl-1 pr-4">
          <button
            type="button"
            aria-label="Close navigation"
            onClick={close}
            className="glass-focus glass-drawer-link glass-close grid size-12 shrink-0 cursor-pointer place-items-center rounded-full"
          >
            <MenuGlyph />
          </button>
          <h2 className="glass-drawer-content text-lg font-medium tracking-tight">Portfolio</h2>
        </div>

        <nav aria-label="Portfolio pages" inert={closing} className="glass-drawer-content min-h-0 overflow-y-auto overscroll-contain px-4 pb-4 pt-2 [scrollbar-color:rgb(125_229_247/0.35)_transparent] [scrollbar-width:thin]">
          <ul className="grid grid-cols-2 gap-2">
            {quickLinks.map(([label, to]) => {
              const currentPage = to === pathname
              const currentSection = pathname === '/' && activeQuickLink === to
              return (
                <li key={to}>
                  <Link
                    to={to}
                    aria-current={currentPage ? 'page' : currentSection ? 'location' : undefined}
                    className={`${action} glass-quick w-full`}
                  >
                    {label}
                  </Link>
                </li>
              )
            })}
          </ul>

          <h3 className="mt-5 px-3 font-mono text-[11px] uppercase tracking-[0.15em] text-[var(--glass-muted)]">Projects</h3>
          <ul className="mt-1.5">
            {projects.map((item) => {
              const currentPage = pathname === item.path
              const currentSection = item.slug === misc.slug && pathname.startsWith('/workshop/')
              return (
                <li key={item.slug}>
                  <Link to={item.path} aria-current={currentPage ? 'page' : currentSection ? 'true' : undefined} className={projectRow}>
                    {item.label}
                    {item.slug === 'honda' && <span className="text-xs font-normal text-[var(--glass-muted)]">Incoming 2027</span>}
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>

        <div inert={closing} className="glass-drawer-content glass-drawer-footer grid grid-cols-2 px-4 py-3">
          <a href={asset(links.resume)} target="_blank" rel="noreferrer" className={action}>
            Résumé (PDF) <span aria-hidden="true">↗</span>
          </a>
          <NavLink to="/print" className={action}>Print summary</NavLink>
          <a href={links.email} className={action}>Contact</a>
          <a href={links.linkedin} target="_blank" rel="noreferrer" className={action}>
            LinkedIn <span aria-hidden="true">↗</span>
          </a>
        </div>
      </dialog>
    </div>
  )
}

function MenuGlyph() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" className="glass-menu-glyph size-6">
      <path d="M4 6h16" />
      <path d="M4 12h16" />
      <path d="M4 18h16" />
    </svg>
  )
}
