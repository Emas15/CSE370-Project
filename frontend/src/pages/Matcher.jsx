import { useEffect, useState } from 'react'
import {
  addProjectSkill,
  getAllSkills,
  getProjectMatches,
  getProjects,
  removeProjectSkill,
} from '../api'

export default function Matcher() {
  const [projects, setProjects] = useState([])
  const [catalog, setCatalog] = useState([])
  const [projectId, setProjectId] = useState('')
  const [result, setResult] = useState(null)
  const [skillId, setSkillId] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  async function loadProjects() {
    setLoading(true)
    setError('')
    try {
      const [projectList, skills] = await Promise.all([
        getProjects(),
        getAllSkills(),
      ])
      setProjects(projectList)
      setCatalog(skills)
      if (!projectId && projectList.length) {
        setProjectId(String(projectList[0].project_id))
      }
      if (!skillId && skills.length) {
        setSkillId(String(skills[0].skill_id))
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function loadMatches(selectedId = projectId) {
    if (!selectedId) return
    setError('')
    try {
      const data = await getProjectMatches(selectedId)
      setResult(data)
    } catch (err) {
      setError(err.message)
    }
  }

  useEffect(() => {
    loadProjects()
  }, [])

  useEffect(() => {
    if (projectId) loadMatches(projectId)
  }, [projectId])

  async function handleAddRequiredSkill(e) {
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

  async function handleRemoveRequiredSkill(skill) {
    setMessage('')
    setError('')
    try {
      await removeProjectSkill(projectId, skill.skill_id)
      setMessage(`${skill.skill_name} removed from required skills`)
      await loadMatches(projectId)
    } catch (err) {
      setError(err.message)
    }
  }

  const requiredIds = new Set(
    (result?.required_skills || []).map((s) => s.skill_id),
  )
  const availableSkills = catalog.filter((s) => !requiredIds.has(s.skill_id))

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <header className="mb-8">
        <p className="mb-2 text-sm font-semibold uppercase tracking-[0.18em] text-accent">
          Member 3 · Feature 7
        </p>
        <h1 className="font-display text-4xl font-bold text-ink md:text-5xl">
          Collaborator Matcher
        </h1>
        <p className="mt-3 max-w-2xl text-base text-slate-600">
          Pick a project. System finds developers who share required skills and
          ranks them by match score.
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

      <section className="mb-6 rounded-2xl border border-line bg-white p-5 shadow-sm">
        <label className="mb-2 block text-sm font-medium text-slate-700">
          Choose project
        </label>
        <select
          className="w-full rounded-xl border border-line bg-white px-3 py-2.5 outline-none focus:border-accent"
          value={projectId}
          onChange={(e) => setProjectId(e.target.value)}
          disabled={loading || !projects.length}
        >
          {projects.map((p) => (
            <option key={p.project_id} value={p.project_id}>
              {p.title} (owner: {p.owner_name})
            </option>
          ))}
        </select>
        {result?.project && (
          <p className="mt-3 text-sm text-slate-600">
            {result.project.description || 'No description'}
          </p>
        )}
      </section>

      <section className="mb-6 rounded-2xl border border-line bg-white p-5 shadow-sm">
        <h2 className="mb-1 font-display text-2xl font-semibold text-ink">
          Required skills
        </h2>
        <p className="mb-4 text-sm text-slate-500">
          Saved in PROJECT_SKILL. Matcher uses these skills for overlap.
        </p>

        {result?.required_skills?.length ? (
          <ul className="mb-4 flex flex-wrap gap-2">
            {result.required_skills.map((skill) => (
              <li
                key={skill.skill_id}
                className="flex items-center gap-2 rounded-full border border-line bg-mist px-3 py-1.5 text-sm"
              >
                <span className="font-medium text-ink">{skill.skill_name}</span>
                <button
                  type="button"
                  onClick={() => handleRemoveRequiredSkill(skill)}
                  className="text-xs font-semibold text-rose-700"
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mb-4 text-sm text-slate-500">
            No required skills yet. Add one below.
          </p>
        )}

        <form
          onSubmit={handleAddRequiredSkill}
          className="grid gap-3 sm:grid-cols-[1fr_auto]"
        >
          <select
            className="rounded-xl border border-line bg-white px-3 py-2.5 outline-none focus:border-accent"
            value={skillId}
            onChange={(e) => setSkillId(e.target.value)}
            disabled={!availableSkills.length}
          >
            {availableSkills.length ? (
              availableSkills.map((s) => (
                <option key={s.skill_id} value={s.skill_id}>
                  {s.category ? `${s.category}: ` : ''}
                  {s.skill_name}
                </option>
              ))
            ) : (
              <option value="">All catalog skills already required</option>
            )}
          </select>
          <button
            type="submit"
            disabled={!availableSkills.length}
            className="rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-50"
          >
            Add required skill
          </button>
        </form>
      </section>

      <section className="rounded-2xl border border-line bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-semibold text-ink">
              Ranked collaborators
            </h2>
            <p className="text-sm text-slate-500">
              JOIN + COUNT(*) AS match_score + GROUP BY + ORDER BY
            </p>
          </div>
          <span className="rounded-full bg-mist px-3 py-1 text-xs font-semibold text-slate-600">
            {result?.matches?.length || 0} matches
          </span>
        </div>

        {result?.matches?.length ? (
          <ul className="space-y-3">
            {result.matches.map((person, index) => (
              <li
                key={person.user_id}
                className="rounded-xl border border-line bg-mist/60 p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Rank #{index + 1}
                    </p>
                    <p className="font-display text-xl font-semibold text-ink">
                      {person.full_name}
                    </p>
                    <p className="mt-1 text-sm text-slate-600">
                      {person.bio || 'No bio'}
                    </p>
                    <p className="mt-2 text-sm text-slate-700">
                      <span className="font-medium">Matched skills:</span>{' '}
                      {person.matched_skills}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-accent px-4 py-3 text-center text-white">
                    <p className="text-xs uppercase tracking-wide opacity-80">
                      Score
                    </p>
                    <p className="font-display text-3xl font-bold">
                      {person.match_score}
                    </p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-slate-500">
            No collaborators matched yet. Add required skills that other users
            also have.
          </p>
        )}
      </section>
    </div>
  )
}
