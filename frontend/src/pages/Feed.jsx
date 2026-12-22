// Feed.jsx = Member 2 Feature 4
// LinkedIn-style build story. Alada story page nai.
// Following tab = Feature 6

import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { createPost, getPostOptions, getPosts } from '../api'
import { useAuth } from '../auth'
import ImagePick from '../components/ImagePick'
import PostCard from '../components/PostCard'
import { Notice, btnClass, fieldClass } from '../components/ui.jsx'

const empty = {
  title: '',
  content: '',
  inspiration: '',
  solution: '',
  projectId: '',
  imageUrl: '',
}

export default function Feed() {
  const { user } = useAuth()
  // all = sobar post, following = Feature 6 jaader follow kori tader post
  const [scope, setScope] = useState('all')
  const [posts, setPosts] = useState([])
  const [projects, setProjects] = useState([])
  const [form, setForm] = useState(empty)
  const [open, setOpen] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  function set(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  async function load() {
    setError('')
    try {
      // post list ar nijer project (link korar jonno) ekshathe
      const [feed, options] = await Promise.all([getPosts(scope), getPostOptions()])
      setPosts(feed)
      setProjects(options.projects || [])
    } catch (err) {
      setError(err.message)
    }
  }

  useEffect(() => {
    // tab bodlale abar load
    load()
  }, [scope])

  async function publish(e) {
    e.preventDefault()
    setMessage('')
    setError('')
    try {
      // notun post. create e 5 point (backend)
      await createPost(form)
      setForm(empty)
      setOpen(false)
      setMessage('Posted')
      await load()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div>
      <h1 className="font-display text-4xl font-bold text-ink">Feed</h1>
      <p className="mt-4 mb-8 max-w-xl text-base text-muted">
        Share what you built, what inspired it, and how you solved it. Link the project if you want.
        Planning a project, or want to help someone build one? That lives on the <Link className="font-semibold text-accent" to="/matcher">matcher</Link>.
      </p>
      <Notice message={message} error={error} />

      <section className="mb-8 rounded-2xl border border-line bg-card p-6 shadow-sm">
        {!open ? (
          <button type="button" onClick={() => setOpen(true)} className="w-full rounded-2xl bg-mist px-4 py-4 text-left text-base text-muted">
            What did you build, {user?.full_name?.split(' ')[0] || 'there'}?
          </button>
        ) : (
          <form onSubmit={publish} className="grid gap-3">
            <input className={fieldClass} placeholder="Title" value={form.title} onChange={(e) => set('title', e.target.value)} />
            <textarea className={fieldClass} rows={3} placeholder="What you built" value={form.content} onChange={(e) => set('content', e.target.value)} />
            <textarea className={fieldClass} rows={2} placeholder="What inspired it" value={form.inspiration} onChange={(e) => set('inspiration', e.target.value)} />
            <textarea className={fieldClass} rows={3} placeholder="How you solved it, start to finish" value={form.solution} onChange={(e) => set('solution', e.target.value)} />
            <select className={fieldClass} value={form.projectId} onChange={(e) => set('projectId', e.target.value)}>
              <option value="">Link a project (optional)</option>
              {projects.map((p) => (
                <option key={p.project_id} value={p.project_id}>{p.title}</option>
              ))}
            </select>
            <ImagePick label="Image" value={form.imageUrl} onChange={(url) => set('imageUrl', url)} />
            <div className="flex gap-2">
              <button className={btnClass} type="submit">Publish</button>
              <button className="text-sm text-muted" type="button" onClick={() => setOpen(false)}>Cancel</button>
            </div>
          </form>
        )}
      </section>

      <div className="mb-4 flex gap-2">
        {[
          ['all', 'Everyone'],
          ['following', 'Following'],
        ].map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setScope(id)}
            className={`lift rounded-full px-4 py-1.5 text-sm font-semibold ${
              scope === id ? 'bg-ink text-card' : 'bg-card text-muted'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="stagger space-y-8">
        {posts.map((post) => (
          <PostCard key={post.post_id} post={post} me={user} projects={projects} onChanged={load} />
        ))}
        {!posts.length && !error && (
          <p className="text-base text-muted">
            {scope === 'following' ? 'No posts from people you follow yet.' : 'No posts yet.'}
          </p>
        )}
      </div>
    </div>
  )
}
