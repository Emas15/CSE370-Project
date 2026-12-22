// Matcher.jsx = Member 3 — Feature 7 — Collaborator Matcher
// required skill PROJECT_SKILL e
// overlap COUNT = match_score
// owner list e ashe na

import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  addProjectSkill,
  getAllSkills,
  getProjectMatches,
  getProjects,
  mediaUrl,
  removeProjectSkill,
} from '../api'
import { useAuth } from '../auth'
import HackathonMatcher from '../components/HackathonMatcher'
import HelpBoard from '../components/HelpBoard'
import TechChip from '../components/TechChip'
import { Notice, btnClass, fieldClass } from '../components/ui.jsx'

export default function Matcher() {
  const { user } = useAuth()
  const [projects, setProjects] = useState([])
  const [catalog, setCatalog] = useState([])
  const [projectId, setProjectId] = useState('')
  const [result, setResult] = useState(null)
  const [skillId, setSkillId] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [tab, setTab] = useState('collab')

  async function loadProjects() {
    const [projectList, skills] = await Promise.all([getProjects(), getAllSkills()])
    setProjects(projectList)
    setCatalog(skills)
    if (!projectId && projectList[0]) setProjectId(String(projectList[0].project_id))
  }

  async function loadMatches(id) {
    if (!id) return
    setError('')
    try {
      // required skill + overlap onujayi ranked collaborator
      setResult(await getProjectMatches(id))
    } catch (err) {
      setError(err.message)
    }
  }

  useEffect(() => {
    loadProjects().catch((err) => setError(err.message))
  }, [])

  useEffect(() => {
    if (projectId) loadMatches(projectId)
  }, [projectId])

  const required = result?.required_skills || []
  const requiredIds = new Set(required.map((s) => s.skill_id))
  const available = catalog.filter((s) => !requiredIds.has(s.skill_id))
  const isOwner = result?.project?.user_id === user?.user_id
  const matches = result?.matches || []
  const topScore = matches[0]?.match_score || 1

  useEffect(() => {
    if (available[0]) setSkillId(String(available[0].skill_id))
  }, [result])

  async function addSkill(e) {
    e.preventDefault()
    setMessage('')
    setError('')
    try {
      await addProjectSkill(projectId, skillId)
      setMessage('Required skill added')
      await loadMatches(projectId)
    } catch (err) {
      setError(err.message)
    }
  }

  async function removeSkill(skill) {
    setMessage('')
    setError('')
    try {
      await removeProjectSkill(projectId, skill.skill_id)
      setMessage(`${skill.skill_name} removed`)
      await loadMatches(projectId)
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div>
      <h1 className="font-display text-4xl font-bold text-ink">Matcher</h1>
      <p className="mt-4 mb-8 max-w-2xl text-base text-muted">
        Collaborator ranking stays on its own tab. Plans, hackathon skills, and other people’s plans are separate.
      </p>
      <div className="mb-6 flex flex-wrap gap-2">
        {[
          ['collab', 'Collaborator matcher'],
          ['plan', 'Project plan'],
          ['hackathon', 'Skill matcher for hackathon'],
          ['contribute', 'Contribute'],
        ].map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`lift rounded-full px-4 py-1.5 text-sm font-semibold ${
              tab === id ? 'bg-ink text-card' : 'bg-card text-muted'
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      {tab === 'plan' && <HelpBoard scope="mine" />}
      {tab === 'hackathon' && <HackathonMatcher />}
      {tab === 'contribute' && <HelpBoard scope="others" />}
      {tab === 'collab' && (
      <>
      <p className="mb-4 max-w-2xl text-sm text-muted">
        Pick a project. People who share its required skills are ranked by how many skills overlap. The owner is skipped.
      </p>
      <Notice message={message} error={error} />

      <section className="mb-6">
        <h2 className="mb-3 font-display text-2xl font-semibold">Choose a project</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {projects.map((project) => {
            const selected = String(project.project_id) === String(projectId)
            return (
              <button
                key={project.project_id}
                type="button"
                onClick={() => setProjectId(String(project.project_id))}
                className={`rounded-2xl border p-4 text-left shadow-sm ${
                  selected ? 'border-accent bg-accent-soft' : 'border-line bg-card'
                }`}
              >
                <p className="font-semibold text-ink">{project.title}</p>
                <p className="text-xs text-muted">{project.owner_name}</p>
                <p className="mt-2 line-clamp-2 text-sm text-muted">{project.description}</p>
              </button>
            )
          })}
        </div>
      </section>

      <section className="mb-6 rounded-2xl border border-line bg-card p-5 shadow-sm">
        <h2 className="font-display text-2xl font-semibold">Required skills</h2>
        <ul className="mt-3 flex flex-wrap gap-3">
          {required.map((skill) => (
            <li key={skill.skill_id} className="flex items-center gap-3">
              <TechChip name={skill.skill_name} />
              {isOwner && (
                <button type="button" className="text-xs font-semibold text-rose-700" onClick={() => removeSkill(skill)}>
                  Remove
                </button>
              )}
            </li>
          ))}
          {!required.length && <p className="text-sm text-muted">No required skills yet.</p>}
        </ul>
        {isOwner ? (
          <form onSubmit={addSkill} className="mt-4 grid gap-3 sm:grid-cols-[1fr_auto]">
            <select className={fieldClass} value={skillId} onChange={(e) => setSkillId(e.target.value)}>
              {available.map((s) => (
                <option key={s.skill_id} value={s.skill_id}>{s.skill_name}</option>
              ))}
            </select>
            <button className={btnClass} type="submit" disabled={!available.length}>Add required skill</button>
          </form>
        ) : (
          <p className="mt-3 text-sm text-muted">Only the project owner can change required skills.</p>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-2xl font-semibold">Ranked collaborators</h2>
        {matches.map((person, index) => {
          const skills = (person.matched_skills || '').split(',').map((s) => s.trim()).filter(Boolean)
          const width = Math.max(8, Math.round((Number(person.match_score) / Number(topScore)) * 100))
          return (
            <article key={person.user_id} className="rounded-2xl border border-line bg-card p-4 shadow-sm">
              <div className="flex items-start gap-3">
                <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-bold ${
                  index < 3 ? 'bg-accent text-on-accent' : 'bg-mist text-muted'
                }`}>
                  {index + 1}
                </span>
                {person.avatar_url ? (
                  <img src={mediaUrl(person.avatar_url)} alt="" className="h-12 w-12 rounded-full object-cover" />
                ) : (
                  <span className="grid h-12 w-12 place-items-center rounded-full bg-mist text-lg font-bold text-ink">
                    {person.full_name.slice(0, 1)}
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <Link to={`/u/${person.user_id}`} className="font-display text-xl font-semibold text-ink">
                    {person.full_name}
                  </Link>
                  <p className="text-sm text-muted">{person.bio || 'No bio'}</p>
                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-mist">
                    <div className="h-full rounded-full bg-accent" style={{ width: `${width}%` }} />
                  </div>
                  <p className="mt-1 text-xs font-semibold text-accent">{person.match_score} skill overlap</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {skills.map((skill) => (
                      <TechChip key={skill} name={skill} />
                    ))}
                  </div>
                </div>
              </div>
            </article>
          )
        })}
        {!matches.length && (
          <p className="rounded-2xl border border-dashed border-line bg-card px-4 py-8 text-center text-sm text-muted">
            No matches yet. Add required skills that other people also have.
          </p>
        )}
      </section>
      </>
      )}
    </div>
  )
}
