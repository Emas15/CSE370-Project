// ReactionBar.jsx
// Member 2 Feature 5 — post ar project duitai ei picker
// same emoji abar = reaction tule jay

import { useState } from 'react'
import { Link } from 'react-router-dom'
import { mediaUrl } from '../api'

export const REACTIONS = [
  { id: 'like', emoji: '👍', label: 'Like' },
  { id: 'love', emoji: '❤️', label: 'Love' },
  { id: 'haha', emoji: '😂', label: 'Haha' },
  { id: 'wow', emoji: '😮', label: 'Wow' },
  { id: 'sad', emoji: '😢', label: 'Sad' },
  { id: 'angry', emoji: '😡', label: 'Angry' },
]

export function emojiFor(id) {
  return REACTIONS.find((item) => item.id === id)?.emoji || '🎉'
}

// emoji picker. click korle parent onReact call kore
export function ReactionBar({ myReaction, reactions, onReact }) {
  const [open, setOpen] = useState(false)
  const mine = REACTIONS.find((item) => item.id === myReaction)

  return (
    <div className="relative flex flex-wrap items-center gap-3">
      <div className="relative">
        {open && (
          <div className="absolute bottom-full left-0 z-10 mb-2 flex gap-1 rounded-full border border-line bg-card px-2 py-1 shadow-lg">
            {REACTIONS.map((item) => (
              <button
                key={item.id}
                type="button"
                title={item.label}
                onClick={() => {
                  setOpen(false)
                  onReact(item.id)
                }}
                className="rounded-full px-1.5 text-2xl hover:scale-125"
              >
                {item.emoji}
              </button>
            ))}
          </div>
        )}
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          className={`rounded-full px-3 py-1.5 text-sm font-semibold ${
            mine ? 'bg-accent-soft text-ink' : 'bg-mist text-muted'
          }`}
        >
          {mine ? `${mine.emoji} ${mine.label}` : '👍 Like'}
        </button>
      </div>
      {(reactions || []).map((row) => (
        <span key={row.reaction_type} className="text-sm text-muted">
          {emojiFor(row.reaction_type)} {row.cnt}
        </span>
      ))}
    </div>
  )
}

export function CommentThread({ comments, me, onSubmit, onEdit, onDelete }) {
  const [text, setText] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [draft, setDraft] = useState('')
  const [error, setError] = useState('')
  const meId = Number(me?.user_id)

  async function send(e) {
    e.preventDefault()
    setError('')
    try {
      await onSubmit(text)
      setText('')
    } catch (err) {
      setError(err.message)
    }
  }

  async function saveEdit(e) {
    e.preventDefault()
    setError('')
    try {
      await onEdit(editingId, draft)
      setEditingId(null)
      setDraft('')
    } catch (err) {
      setError(err.message)
    }
  }

  async function remove(commentId) {
    setError('')
    try {
      await onDelete(commentId)
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="space-y-3">
      {(comments || []).map((comment) => {
        const mine = Number(comment.user_id) === meId
        const editing = editingId === comment.comment_id
        return (
          <div key={comment.comment_id}>
            {editing ? (
              <form onSubmit={saveEdit} className="flex gap-2">
                <input
                  className="flex-1 rounded-xl border border-line bg-card px-3 py-2 text-base text-ink outline-none focus:border-accent"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                />
                <button type="submit" className="text-sm font-semibold text-accent">Save</button>
                <button type="button" className="text-sm text-muted" onClick={() => setEditingId(null)}>Cancel</button>
              </form>
            ) : (
              <div className="flex w-full items-start gap-2.5">
                <Link to={`/u/${comment.user_id}`} className="mt-1 shrink-0" aria-label={comment.full_name}>
                  <CommentAvatar name={comment.full_name} url={comment.avatar_url} />
                </Link>
                <p className="min-w-0 flex-1 text-base leading-7 text-ink">
                  <Link to={`/u/${comment.user_id}`} className="font-semibold text-ink">{comment.full_name}</Link>{' '}
                  {comment.content}
                </p>
                {mine && onEdit && onDelete && (
                  <div className="flex shrink-0 gap-2 text-xs font-semibold">
                    <button
                      type="button"
                      className="text-accent"
                      onClick={() => {
                        setEditingId(comment.comment_id)
                        setDraft(comment.content)
                      }}
                    >
                      Edit
                    </button>
                    <button type="button" className="text-rose-700" onClick={() => remove(comment.comment_id)}>
                      Delete
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )
      })}
      <form onSubmit={send} className="flex gap-2">
        <input
          className="flex-1 rounded-xl border border-line bg-card px-3 py-3 text-base text-ink outline-none focus:border-accent"
          placeholder="Write a comment"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <button type="submit" className="rounded-xl bg-ink px-3 py-2 text-sm font-semibold text-card">Send</button>
      </form>
      {error && <p className="text-sm text-rose-700">{error}</p>}
    </div>
  )
}

function CommentAvatar({ name, url }) {
  const letter = (name || '?').slice(0, 1).toUpperCase()
  if (url) {
    return <img src={mediaUrl(url)} alt="" className="h-8 w-8 rounded-full object-cover" />
  }
  return (
    <span className="grid h-8 w-8 place-items-center rounded-full bg-accent text-xs font-bold text-on-accent">
      {letter}
    </span>
  )
}
