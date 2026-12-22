// HelpBoard.jsx = Member 3 Feature 7
// Project plan tab: sudhu nijer post, edit/delete, comment.
// Contribute tab: onno user der plan, comment diye interest.

import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  commentOnRequest,
  createRequest,
  deleteRequest,
  deleteRequestComment,
  getAllSkills,
  getProjects,
  getRequests,
  updateRequest,
  updateRequestComment,
} from '../api'
import { useAuth } from '../auth'
import { CommentThread } from './ReactionBar'
import TechChip from './TechChip'
import { btnClass, fieldClass } from './ui.jsx'

const empty = { title: '', details: '', projectId: '', skillId: '' }

export default function HelpBoard({ scope }) {
  const { user } = useAuth()
  const [requests, setRequests] = useState([])
  const [projects, setProjects] = useState([])
  const [catalog, setCatalog] = useState([])
  const [picked, setPicked] = useState([])
  const [form, setForm] = useState(empty)
  const [open, setOpen] = useState(false)
  const [error, setError] = useState('')
  const mine = scope === 'mine'

  function set(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  async function load() {
    setError('')
    const [rows, projectRows, skills] = await Promise.all([
      getRequests(),
      getProjects(),
      getAllSkills(),
    ])
    setRequests(rows)
    setProjects(projectRows)
    setCatalog(skills)
    if (!form.skillId && skills[0]) set('skillId', String(skills[0].skill_id))
  }

  useEffect(() => {
    load().catch((err) => setError(err.message))
  }, [])

  function addSkill() {
    const skill = catalog.find((item) => String(item.skill_id) === form.skillId)
    if (!skill || picked.some((item) => item.skill_id === skill.skill_id)) return
    setPicked((prev) => [...prev, skill])
  }

  async function publish(e) {
    e.preventDefault()
    setError('')
    try {
      await createRequest({
        title: form.title,
        details: form.details,
        kind: 'plan',
        project_id: form.projectId ? Number(form.projectId) : null,
        skill_ids: picked.map((skill) => skill.skill_id),
      })
      setForm(empty)
      setPicked([])
      setOpen(false)
      await load()
    } catch (err) {
      setError(err.message)
    }
  }

  const meId = Number(user?.user_id)
  const plans = requests.filter((request) => request.kind === 'plan' || request.kind === 'project')
  // mine tab = sudhu nijer plan. contribute tab = onner plan
  const visible = plans.filter((request) => (
    mine ? Number(request.user_id) === meId : Number(request.user_id) !== meId
  ))

  return (
    <div className="space-y-6">
      {error && <p className="text-sm text-rose-700">{error}</p>}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <p className="max-w-xl text-sm text-muted">
          {mine
            ? 'Your plans only. Post what you want to build, then edit, delete, or read comments here.'
            : 'Other people’s project plans. Comment if you want to help.'}
        </p>
        {mine && (
          <button className={btnClass} type="button" onClick={() => setOpen((value) => !value)}>
            {open ? 'Close' : 'New plan'}
          </button>
        )}
      </div>
      {mine && open && (
        <form onSubmit={publish} className="grid gap-3 rounded-2xl border border-line bg-card p-5 shadow-sm">
          <input className={fieldClass} placeholder="Title" value={form.title} onChange={(e) => set('title', e.target.value)} />
          <textarea className={fieldClass} rows={3} placeholder="What you plan to build, and what help you need" value={form.details} onChange={(e) => set('details', e.target.value)} />
          <select className={fieldClass} value={form.projectId} onChange={(e) => set('projectId', e.target.value)}>
            <option value="">No project yet</option>
            {projects.map((project) => (
              <option key={project.project_id} value={project.project_id}>{project.title}</option>
            ))}
          </select>
          <SkillPicker
            catalog={catalog}
            skillId={form.skillId}
            onSkill={(value) => set('skillId', value)}
            picked={picked}
            onAdd={addSkill}
            onRemove={(id) => setPicked((prev) => prev.filter((item) => item.skill_id !== id))}
          />
          <button className={btnClass} type="submit">Post plan</button>
        </form>
      )}
      {!visible.length && (
        <p className="text-sm text-muted">
          {mine ? 'You have not posted a plan yet.' : 'No one else has posted a plan yet.'}
        </p>
      )}
      <div className="space-y-6">
        {visible.map((request) => (
          <PlanCard
            key={request.request_id}
            request={request}
            projects={projects}
            catalog={catalog}
            canManage={mine}
            onChanged={load}
          />
        ))}
      </div>
    </div>
  )
}

function SkillPicker({ catalog, skillId, onSkill, picked, onAdd, onRemove }) {
  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <select className={`${fieldClass} max-w-xs`} value={skillId} onChange={(e) => onSkill(e.target.value)}>
          {catalog.map((skill) => (
            <option key={skill.skill_id} value={skill.skill_id}>{skill.skill_name}</option>
          ))}
        </select>
        <button className={btnClass} type="button" onClick={onAdd}>Add skill</button>
      </div>
      <div className="flex flex-wrap gap-3">
        {picked.map((skill) => (
          <button key={skill.skill_id} type="button" onClick={() => onRemove(skill.skill_id)}>
            <TechChip name={skill.skill_name} />
          </button>
        ))}
      </div>
    </>
  )
}

