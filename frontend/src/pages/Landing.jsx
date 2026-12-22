// Landing.jsx = logged-out home (feature na)

import { Link } from 'react-router-dom'
import ThemeToggle from '../components/ThemeToggle'

// 9 ta feature 3 ta group e. landing e sudhu list, DB call nai
const groups = [
  {
    title: 'Portfolio & discovery',
    items: ['Skill portfolio', 'Project showcase', 'Developer search'],
  },
  {
    title: 'Social feed',
    items: ['Posts', 'Reactions & comments', 'Follow system'],
  },
  {
    title: 'Match & track',
    items: ['Collaborator matcher', 'Leaderboard', 'Engagement analytics'],
  },
]

export default function Landing() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-16">
      <div className="mb-8 flex justify-end">
        <ThemeToggle />
      </div>
      <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-accent">
        CSE370 · devBook
      </p>
      <h1 className="max-w-2xl font-display text-5xl font-bold leading-tight text-ink md:text-6xl">
        Show your work. Find people who match it.
      </h1>
      <p className="mt-5 max-w-xl text-lg text-muted">
        A developer portfolio and collaboration site. Skills, projects, a feed,
        and a skill-overlap matcher — all stored in MySQL.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link to="/signup" className="lift rounded-full bg-accent px-5 py-3 text-sm font-semibold text-on-accent">
          Create account
        </Link>
        <Link to="/login" className="lift rounded-full border border-line bg-card px-5 py-3 text-sm font-semibold text-ink">
          Log in
        </Link>
      </div>

      <div className="mt-14 grid gap-4 md:grid-cols-3">
        {groups.map((group) => (
          <section key={group.title} className="rounded-2xl border border-line bg-card p-5 shadow-sm">
            <h2 className="font-display text-2xl font-semibold">{group.title}</h2>
            <ul className="mt-4 space-y-2 text-sm text-muted">
              {group.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  )
}
