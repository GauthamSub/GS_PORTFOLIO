import { Link } from 'react-router'

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-svh max-w-3xl flex-col justify-center px-6 text-readout md:px-10">
      <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-ti-400">404</p>
      <h1 className="mt-4 text-5xl font-medium tracking-[-0.02em] text-white">No page at this address.</h1>
      <Link
        to="/#gear-hub"
        className="glass-control glass-focus mt-10 inline-flex min-h-11 w-fit items-center gap-3 px-4 py-2.5 font-mono text-xs"
      >
        ← Return to Gear Hub
      </Link>
    </main>
  )
}
