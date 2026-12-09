import { BrowserRouter, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import ToastStack from './components/ToastStack.jsx'
import Layout from './components/Layout.jsx'
import AppStateProvider, { useApp } from './context/AppState.jsx'
import Login from './pages/Login.jsx'
import MySections from './pages/instructor/MySections.jsx'
import ManageCourses from './pages/registrar/ManageCourses.jsx'
import ManageHolds from './pages/registrar/ManageHolds.jsx'
import ManageSections from './pages/registrar/ManageSections.jsx'
import ManageTerms from './pages/registrar/ManageTerms.jsx'
import Dashboard from './pages/student/Dashboard.jsx'
import MySchedule from './pages/student/MySchedule.jsx'
import ScheduleSearch from './pages/student/ScheduleSearch.jsx'

const HOME = {
  student: '/dashboard',
  instructor: '/my-sections',
  registrar: '/sections',
}

const ALLOWED = {
  student: ['/dashboard', '/schedule', '/my-schedule'],
  instructor: ['/my-sections'],
  registrar: ['/sections', '/courses', '/terms', '/holds'],
}

function RequireAuth() {
  const { session } = useApp()
  const location = useLocation()
  if (!session) return <Navigate to="/login" replace />
  if (!ALLOWED[session.role].includes(location.pathname)) {
    return <Navigate to={HOME[session.role]} replace />
  }
  return (
    <Layout>
      <Outlet />
    </Layout>
  )
}

function AppRoutes() {
  const { session, toasts, dismissToast } = useApp()
  return (
    <>
      <Routes>
        <Route path="/login" element={session ? <Navigate to={HOME[session.role]} replace /> : <Login />} />
        <Route element={<RequireAuth />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/schedule" element={<ScheduleSearch />} />
          <Route path="/my-schedule" element={<MySchedule />} />
          <Route path="/my-sections" element={<MySections />} />
          <Route path="/sections" element={<ManageSections />} />
          <Route path="/courses" element={<ManageCourses />} />
          <Route path="/terms" element={<ManageTerms />} />
          <Route path="/holds" element={<ManageHolds />} />
        </Route>
        <Route path="*" element={<Navigate to={session ? HOME[session.role] : '/login'} replace />} />
      </Routes>
      <ToastStack toasts={toasts} onDismiss={dismissToast} />
    </>
  )
}

export default function App() {
  return (
    <AppStateProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AppStateProvider>
  )
}
