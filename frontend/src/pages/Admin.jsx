// Admin.jsx = site manage korar dashboard
// ADMIN table e thaka user ei page dekhte pare.
// Password ekhane ashe na. Delete er age confirm.

import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  appointAdmin,
  deleteAdminComment,
  deleteAdminPost,
  deleteAdminProject,
  deleteAdminRequest,
  deleteAdminUser,
  getAdminComments,
  getAdminOverview,
  getAdminPosts,
  getAdminProjects,
  getAdminRequests,
  getAdminUsers,
  removeAdmin,
  setAdminUserStatus,
} from '../api'
import { useAuth } from '../auth'
import { Notice, btnClass, fieldClass, ghostClass, when } from '../components/ui.jsx'

const TABS = [
  ['overview', 'Overview'],
  ['users', 'Users'],
  ['posts', 'Posts'],
  ['projects', 'Projects'],
  ['comments', 'Comments'],
  ['requests', 'Requests'],
]

const COUNT_LABELS = [
  ['user_count', 'Users'],
  ['admin_count', 'Admins'],
  ['disabled_count', 'Disabled'],
  ['post_count', 'Posts'],
  ['project_count', 'Projects'],
  ['comment_count', 'Post comments'],
  ['project_comment_count', 'Project comments'],
  ['request_count', 'Requests'],
]

