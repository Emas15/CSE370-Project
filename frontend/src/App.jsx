import { NavLink, BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import Matcher from './pages/Matcher'
import Posts from './pages/Posts'
import SkillPortfolio from './pages/SkillPortfolio'

const linkClass = ({ isActive }) =>
  `rounded-full px-3 py-1.5 text-sm font-medium ${
    isActive
      ? 'bg-accent text-white'
      : 'bg-mist text-slate-700 hover:bg-slate-200'
  }`

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen">
        <nav className="border-b border-line bg-white/70 backdrop-blur">
          <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-3 px-4 py-4">
            <div>
              <p className="font-display text-xl font-bold text-ink">devBook</p>
              <p className="text-xs text-slate-500">CSE370 project</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <NavLink to="/skills" className={linkClass}>
                Skills
              </NavLink>
              <NavLink to="/posts" className={linkClass}>
                Posts
              </NavLink>
              <NavLink to="/matcher" className={linkClass}>
                Matcher
              </NavLink>
            </div>
          </div>
        </nav>

        <Routes>
          <Route path="/" element={<Navigate to="/matcher" replace />} />
          <Route path="/skills" element={<SkillPortfolio />} />
          <Route path="/posts" element={<Posts />} />
          <Route path="/matcher" element={<Matcher />} />
        </Routes>
      </div>
    </BrowserRouter>
  )
}
