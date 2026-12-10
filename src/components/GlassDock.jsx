import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { asset, links } from '../data/experiences.js'
import { GlassLens } from './LiquidGlass.jsx'

export const quickLinks = [
  ['Work', '/#gear-hub'],
  ['Skills', '/#skills'],
  ['Drawings', '/drawings'],
  ['About', '/#about'],
]
// Home sections in page order; the last one whose top has passed 40% of the
// viewport, and which is still on screen, is the active one.
const SECTIONS = ['about', 'gear-hub', 'skills']

export function useActiveQuickLink() {
  const { pathname } = useLocation()
  const [section, setSection] = useState(null)

  useEffect(() => {
    if (pathname !== '/') return undefined
    let frame = 0
    const update = () => {
      frame = 0
      const line = window.innerHeight * 0.4
      let current = null
      for (const id of SECTIONS) {
        const box = document.getElementById(id)?.getBoundingClientRect()
        if (box && box.top <= line && box.bottom > line) current = id
      }
      setSection(current)
    }
    const scheduleUpdate = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', scheduleUpdate, { passive: true })
    window.addEventListener('resize', scheduleUpdate)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', scheduleUpdate)
      window.removeEventListener('resize', scheduleUpdate)
    }
  }, [pathname])

  if (pathname === '/') return section && `/#${section}`
  if (pathname.startsWith('/drawings')) return '/drawings'
  if (pathname.startsWith('/project/') || pathname === '/misc' || pathname.startsWith('/workshop/')) return '/#gear-hub'
  return null
}

const link = 'glass-focus glass-choice glass-link inline-flex min-h-11 items-center justify-center rounded-full px-4 text-sm font-medium'

// Desktop quick-jump bar. The 3-bar drawer stays the full menu at every width.
export default function GlassDock({ active }) {
  const { pathname } = useLocation()

  return (
    <nav
      aria-label="Quick links"
      className="glass-surface glass-dock fixed left-1/2 top-4 z-40 hidden -translate-x-1/2 items-center gap-0.5 rounded-full px-[3px] py-px md:flex"
    >
      {quickLinks.map(([label, to]) => {
        const current = active === to
        const currentValue = to === pathname ? 'page' : pathname === '/' ? 'location' : 'true'
        return (
          <Link key={to} to={to} aria-current={current ? currentValue : undefined} className={link}>
            {current && <GlassLens id="dock-lens" />}
            <span className="glass-choice-label">{label}</span>
          </Link>
        )
      })}
      <span aria-hidden="true" className="glass-divider mx-1 h-5 w-px" />
      <a
        href={asset(links.resume)}
        target="_blank"
        rel="noreferrer"
        className={`${link} glass-resume gap-1.5`}
      >
        Résumé <span aria-hidden="true" className="text-xs">↗</span>
      </a>
    </nav>
  )
}