export default function Admin() {
  const { user } = useAuth()
  const [tab, setTab] = useState('overview')
  const [q, setQ] = useState('')
  const [overview, setOverview] = useState(null)
  const [rows, setRows] = useState([])
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const loadId = useRef(0)

  async function load(nextTab = tab, text = q) {
    const id = loadId.current + 1
    loadId.current = id
    setError('')
    try {
      if (nextTab === 'overview') {
        const data = await getAdminOverview()
        if (id !== loadId.current) return
        setOverview(data)
        return
      }
      const loaders = {
        users: getAdminUsers,
        posts: getAdminPosts,
        projects: getAdminProjects,
        comments: getAdminComments,
        requests: getAdminRequests,
      }
      const data = await loaders[nextTab](text)
      // purono tab er late response notun list ke overwrite korbe na
      if (id !== loadId.current) return
      setRows(data)
    } catch (err) {
      if (id !== loadId.current) return
      setError(err.message)
    }
  }

  useEffect(() => {
    setRows([])
    load(tab, q)
  }, [tab])

  async function run(action, okText) {
    setBusy(true)
    setError('')
    setMessage('')
    try {
      await action()
      setMessage(okText)
      await load()
      if (tab !== 'overview') setOverview(await getAdminOverview())
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  function ask(text) {
    return window.confirm(text)
  }

  return (
    <div>
      <h1 className="font-display text-4xl font-bold text-ink">Admin</h1>
      <p className="mt-4 mb-6 text-base text-muted">
        See users, posts, projects, comments, and requests. Remove bad content, disable an account, or change who is an admin.
      </p>

      <div className="mb-6 flex flex-wrap gap-2">
        {TABS.map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => {
              setRows([])
              setTab(id)
              setMessage('')
            }}
            className={tab === id ? btnClass : ghostClass}
          >
            {label}
          </button>
        ))}
      </div>

      <Notice message={message} error={error} />

      {tab !== 'overview' && (
        <form
          className="mb-4 flex gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            load(tab, q)
          }}
        >
          <input
            className={fieldClass}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search"
          />
          <button type="submit" className={btnClass}>Search</button>
        </form>
      )}

      {tab === 'overview' && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {COUNT_LABELS.map(([key, label]) => (
            <article key={key} className="rounded-2xl border border-line bg-card p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted">{label}</p>
              <p className="font-display text-4xl font-bold text-ink">{overview?.[key] ?? '—'}</p>
            </article>
          ))}
        </div>
      )}

      {tab === 'users' && (
        <div className="space-y-3">
          {rows.map((row) => (
            <article key={row.user_id} className="rounded-2xl border border-line bg-card p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <Link to={`/u/${row.user_id}`} className="font-semibold text-ink">{row.full_name}</Link>
                  <p className="text-sm text-muted">{row.email}</p>
                  <p className="mt-1 text-xs text-muted">
                    {row.account_status}
                    {row.admin_level ? ` · ${row.admin_level}` : ''}
                    {` · ${row.post_count} posts · ${row.project_count} projects`}
                    {` · ${when(row.created_at)}`}
                  </p>
                </div>
                {row.user_id !== user.user_id && (
                  <div className="flex flex-wrap gap-2">
                    {row.admin_level ? (
                      <button
                        type="button"
                        disabled={busy}
                        className={ghostClass}
                        onClick={() => ask(`Remove admin access from ${row.full_name}?`) && run(() => removeAdmin(row.user_id), 'Admin access removed')}
                      >
                        Remove admin
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={busy || row.account_status !== 'active'}
                        className={ghostClass}
                        onClick={() => run(() => appointAdmin(row.user_id), `${row.full_name} is now an admin`)}
                      >
                        Make admin
                      </button>
                    )}
                    {!row.admin_level && (
                      <button
                        type="button"
                        disabled={busy}
                        className={ghostClass}
                        onClick={() => run(
                          () => setAdminUserStatus(row.user_id, row.account_status === 'active' ? 'disabled' : 'active'),
                          row.account_status === 'active' ? 'Account disabled' : 'Account enabled',
                        )}
                      >
                        {row.account_status === 'active' ? 'Disable' : 'Enable'}
                      </button>
                    )}
                    {!row.admin_level && (
                      <button
                        type="button"
                        disabled={busy}
                        className={ghostClass}
                        onClick={() => ask(`Delete ${row.full_name} and their posts, projects, and comments?`) && run(() => deleteAdminUser(row.user_id), 'User deleted')}
                      >
                        Delete
                      </button>
                    )}
                  </div>
                )}
              </div>
            </article>
          ))}
          {!rows.length && <p className="text-sm text-muted">No users found.</p>}
        </div>
      )}

      {tab === 'posts' && (
        <AdminList
          rows={rows}
          empty="No posts found."
          render={(row) => (
            <>
              <p className="font-semibold text-ink">{row.title || 'Untitled post'}</p>
              <p className="text-sm text-muted">{row.content}</p>
              <p className="mt-1 text-xs text-muted">{row.full_name} · {when(row.created_at)}</p>
            </>
          )}
          onDelete={(row) => ask('Delete this post?') && run(() => deleteAdminPost(row.post_id), 'Post deleted')}
          busy={busy}
        />
      )}

      {tab === 'projects' && (
        <AdminList
          rows={rows}
          empty="No projects found."
          render={(row) => (
            <>
              <Link to={`/projects/${row.project_id}`} className="font-semibold text-ink">{row.title}</Link>
              <p className="text-sm text-muted">{row.full_name} · {row.status}</p>
              <p className="mt-1 text-xs text-muted">{when(row.created_at)}</p>
            </>
          )}
          onDelete={(row) => ask('Delete this project?') && run(() => deleteAdminProject(row.project_id), 'Project deleted')}
          busy={busy}
        />
      )}

      {tab === 'comments' && (
        <AdminList
          rows={rows}
          empty="No comments found."
          keyOf={(row) => `${row.kind}-${row.comment_id}`}
          render={(row) => (
            <>
              <p className="text-sm text-ink">{row.content}</p>
              <p className="mt-1 text-xs text-muted">
                {row.full_name} · {row.kind} · {row.parent_title || 'Untitled'} · {when(row.created_at)}
              </p>
            </>
          )}
          onDelete={(row) => ask('Delete this comment?') && run(() => deleteAdminComment(row.kind, row.comment_id), 'Comment deleted')}
          busy={busy}
        />
      )}

      {tab === 'requests' && (
        <AdminList
          rows={rows}
          empty="No requests found."
          render={(row) => (
            <>
              <p className="font-semibold text-ink">{row.title}</p>
              <p className="text-sm text-muted">{row.details}</p>
              <p className="mt-1 text-xs text-muted">{row.full_name} · {row.kind} · {when(row.created_at)}</p>
            </>
          )}
          onDelete={(row) => ask('Delete this request?') && run(() => deleteAdminRequest(row.request_id), 'Request deleted')}
          busy={busy}
        />
      )}
    </div>
  )
}

function AdminList({ rows, empty, render, onDelete, busy, keyOf }) {
  return (
    <div className="space-y-3">
      {rows.map((row, index) => (
        <article key={keyOf ? keyOf(row) : (row.post_id || row.project_id || row.request_id || row.user_id || index)} className="rounded-2xl border border-line bg-card p-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0 flex-1">{render(row)}</div>
            <button type="button" disabled={busy} className={ghostClass} onClick={() => onDelete(row)}>
              Delete
            </button>
          </div>
        </article>
      ))}
      {!rows.length && <p className="text-sm text-muted">{empty}</p>}
    </div>
  )
}
