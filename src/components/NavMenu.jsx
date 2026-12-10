import { useLayoutEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import { asset, experiences, links, misc } from '../data/experiences.js'
import { quickLinks } from './GlassDock.jsx'

const projects = [...experiences, { ...misc, label: 'Workshop' }]
const action = 'glass-focus glass-drawer-link inline-flex min-h-11 items-center gap-1 rounded-lg px-3 text-sm font-medium'
const projectRow = `${action} w-full justify-between gap-2`

export default function NavMenu({ activeQuickLink }) {
  const [open, setOpen] = useState(false)
  const panel = useRef(null)
  const { key, pathname } = useLocation()

  useLayoutEffect(() => {
    if (panel.current.open) panel.current.close()
  }, [key])

  const show = () => {
    panel.current.showModal()
    setOpen(true)
  }
  const close = () => panel.current.close()

  return (
    <>
      <button
        type="button"
        aria-label="Open navigation"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls="site-drawer"
        onClick={show}
        className="glass-surface glass-focus glass-trigger fixed left-4 top-4 z-50 grid size-12 cursor-pointer place-items-center rounded-full"
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-6">
          <path d="M3 6h18M3 12h18M3 18h18" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      </button>

      <dialog
        id="site-drawer"
        ref={panel}
        aria-label="Site navigation"
        className="glass-surface glass-drawer"
        data-navigation-tone="dark"
        onClose={(event) => setOpen(event.currentTarget.open)}
        onClick={(event) => {
          if (event.target.closest('a')) close()
          if (event.target !== event.currentTarget) return
          const box = event.currentTarget.getBoundingClientRect()
          if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) {
            close()
          }
        }}
      >
        <div className="glass-drawer-rule flex items-center justify-between px-5 py-3">
          <h2 className="text-lg font-medium tracking-tight">Portfolio</h2>
          <button
            type="button"
            aria-label="Close navigation"
            onClick={close}
            className="glass-focus glass-drawer-link glass-close grid size-11 cursor-pointer place-items-center rounded-full"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-5">
              <path d="m6 6 12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        <nav aria-label="Portfolio pages" className="min-h-0 overflow-y-auto overscroll-contain px-3 pb-3 pt-4 [scrollbar-color:rgb(125_229_247/0.35)_transparent] [scrollbar-width:thin]">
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

        <div className="glass-drawer-footer grid grid-cols-2 px-3 py-2">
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
    </>
  )
}
