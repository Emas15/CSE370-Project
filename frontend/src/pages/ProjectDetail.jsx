// ProjectDetail.jsx = Member 1 Feature 2
// ekta project er page: cover, tools, source, demo, about

import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { addProjectComment, deleteProject, deleteProjectComment, getProject, getProjectComments, mediaUrl, reactToProject, updateProjectComment } from '../api'
import { useAuth } from '../auth'
import ProjectForm, { formFromProject } from '../components/ProjectForm'
import { CommentThread, ReactionBar } from '../components/ReactionBar'
import TechChip from '../components/TechChip'
import { btnClass } from '../components/ui.jsx'

export default function ProjectDetail() {
  const { projectId } = useParams()
  const { user } = useAuth()
  const [project, setProject] = useState(null)
  const [comments, setComments] = useState([])
  const [editing, setEditing] = useState(false)
  const [error, setError] = useState('')

  async function load() {
    setError('')
    try {
      // project detail ar comment ekshathe
      const [item, thread] = await Promise.all([
        getProject(projectId),
        getProjectComments(projectId),
      ])
      setProject(item)
      setComments(thread)
    } catch (err) {
      setError(err.message)
    }
  }

  useEffect(() => {
    load()
  }, [projectId])

  async function remove() {
    setError('')
    try {
      // sudhu owner dekhte pay. delete e point kombe na
      await deleteProject(project.project_id)
      window.location.assign('/projects')
    } catch (err) {
      setError(err.message)
    }
  }

  if (!project) {
    return error ? <p className="text-sm text-rose-700">{error}</p> : <p className="text-sm text-muted">Loading project…</p>
  }

  const mine = user?.user_id === project.user_id

  return (
    <div>
      <Link to="/projects" className="text-sm font-semibold text-accent">Back to projects</Link>
      {error && <p className="mt-3 text-sm text-rose-700">{error}</p>}
      {editing ? (
        <div className="mt-4">
          <ProjectForm
            initial={formFromProject(project)}
            onCancel={() => setEditing(false)}
            onSaved={() => {
              setEditing(false)
              load()
            }}
          />
        </div>
      ) : (
        <div className="mt-4 grid gap-6 lg:grid-cols-[220px_1fr]">
          <aside>
            <h2 className="text-xs font-semibold uppercase tracking-wide text-muted">Tools and stack</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {(project.tech_stack || []).map((tech) => (
                <TechChip key={tech} name={tech} />
              ))}
              {!project.tech_stack?.length && <p className="text-sm text-muted">No tools listed.</p>}
            </div>
            <div className="mt-5 flex flex-col gap-2 text-sm font-semibold">
              {project.github_link && (
                <a className="text-accent" href={project.github_link} target="_blank" rel="noreferrer">Source code</a>
              )}
              {project.demo_link && (
                <a className="text-accent" href={project.demo_link} target="_blank" rel="noreferrer">Live demo</a>
              )}
            </div>
          </aside>
          <article>
            <div className="overflow-hidden rounded-2xl bg-gradient-to-br from-slate-800 to-slate-950">
              {project.image_url ? (
                <img src={mediaUrl(project.image_url)} alt="" className="aspect-[16/9] w-full object-cover" />
              ) : (
                <div className="aspect-[16/9]" />
              )}
            </div>
            <Link to={`/u/${project.user_id}`} className="mt-4 block text-sm text-muted">
              {project.owner_name}
            </Link>
            <h1 className="font-display text-4xl font-bold text-ink">{project.title}</h1>
            <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-accent">{project.status}</p>
            <h2 className="mt-6 text-xs font-semibold uppercase tracking-wide text-muted">About the project</h2>
            <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-muted">
              {project.description || 'No description yet.'}
            </p>
            <div className="mt-6 border-t border-line pt-4">
              <ReactionBar
                myReaction={project.my_reaction}
                reactions={project.reactions}
                onReact={async (type) => {
                  await reactToProject(project.project_id, type)
                  await load()
                }}
              />
              <div className="mt-4">
                <CommentThread
                  comments={comments}
                  me={user}
                  onSubmit={async (text) => {
                    setComments(await addProjectComment(project.project_id, text))
                  }}
                  onEdit={async (commentId, text) => {
                    setComments(await updateProjectComment(project.project_id, commentId, text))
                  }}
                  onDelete={async (commentId) => {
                    setComments(await deleteProjectComment(project.project_id, commentId))
                  }}
                />
              </div>
            </div>
            {mine && (
              <div className="mt-6 flex gap-2">
                <button className={btnClass} type="button" onClick={() => setEditing(true)}>Edit</button>
                <button className="text-sm font-semibold text-rose-700" type="button" onClick={remove}>Delete</button>
              </div>
            )}
          </article>
        </div>
      )}
    </div>
  )
}
