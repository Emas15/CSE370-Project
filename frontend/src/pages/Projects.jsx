// Projects.jsx = Member 1 Feature 2
// shob user er project card. click korle detail page.

import { useEffect, useState } from 'react'
import { getProjects } from '../api'
import ProjectCard from '../components/ProjectCard'
import ProjectForm from '../components/ProjectForm'
import { btnClass } from '../components/ui.jsx'

export default function Projects() {
  const [projects, setProjects] = useState([])
  const [adding, setAdding] = useState(false)
  const [error, setError] = useState('')

  async function load() {
    setError('')
    try {
      // sobar project. Feature 2 gallery
      setProjects(await getProjects())
    } catch (err) {
      setError(err.message)
    }
  }

  useEffect(() => {
    // page khullei ekbar load
    load()
  }, [])

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-4xl font-bold text-ink">Projects</h1>
          <p className="mt-4 text-base text-muted">Work from across devBook. Open a card to read about it.</p>
        </div>
        <button className={btnClass} type="button" onClick={() => setAdding((v) => !v)}>
          {adding ? 'Close' : 'Add project'}
        </button>
      </div>
      {error && <p className="mb-4 text-sm text-rose-700">{error}</p>}
      {adding && (
        <div className="mb-6">
          <ProjectForm
            onCancel={() => setAdding(false)}
            onSaved={() => {
              setAdding(false)
              load()
            }}
          />
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        {projects.map((project) => (
          <ProjectCard key={project.project_id} project={project} />
        ))}
      </div>
      {!projects.length && <p className="text-sm text-muted">No projects yet.</p>}
    </div>
  )
}
