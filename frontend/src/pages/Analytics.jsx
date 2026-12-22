// Analytics.jsx = Member 3 — Feature 9 — Engagement Analytics
// SQL COUNT diye post, reaction, comment, follow, story

import { useEffect, useState } from 'react'
import { getMyAnalytics } from '../api'
import { when } from '../components/ui.jsx'

const LABELS = [
  ['post_count', 'Posts'],
  ['reactions_received', 'Reactions received'],
  ['comments_received', 'Comments received'],
  ['followers', 'Followers'],
  ['following_count', 'Following'],
  ['story_count', 'Stories'],
]

export default function Analytics() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    // SQL COUNT theke nijer post, reaction, comment, follow, story
    getMyAnalytics().then(setData).catch((err) => setError(err.message))
  }, [])

  const counts = data?.counts || {}

  return (
    <div>
      <h1 className="font-display text-4xl font-bold text-ink">Analytics</h1>
      <p className="mt-4 mb-8 text-base text-muted">
        Your activity, counted with SQL. Reactions and comments are ones other people left on your posts.
      </p>
      {error && <p className="mb-4 text-sm text-rose-700">{error}</p>}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {LABELS.map(([key, label]) => (
          <article key={key} className="rounded-2xl border border-line bg-card p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">{label}</p>
            <p className="font-display text-4xl font-bold text-ink">{counts[key] ?? '—'}</p>
          </article>
        ))}
      </div>

      <section className="mt-8">
        <h2 className="font-display text-2xl font-semibold">Most reacted posts</h2>
        <div className="mt-3 space-y-2">
          {(data?.top_posts || []).map((post) => (
            <article key={post.post_id} className="rounded-2xl border border-line bg-card p-4">
              <p className="text-sm text-ink">{post.content}</p>
              <p className="mt-1 text-xs text-muted">
                {post.reaction_count} reactions · {when(post.created_at)}
              </p>
            </article>
          ))}
          {!data?.top_posts?.length && <p className="text-sm text-muted">No posts yet.</p>}
        </div>
      </section>

      <section className="mt-8">
        <h2 className="font-display text-2xl font-semibold">Story activity</h2>
        <ul className="mt-3 space-y-2">
          {(data?.stories || []).map((story) => (
            <li key={story.story_id} className="rounded-xl bg-card px-4 py-3 text-sm">
              {story.title}
              <span className="ml-2 text-xs text-muted">{when(story.created_at)}</span>
            </li>
          ))}
          {!data?.stories?.length && <p className="text-sm text-muted">No stories yet.</p>}
        </ul>
      </section>
    </div>
  )
}
