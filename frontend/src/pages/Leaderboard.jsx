// Leaderboard.jsx = Member 3 — Feature 8 — Gamification & Leaderboard
// total = SUM(POINT_HISTORY.points)

import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getBadges, getLeaderboard, getMyPoints } from '../api'
import { BadgeIcon, BadgeRow } from '../components/Badge'
import { when } from '../components/ui.jsx'

export default function Leaderboard() {
  const [rows, setRows] = useState([])
  const [mine, setMine] = useState(null)
  const [badges, setBadges] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    // rank list, amar point history, ar badge ladder ekshathe
    Promise.all([getLeaderboard(), getMyPoints(), getBadges()])
      .then(([board, points, ladder]) => {
        setRows(board)
        setMine(points)
        setBadges(ladder)
      })
      .catch((err) => setError(err.message))
  }, [])

  return (
    <div className="grid gap-6 lg:grid-cols-[1.3fr_0.7fr]">
      <section>
        <h1 className="font-display text-4xl font-bold text-ink">Leaderboard</h1>
        <p className="mt-4 mb-8 text-base text-muted">
          Points are added when you create a skill, project, story, post, comment, follow, or reaction. Edits do not add more.
        </p>
        {error && <p className="mb-4 text-sm text-rose-700">{error}</p>}
        <ol className="space-y-2">
          {rows.map((row) => (
            <li
              key={row.user_id}
              className={`flex items-center justify-between rounded-2xl border px-4 py-3 ${
                row.is_me ? 'border-accent bg-accent-soft' : 'border-line bg-card'
              }`}
            >
              <div className="min-w-0">
                <p className="text-xs font-semibold text-muted">#{row.rank}</p>
                <Link to={`/u/${row.user_id}`} className="font-semibold text-ink">{row.full_name}</Link>
                <p className="truncate text-sm text-muted">{row.bio}</p>
                <BadgeRow badges={row.badges} />
              </div>
              <p className="shrink-0 font-display text-3xl font-bold text-ink">{row.total_points}</p>
            </li>
          ))}
        </ol>
      </section>
      <aside className="rounded-2xl border border-line bg-card p-5">
        <h2 className="font-display text-2xl font-semibold">My points</h2>
        <p className="mt-1 font-display text-4xl font-bold text-accent">{mine?.total_points ?? 0}</p>
        <ul className="mt-4 space-y-3">
          {(mine?.history || []).map((row) => (
            <li key={row.history_no} className="text-sm">
              <p className="font-semibold">+{row.points} · {row.reason}</p>
              <p className="text-xs text-muted">{when(row.earned_at)}</p>
            </li>
          ))}
          {!mine?.history?.length && <li className="text-sm text-muted">No points yet.</li>}
        </ul>
      </aside>
      <section className="rounded-2xl border border-line bg-card p-6 lg:col-span-2">
        <h2 className="font-display text-2xl font-semibold">Badges</h2>
        <p className="mt-2 mb-6 max-w-2xl text-base text-muted">
          Badges unlock from your point total. A skill is 2, a project 10, a story 8, a post 5,
          a comment 2, a follow 1, and a reaction 1. Edits do not add points, and deletes do not take them away.
          Lower badges stay once a higher one unlocks.
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          {badges.map((badge) => (
            <article key={badge.id} className="rounded-2xl border border-line bg-mist p-4">
              <BadgeIcon id={badge.id} name={badge.name} />
              <p className="mt-3 font-display text-2xl font-semibold text-ink">{badge.points} points</p>
              <p className="mt-1 text-sm leading-6 text-muted">{badge.how}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  )
}
