import { lazy, Suspense, useEffect, useRef } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import OfflineBanner from './components/OfflineBanner.jsx'
import Spinner from './components/Spinner.jsx'
import { AuthProvider } from './context/AuthContext.jsx'
import { ConfirmProvider } from './context/ConfirmContext.jsx'
import { SyncProvider } from './context/SyncContext.jsx'
import { ToastProvider } from './context/ToastContext.jsx'
import Home from './pages/public/Home.jsx'
import ProfileContact from './pages/public/ProfileContact.jsx'
import ProfileHome from './pages/public/ProfileHome.jsx'
import ProfileLayout from './pages/public/ProfileLayout.jsx'
import ProfileProjects from './pages/public/ProfileProjects.jsx'
import NotFound from './pages/NotFound.jsx'

const Login = lazy(() => import('./pages/admin/Login.jsx'))
const AdminLayout = lazy(() => import('./pages/admin/AdminLayout.jsx'))
const Dashboard = lazy(() => import('./pages/admin/Dashboard.jsx'))
const SectionsList = lazy(() => import('./pages/admin/SectionsList.jsx'))
const SectionForm = lazy(() => import('./pages/admin/SectionForm.jsx'))
const ProjectsList = lazy(() => import('./pages/admin/ProjectsList.jsx'))
const ProjectForm = lazy(() => import('./pages/admin/ProjectForm.jsx'))
const MediaLibrary = lazy(() => import('./pages/admin/MediaLibrary.jsx'))
const Messages = lazy(() => import('./pages/admin/Messages.jsx'))

function RouteFocus() {
  const { pathname } = useLocation()
  const first = useRef(true)
  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    window.scrollTo(0, 0)
    document.getElementById('main')?.focus({ preventScroll: true })
  }, [pathname])
  return null
}

export default function App() {
  return (
    <ToastProvider>
      <ConfirmProvider>
        <AuthProvider>
          <SyncProvider>
            <a
              href="#main"
              className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:font-semibold focus:text-ink"
              onClick={(e) => {
                e.preventDefault()
                document.getElementById('main')?.focus()
              }}
            >
              Lewati ke konten utama
            </a>
            <OfflineBanner />
            <RouteFocus />
            <Suspense fallback={<div className="flex min-h-dvh items-center justify-center"><Spinner /></div>}>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/u/:slug" element={<ProfileLayout />}>
                  <Route index element={<ProfileHome />} />
                  <Route path="projects" element={<ProfileProjects />} />
                  <Route path="contact" element={<ProfileContact />} />
                </Route>
                <Route path="/admin/login" element={<Login />} />
                <Route path="/admin" element={<AdminLayout />}>
                  <Route index element={<Dashboard />} />
                  <Route path="sections" element={<SectionsList />} />
                  <Route path="sections/new" element={<SectionForm />} />
                  <Route path="sections/:id" element={<SectionForm />} />
                  <Route path="projects" element={<ProjectsList />} />
                  <Route path="projects/new" element={<ProjectForm />} />
                  <Route path="projects/:id" element={<ProjectForm />} />
                  <Route path="media" element={<MediaLibrary />} />
                  <Route path="messages" element={<Messages />} />
                </Route>
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </SyncProvider>
        </AuthProvider>
      </ConfirmProvider>
    </ToastProvider>
  )
}
