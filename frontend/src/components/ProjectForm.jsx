// ProjectForm.jsx = Member 1 Feature 2 create / edit

import { useState } from 'react'
import { createProject, updateProject } from '../api'
import ImagePick from './ImagePick'
import { btnClass, fieldClass, ghostClass } from './ui.jsx'

const empty = {
  title: '',
  description: '',
  github_link: '',
  demo_link: '',
  image_url: '',
  status: 'In Progress',
  tech: '',
}

export default function ProjectForm({ initial, onSaved, onCancel }) {
  const [form, setForm] = useState(initial || empty)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  function set(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  async function save(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    const body = {
      title: form.title,
      description: form.description,
      github_link: form.github_link,
      demo_link: form.demo_link,
      image_url: form.image_url || null,
      status: form.status,
      tech_stack: form.tech.split(',').map((s) => s.trim()).filter(Boolean),
    }
    try {
      // project_id thakle edit. naile notun, create e 10 point
      const saved = form.project_id
        ? await updateProject(form.project_id, body)
        : await createProject(body)
      onSaved?.(saved)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={save} className="grid gap-3 rounded-2xl border border-line bg-card p-5 shadow-sm">
      <input className={fieldClass} placeholder="Project title" value={form.title} onChange={(e) => set('title', e.target.value)} />
      <textarea className={fieldClass} rows={4} placeholder="About the project" value={form.description} onChange={(e) => set('description', e.target.value)} />
      <div className="grid gap-3 sm:grid-cols-2">
        <input className={fieldClass} placeholder="Source code URL" value={form.github_link} onChange={(e) => set('github_link', e.target.value)} />
        <input className={fieldClass} placeholder="Live demo URL" value={form.demo_link} onChange={(e) => set('demo_link', e.target.value)} />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <select className={fieldClass} value={form.status} onChange={(e) => set('status', e.target.value)}>
          <option>Planned</option>
          <option>In Progress</option>
          <option>Completed</option>
        </select>
        <input className={fieldClass} placeholder="Tools, comma separated" value={form.tech} onChange={(e) => set('tech', e.target.value)} />
      </div>
      <ImagePick label="Cover image" value={form.image_url} onChange={(url) => set('image_url', url)} />
      {error && <p className="text-sm text-rose-700">{error}</p>}
      <div className="flex gap-2">
        <button className={btnClass} type="submit" disabled={busy}>{form.project_id ? 'Save project' : 'Add project'}</button>
        {onCancel && (
          <button className={ghostClass} type="button" onClick={onCancel}>Cancel</button>
        )}
      </div>
    </form>
  )
}

export function formFromProject(project) {
  return {
    project_id: project.project_id,
    title: project.title || '',
    description: project.description || '',
    github_link: project.github_link || '',
    demo_link: project.demo_link || '',
    image_url: project.image_url || '',
    status: project.status || 'In Progress',
    tech: (project.tech_stack || []).join(', '),
  }
}
