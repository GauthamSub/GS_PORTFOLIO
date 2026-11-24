import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Navigate, createBrowserRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'

import '@fontsource-variable/geist'
import '@fontsource-variable/source-serif-4'
import '@fontsource-variable/jetbrains-mono'
import './index.css'

import RootLayout from './components/RootLayout.jsx'
import Home from './pages/Home.jsx'
import NotFound from './pages/NotFound.jsx'
import { experiences } from './data/experiences.js'

// Each project route shares the case study renderer and ProjectLayout shell.
const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,
    hydrateFallbackElement: (
      <main className="grid min-h-svh place-items-center bg-obsidian px-6 text-ti-100">
        <p role="status">Loading portfolio…</p>
      </main>
    ),
    children: [
      { index: true, element: <Home /> },
      ...experiences.map((project) => ({
        path: `project/${project.slug}`,
        lazy: async () => {
          const { default: ProjectPage } = await import('./pages/ProjectPage.jsx')
          return { element: <ProjectPage project={project} /> }
        },
      })),
      { path: 'misc', lazy: { Component: async () => (await import('./pages/WorkshopIndex.jsx')).default } },
      // Workshop subpage: explicit route, not an `experiences` entry (that array drives the gear teeth).
      { path: 'workshop/air-motor', lazy: { Component: async () => (await import('./pages/AirMotorPage.jsx')).default } },
      { path: 'drawings', lazy: { Component: async () => (await import('./pages/DrawingLibrary.jsx')).default } },
      { path: 'print', lazy: { Component: async () => (await import('./pages/PrintSummary.jsx')).default } },
      { path: 'summary', element: <Navigate to="/print" replace /> },
      { path: '*', element: <NotFound /> },
    ],
  },
])

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)