function PlanCard({ request, projects, catalog, canManage, onChanged }) {
  const { user } = useAuth()
  const [editing, setEditing] = useState(false)
  const [title, setTitle] = useState(request.title)
  const [details, setDetails] = useState(request.details)
  const [projectId, setProjectId] = useState(request.project_id ? String(request.project_id) : '')
  const [picked, setPicked] = useState(request.skills || [])
  const [skillId, setSkillId] = useState(catalog[0] ? String(catalog[0].skill_id) : '')
  const [error, setError] = useState('')

  function addSkill() {
    const skill = catalog.find((item) => String(item.skill_id) === skillId)
    if (!skill || picked.some((item) => item.skill_id === skill.skill_id)) return
    setPicked((prev) => [...prev, skill])
  }

  async function save(e) {
    e.preventDefault()
    setError('')
    try {
      await updateRequest(request.request_id, {
        title,
        details,
        kind: 'plan',
        project_id: projectId ? Number(projectId) : null,
        skill_ids: picked.map((skill) => skill.skill_id),
      })
      setEditing(false)
      await onChanged()
    } catch (err) {
      setError(err.message)
    }
  }

  async function remove() {
    setError('')
    try {
      await deleteRequest(request.request_id)
      await onChanged()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <article className="rounded-2xl border border-line bg-card p-6 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-accent">Project plan</p>
          {!editing && <h3 className="mt-1 font-display text-2xl font-semibold text-ink">{request.title}</h3>}
          <Link to={`/u/${request.user_id}`} className="text-sm text-muted">{request.full_name}</Link>
        </div>
        {canManage && !editing && (
          <div className="flex gap-2 text-xs font-semibold">
            <button type="button" className="text-accent" onClick={() => setEditing(true)}>Edit</button>
            <button type="button" className="text-rose-700" onClick={remove}>Delete</button>
          </div>
        )}
      </div>
      {editing ? (
        <form onSubmit={save} className="mt-3 grid gap-3">
          <input className={fieldClass} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Title" />
          <textarea className={fieldClass} rows={3} value={details} onChange={(e) => setDetails(e.target.value)} placeholder="Plan" />
          <select className={fieldClass} value={projectId} onChange={(e) => setProjectId(e.target.value)}>
            <option value="">No project yet</option>
            {projects.map((project) => (
              <option key={project.project_id} value={project.project_id}>{project.title}</option>
            ))}
          </select>
          <SkillPicker
            catalog={catalog}
            skillId={skillId}
            onSkill={setSkillId}
            picked={picked}
            onAdd={addSkill}
            onRemove={(id) => setPicked((prev) => prev.filter((item) => item.skill_id !== id))}
          />
          <div className="flex gap-2">
            <button className={btnClass} type="submit">Save</button>
            <button className="text-sm text-muted" type="button" onClick={() => setEditing(false)}>Cancel</button>
          </div>
        </form>
      ) : (
        <>
          <p className="mt-2 whitespace-pre-wrap text-sm text-muted">{request.details}</p>
          <div className="mt-3 flex flex-wrap gap-3">
            {request.project_title && (
              <Link to={`/projects/${request.project_id}`} className="rounded-full bg-mist px-3 py-1 text-xs font-semibold text-ink">
                {request.project_title}
              </Link>
            )}
            {(request.skills || []).map((skill) => (
              <TechChip key={skill.skill_id} name={skill.skill_name} />
            ))}
          </div>
          <div className="mt-4">
            <CommentThread
              comments={request.comments}
              me={user}
              onSubmit={async (text) => {
                await commentOnRequest(request.request_id, text)
                await onChanged()
              }}
              onEdit={async (commentId, text) => {
                await updateRequestComment(request.request_id, commentId, text)
                await onChanged()
              }}
              onDelete={async (commentId) => {
                await deleteRequestComment(request.request_id, commentId)
                await onChanged()
              }}
            />
          </div>
        </>
      )}
      {error && <p className="mt-2 text-sm text-rose-700">{error}</p>}
    </article>
  )
}
