import { useEffect, useState } from 'react'
import {
  createPost,
  deletePost,
  getPostOptions,
  getPosts,
  updatePost,
} from '../api'

const DEMO_USERS = [
  { id: 1, label: 'Ayesha Rahman' },
  { id: 2, label: 'Rafiul Islam' },
  { id: 3, label: 'Nabila Chowdhury' },
]

const emptyForm = {
  content: '',
  projectId: '',
  storyId: '',
}

export default function Posts() {
  const [userId, setUserId] = useState(1)
  const [posts, setPosts] = useState([])
  const [projects, setProjects] = useState([])
  const [stories, setStories] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  async function loadData() {
    setLoading(true)
    setError('')
    try {
      const [feed, options] = await Promise.all([getPosts(), getPostOptions()])
      setPosts(feed)
      setProjects(options.projects || [])
      setStories(options.stories || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  function startEdit(post) {
    setEditingId(post.post_id)
    setForm({
      content: post.content,
      projectId: post.project_id ? String(post.project_id) : '',
      storyId: post.story_id ? String(post.story_id) : '',
    })
    setUserId(post.user_id)
    setMessage('')
    setError('')
  }

  function cancelEdit() {
    setEditingId(null)
    setForm(emptyForm)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setMessage('')
    setError('')

    try {
      if (editingId) {
        await updatePost(editingId, {
          content: form.content,
          projectId: form.projectId,
          storyId: form.storyId,
        })
        setMessage('Post updated')
      } else {
        await createPost({
          content: form.content,
          userId,
          projectId: form.projectId,
          storyId: form.storyId,
        })
        setMessage('Post created')
      }
      setEditingId(null)
      setForm(emptyForm)
      await loadData()
    } catch (err) {
      setError(err.message)
    }
  }

  async function handleDelete(postId) {
    setMessage('')
    setError('')
    try {
      await deletePost(postId)
      setMessage('Post deleted')
      if (editingId === postId) cancelEdit()
      await loadData()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <header className="mb-8">
        <p className="mb-2 text-sm font-semibold uppercase tracking-[0.18em] text-accent">
          Member 2 · Feature 4
        </p>
        <h1 className="font-display text-4xl font-bold text-ink md:text-5xl">
          Posts
        </h1>
        <p className="mt-3 max-w-2xl text-base text-slate-600">
          Create, edit, and delete feed posts. Optionally link a project or
          story.
        </p>
      </header>

      {message && (
        <p className="mb-4 rounded-xl border border-teal-200 bg-accent-soft px-4 py-3 text-sm text-teal-900">
          {message}
        </p>
      )}
      {error && (
        <p className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          {error}
        </p>
      )}

      <section className="mb-8 rounded-2xl border border-line bg-white p-5 shadow-sm">
        <h2 className="mb-1 font-display text-2xl font-semibold text-ink">
          {editingId ? 'Edit post' : 'Create post'}
        </h2>
        <p className="mb-4 text-sm text-slate-500">
          {editingId
            ? 'UPDATE POST set content / optional links'
            : 'INSERT INTO POST (content, user_id, project_id, story_id)'}
        </p>

        <form onSubmit={handleSubmit} className="space-y-3">
          {!editingId && (
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">
                Author
              </label>
              <select
                className="w-full rounded-xl border border-line bg-white px-3 py-2.5 outline-none focus:border-accent"
                value={userId}
                onChange={(e) => setUserId(Number(e.target.value))}
              >
                {DEMO_USERS.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.label}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">
              Content
            </label>
            <textarea
              className="min-h-28 w-full rounded-xl border border-line bg-white px-3 py-2.5 outline-none focus:border-accent"
              placeholder="Write a post..."
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
              required
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">
                Link project (optional)
              </label>
              <select
                className="w-full rounded-xl border border-line bg-white px-3 py-2.5 outline-none focus:border-accent"
                value={form.projectId}
                onChange={(e) => setForm({ ...form, projectId: e.target.value })}
              >
                <option value="">No project</option>
                {projects.map((p) => (
                  <option key={p.project_id} value={p.project_id}>
                    {p.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">
                Link story (optional)
              </label>
              <select
                className="w-full rounded-xl border border-line bg-white px-3 py-2.5 outline-none focus:border-accent"
                value={form.storyId}
                onChange={(e) => setForm({ ...form, storyId: e.target.value })}
              >
                <option value="">No story</option>
                {stories.map((s) => (
                  <option key={s.story_id} value={s.story_id}>
                    {s.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="submit"
              className="rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-800"
            >
              {editingId ? 'Save changes' : 'Create post'}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={cancelEdit}
                className="rounded-xl border border-line bg-white px-4 py-2.5 text-sm font-medium text-slate-700"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="rounded-2xl border border-line bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-semibold text-ink">
              Recent feed
            </h2>
            <p className="text-sm text-slate-500">
              SELECT from POST with USER / PROJECT / STORY joins
            </p>
          </div>
          <span className="rounded-full bg-mist px-3 py-1 text-xs font-semibold text-slate-600">
            {posts.length} posts
          </span>
        </div>

        {loading ? (
          <p className="text-sm text-slate-500">Loading...</p>
        ) : posts.length ? (
          <ul className="space-y-3">
            {posts.map((post) => (
              <li
                key={post.post_id}
                className="rounded-xl border border-line bg-mist/60 p-4"
              >
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <p className="font-semibold text-ink">{post.full_name}</p>
                  <p className="text-xs text-slate-500">
                    {new Date(post.created_at).toLocaleString()}
                  </p>
                </div>
                <p className="whitespace-pre-wrap text-slate-700">{post.content}</p>

                {(post.project_title || post.story_title) && (
                  <div className="mt-3 flex flex-wrap gap-2 text-xs">
                    {post.project_title && (
                      <span className="rounded-full bg-white px-2.5 py-1 text-slate-600">
                        Project: {post.project_title}
                      </span>
                    )}
                    {post.story_title && (
                      <span className="rounded-full bg-white px-2.5 py-1 text-slate-600">
                        Story: {post.story_title}
                      </span>
                    )}
                  </div>
                )}

                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => startEdit(post)}
                    className="rounded-lg border border-line bg-white px-3 py-1.5 text-sm font-medium text-slate-700"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(post.post_id)}
                    className="rounded-lg border border-rose-200 bg-white px-3 py-1.5 text-sm font-medium text-rose-700"
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-slate-500">No posts yet.</p>
        )}
      </section>
    </div>
  )
}
