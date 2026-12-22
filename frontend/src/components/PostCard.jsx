// PostCard.jsx
// Member 2 Feature 4 — build story card
// Member 2 Feature 5 — Facebook-style reaction + comments

import { useState } from 'react'
import { Link } from 'react-router-dom'
import { deletePost, mediaUrl, reactToPost, updatePost, addComment, updateComment, deleteComment } from '../api'
import ImagePick from './ImagePick'
import { CommentThread, ReactionBar } from './ReactionBar'
import TechChip from './TechChip'
import { when } from './ui.jsx'

export default function PostCard({ post, me, projects, onChanged }) {
  const [editing, setEditing] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({
    title: post.title || '',
    content: post.content || '',
    inspiration: post.inspiration || '',
    solution: post.solution || '',
    projectId: post.project_id ? String(post.project_id) : '',
    imageUrl: post.image_url || '',
  })
  // nijer post hole edit/delete dekhay
  const mine = me?.user_id === post.user_id

  function set(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  async function saveEdit(e) {
    e.preventDefault()
    setError('')
    try {
      await updatePost(post.post_id, form)
      setEditing(false)
      onChanged?.()
    } catch (err) {
      setError(err.message)
    }
  }

  async function remove() {
    setError('')
    try {
      await deletePost(post.post_id)
      onChanged?.()
    } catch (err) {
      setError(err.message)
    }
  }

  async function react(type) {
    setError('')
    try {
      // same emoji abar = reaction tule jay
      await reactToPost(post.post_id, type)
      onChanged?.()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <article className="overflow-hidden rounded-2xl border border-line bg-card shadow-sm">
      {post.image_url && !editing && (
        <img src={mediaUrl(post.image_url)} alt="" className="aspect-[16/9] w-full object-cover" />
      )}
      <div className="p-6 sm:p-8">
        <div className="mb-3 flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <Avatar name={post.full_name} url={post.avatar_url} />
            <div>
              <Link to={`/u/${post.user_id}`} className="font-semibold text-ink hover:text-accent">
                {post.full_name}
              </Link>
              <p className="text-xs text-muted">{when(post.created_at)}</p>
            </div>
          </div>
          {mine && !editing && (
            <div className="flex gap-2 text-xs font-semibold">
              <button type="button" onClick={() => setEditing(true)} className="text-accent">Edit</button>
              <button type="button" onClick={remove} className="text-rose-700">Delete</button>
            </div>
          )}
        </div>

        {editing ? (
          <form onSubmit={saveEdit} className="space-y-3">
            <input className="w-full rounded-xl border border-line px-3 py-2 text-sm" value={form.title} onChange={(e) => set('title', e.target.value)} placeholder="Title" />
            <textarea className="w-full rounded-xl border border-line px-3 py-2 text-sm" rows={3} value={form.content} onChange={(e) => set('content', e.target.value)} placeholder="What you built" />
            <textarea className="w-full rounded-xl border border-line px-3 py-2 text-sm" rows={2} value={form.inspiration} onChange={(e) => set('inspiration', e.target.value)} placeholder="Inspiration" />
            <textarea className="w-full rounded-xl border border-line px-3 py-2 text-sm" rows={2} value={form.solution} onChange={(e) => set('solution', e.target.value)} placeholder="How you solved it" />
            <select className="w-full rounded-xl border border-line px-3 py-2 text-sm" value={form.projectId} onChange={(e) => set('projectId', e.target.value)}>
              <option value="">No project</option>
              {(projects || []).map((p) => (
                <option key={p.project_id} value={p.project_id}>{p.title}</option>
              ))}
            </select>
            <ImagePick label="Image" value={form.imageUrl} onChange={(url) => set('imageUrl', url)} />
            <div className="flex gap-2">
              <button type="submit" className="lift rounded-xl bg-accent px-3 py-2 text-sm font-semibold text-on-accent">Save</button>
              <button type="button" onClick={() => setEditing(false)} className="text-sm text-muted">Cancel</button>
            </div>
          </form>
        ) : (
          <>
            <h2 className="font-display text-3xl font-medium leading-tight text-ink">{post.title || 'Update'}</h2>
            <p className="mt-4 whitespace-pre-wrap text-lg leading-8 text-ink">{post.content}</p>
            {post.inspiration && (
              <p className="mt-4 text-base leading-7 text-ink"><span className="font-semibold">Inspiration. </span>{post.inspiration}</p>
            )}
            {post.solution && (
              <p className="mt-3 text-base leading-7 text-ink"><span className="font-semibold">How it was solved. </span>{post.solution}</p>
            )}
            <div className="mt-3 flex flex-wrap gap-2">
              {post.project_title && (
                <Link to={`/projects/${post.project_id}`} className="rounded-full bg-mist px-3 py-1 text-xs font-semibold text-muted">
                  {post.project_title}
                </Link>
              )}
              {(post.tech_stack || []).map((tech) => (
                <TechChip key={tech} name={tech} />
              ))}
            </div>
          </>
        )}

        <div className="mt-4 border-t border-line pt-3">
          <ReactionBar myReaction={post.my_reaction} reactions={post.reactions} onReact={react} />
        </div>
        <div className="mt-3">
          <CommentThread
            comments={post.comments}
            me={me}
            onSubmit={async (text) => {
              await addComment(post.post_id, text)
              onChanged?.()
            }}
            onEdit={async (commentId, text) => {
              await updateComment(post.post_id, commentId, text)
              onChanged?.()
            }}
            onDelete={async (commentId) => {
              await deleteComment(post.post_id, commentId)
              onChanged?.()
            }}
          />
        </div>
        {error && <p className="mt-2 text-sm text-rose-700">{error}</p>}
      </div>
    </article>
  )
}

function Avatar({ name, url }) {
  if (url) {
    return <img src={mediaUrl(url)} alt="" className="h-10 w-10 rounded-full object-cover" />
  }
  return (
    <span className="grid h-10 w-10 place-items-center rounded-full bg-accent text-sm font-bold text-on-accent">
      {(name || '?').slice(0, 1)}
    </span>
  )
}
