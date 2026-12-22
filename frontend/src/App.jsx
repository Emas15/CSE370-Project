// App.jsx = page routes
// login chara feature page e dhukte dey na

import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { useAuth } from './auth'
import Shell from './components/Shell'
import Admin from './pages/Admin'
import Analytics from './pages/Analytics'
import Developers from './pages/Developers'
import Feed from './pages/Feed'
import BrandLogo from './components/BrandLogo'
import Landing from './pages/Landing'
import Leaderboard from './pages/Leaderboard'
import Login from './pages/Login'
import Matcher from './pages/Matcher'
import Profile from './pages/Profile'
import ProjectDetail from './pages/ProjectDetail'
import Projects from './pages/Projects'
import Signup from './pages/Signup'

// admin page. ADMIN na hole feed e ferot
function AdminGate({ children }) {
  const { user, ready } = useAuth()
  if (!ready) {
    return (
      <div className="grid min-h-screen place-items-center">
        <div className="text-center">
          <BrandLogo className="mx-auto h-14 w-auto" />
          <p className="mt-3 text-sm text-muted">Loading devBook…</p>
        </div>
      </div>
    )
  }
  if (!user) return <Navigate to="/login" replace />
  if (!user.is_admin) return <Navigate to="/feed" replace />
  return <Shell>{children}</Shell>
}

// login chara feature page e dhukte dey na
function Gate({ children }) {
  const { user, ready } = useAuth()
  // token check shesh na hole loading
  if (!ready) {
    return (
      <div className="grid min-h-screen place-items-center">
        <div className="text-center">
          <BrandLogo className="mx-auto h-14 w-auto" />
          <p className="mt-3 text-sm text-muted">Loading devBook…</p>
        </div>
      </div>
    )
  }
  // login na thakle login page
  if (!user) return <Navigate to="/login" replace />
  // login thakle niche navbar shoho page
  return <Shell>{children}</Shell>
}

// landing/login/signup: login thakle feed e pathay
function Guest({ children }) {
  const { user, ready } = useAuth()
  const { pathname } = useLocation()
  if (!ready) return null
  if (user) return <Navigate to="/feed" replace />
  return <div key={pathname} className="page-enter">{children}</div>
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Guest><Landing /></Guest>} />
      <Route path="/login" element={<Guest><Login /></Guest>} />
      <Route path="/signup" element={<Guest><Signup /></Guest>} />
      <Route path="/feed" element={<Gate><Feed /></Gate>} />
      <Route path="/developers" element={<Gate><Developers /></Gate>} />
      <Route path="/search" element={<Navigate to="/developers" replace />} />
      <Route path="/projects" element={<Gate><Projects /></Gate>} />
      <Route path="/projects/:projectId" element={<Gate><ProjectDetail /></Gate>} />
      <Route path="/matcher" element={<Gate><Matcher /></Gate>} />
      <Route path="/leaderboard" element={<Gate><Leaderboard /></Gate>} />
      <Route path="/analytics" element={<Gate><Analytics /></Gate>} />
      <Route path="/admin" element={<AdminGate><Admin /></AdminGate>} />
      <Route path="/u/:userId" element={<Gate><Profile /></Gate>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
