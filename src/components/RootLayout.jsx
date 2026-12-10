import { useLayoutEffect, useRef, useState } from 'react'
import { Link, Outlet, ScrollRestoration, useLocation } from 'react-router'
import { MotionConfig, motion, useMotionValue, useMotionValueEvent, useTransform } from 'framer-motion'
import NavMenu from './NavMenu.jsx'
import BrandMark from './BrandMark.jsx'
import HudBackdrop from './HudBackdrop.jsx'
import RouteMetadata from './RouteMetadata.jsx'
import GlassDock, { useActiveQuickLink } from './GlassDock.jsx'
import { GlassFilter, useGlassPointer } from './LiquidGlass.jsx'

// Every full page load gets the history key "default", so by default all
// loads in a tab share one saved scroll position, and a saved position beats
// the URL hash. Key those entries by path instead, and give a load with a hash
// a key that is never saved before it, so /#gear-hub always lands on the hub.
const LOAD = Date.now().toString(36)
const scrollKey = ({ key, pathname, hash }) =>
  key !== 'default' ? key : hash ? `load-${LOAD}${pathname}${hash}` : `default${pathname}`

// `hud` is the single theme value for the whole site:
// 0 = vellum Regular HUD, 1 = obsidian Stark HUD.
// Home drives it from scroll; every other route sits at 1.
export default function RootLayout() {
  const { pathname } = useLocation()
  const rootRef = useRef(null)
  useGlassPointer(rootRef)
  const activeQuickLink = useActiveQuickLink()
  const hud = useMotionValue(pathname === '/' ? 0 : 1)
  const [darkNavigation, setDarkNavigation] = useState(() => hud.get() >= 0.5)
  // Switch the surface and its ink together to keep contrast during the wipe.
  useMotionValueEvent(hud, 'change', (value) => setDarkNavigation(value >= 0.5))
  // Cool-tinted curve: stays light while hero text is visible, drops through
  // the mid-tones fast, and is already near-obsidian when hub text fades in.
  const backgroundColor = useTransform(
    hud,
    [0, 0.3, 0.55, 0.75, 1],
    ['#FAFBFD', '#E9EFF3', '#2A3646', '#0B111C', '#05080F'],
  )

  useLayoutEffect(() => {
    if (pathname !== '/') hud.set(1)
  }, [pathname, hud])

  return (
    <MotionConfig reducedMotion="user">
      <RouteMetadata />
      <motion.div
        ref={rootRef}
        style={{ backgroundColor }}
        data-navigation-tone={pathname !== '/' || darkNavigation ? 'dark' : 'light'}
        className="relative isolate min-h-svh"
      >
        <GlassFilter />
        <HudBackdrop hud={hud} />
        <Link
          to="/"
          aria-label="Gautham Subramanian, home"
          className="glass-focus logo-interaction fixed left-[76px] top-4 z-40 block size-12 rounded-full"
        >
          <BrandMark alt="" className="logo-motion h-full w-full drop-shadow-[0_1px_3px_rgba(5,8,15,0.25)]" />
        </Link>
        <GlassDock active={activeQuickLink} />
        <NavMenu activeQuickLink={activeQuickLink} />
        <Outlet context={{ hud }} />
      </motion.div>
      <ScrollRestoration getKey={scrollKey} />
    </MotionConfig>
  )
}
