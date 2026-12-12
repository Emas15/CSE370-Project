import { useEffect, useState } from 'react'
import {
  addUserSkill,
  deleteUserSkill,
  getAllSkills,
  getUserSkills,
  updateUserSkill,
} from '../api'

const LEVELS = ['Beginner', 'Intermediate', 'Advanced']
const DEMO_USERS = [
  { id: 1, label: 'Ayesha Rahman' },
  { id: 2, label: 'Rafiul Islam' },
  { id: 3, label: 'Nabila Chowdhury' },
]

export default function SkillPortfolio() {
  const [userId, setUserId] = useState(1)
  const [profile, setProfile] = useState(null)
  const [catalog, setCatalog] = useState([])
  const [selectedSkillId, setSelectedSkillId] = useState('')
  const [customSkill, setCustomSkill] = useState('')
  const [level, setLevel] = useState('Beginner')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  async function loadData(selectedUserId = userId) {
    setLoading(true)
    setError('')
    try {
      const [skills, userSkills] = await Promise.all([
        getAllSkills(),
        getUserSkills(selectedUserId),
      ])
      setCatalog(skills)
      setProfile(userSkills)
      if (!selectedSkillId && skills.length) {
        setSelectedSkillId(String(skills[0].skill_id))
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData(userId)
  }, [userId])

  async function handleAdd(e) {
    e.preventDefault()
    setMessage('')
    setError('')

    const typed = customSkill.trim()

    try {
      let result

      if (typed) {
        // Manual type wins if user typed something
        const matched = catalog.find(
          (s) => s.skill_name.toLowerCase() === typed.toLowerCase(),
        )
        result = await addUserSkill(userId, {
          skillId: matched?.skill_id,
          skillName: matched ? undefined : typed,
          proficiencyLevel: level,
          category: 'General',
        })
        setCustomSkill('')
      } else if (selectedSkillId) {
        result = await addUserSkill(userId, {
          skillId: selectedSkillId,
          proficiencyLevel: level,
        })
      } else {
        setError('Pick a skill from the dropdown, or type a new skill name.')
        return
      }

      setMessage(`${result.skill_name} added`)
      await loadData(userId)
    } catch (err) {
      setError(err.message)
    }
  }

  async function handleUpdate(skill, newLevel) {
    setMessage('')
    setError('')
    try {
      const result = await updateUserSkill(userId, skill.skill_id, newLevel)
      setMessage(`${skill.skill_name}: ${result.message}`)
      await loadData(userId)
    } catch (err) {
      setError(err.message)
    }
  }

  async function handleRemove(skill) {
    setMessage('')
    setError('')
    try {
      const result = await deleteUserSkill(userId, skill.skill_id)
      setMessage(`${skill.skill_name}: ${result.message}`)
      await loadData(userId)
    } catch (err) {
      setError(err.message)
    }
  }

  const ownedIds = new Set((profile?.skills || []).map((s) => s.skill_id))

  // Group full catalog by category for the dropdown
  const grouped = catalog.reduce((acc, skill) => {
    const key = skill.category || 'General'
    if (!acc[key]) acc[key] = []
    acc[key].push(skill)
    return acc
  }, {})

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <header className="mb-8">
        <p className="mb-2 text-sm font-semibold uppercase tracking-[0.18em] text-accent">
          Member 1 · Feature 1
        </p>
        <h1 className="font-display text-4xl font-bold text-ink md:text-5xl">
          Skill Portfolio
        </h1>
        <p className="mt-3 max-w-2xl text-base text-slate-600">
          Pick from the full skill list, or type a custom skill name.
        </p>
      </header>

      <section className="mb-6 rounded-2xl border border-line bg-white/80 p-4 shadow-sm backdrop-blur">
        <label className="mb-2 block text-sm font-medium text-slate-700">
          Viewing as
        </label>
        <select
          className="w-full rounded-xl border border-line bg-white px-3 py-2.5 outline-none focus:border-accent"
          value={userId}
          onChange={(e) => setUserId(Number(e.target.value))}
        >
          {DEMO_USERS.map((u) => (
            <option key={u.id} value={u.id}>
              {u.label}
            </option>
          ))}
        </select>
      </section>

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

      <section className="mb-8 rounded-2xl border border-line bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-semibold text-ink">
              {profile?.full_name || 'Profile'}
            </h2>
            <p className="text-sm text-slate-500">
              Skills currently on this profile
            </p>
          </div>
          <span className="rounded-full bg-mist px-3 py-1 text-xs font-semibold text-slate-600">
            {profile?.skills?.length || 0} skills
          </span>
        </div>

        {loading ? (
          <p className="text-sm text-slate-500">Loading...</p>
        ) : profile?.skills?.length ? (
          <ul className="space-y-3">
            {profile.skills.map((skill) => (
              <li
                key={skill.skill_id}
                className="flex flex-col gap-3 rounded-xl border border-line bg-mist/60 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="font-semibold text-ink">{skill.skill_name}</p>
                  <p className="text-xs uppercase tracking-wide text-slate-500">
                    {skill.category || 'General'}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    className="rounded-lg border border-line bg-white px-2.5 py-2 text-sm outline-none focus:border-accent"
                    value={skill.proficiency_level}
                    onChange={(e) => handleUpdate(skill, e.target.value)}
                  >
                    {LEVELS.map((lvl) => (
                      <option key={lvl} value={lvl}>
                        {lvl}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => handleRemove(skill)}
                    className="rounded-lg border border-rose-200 bg-white px-3 py-2 text-sm font-medium text-rose-700 hover:bg-rose-50"
                  >
                    Remove
                  </button>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-slate-500">No skills yet. Add one below.</p>
        )}
      </section>

      <section className="rounded-2xl border border-line bg-white p-5 shadow-sm">
        <h2 className="mb-1 font-display text-2xl font-semibold text-ink">
          Add skill
        </h2>
        <p className="mb-4 text-sm text-slate-500">
          Dropdown shows the full catalog. Or type a new skill below.
        </p>

        <form onSubmit={handleAdd} className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-[1.4fr_1fr]">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">
                Choose from catalog
              </label>
              <select
                className="w-full rounded-xl border border-line bg-white px-3 py-2.5 outline-none focus:border-accent"
                value={selectedSkillId}
                onChange={(e) => {
                  setSelectedSkillId(e.target.value)
                  setCustomSkill('')
                }}
              >
                {Object.keys(grouped)
                  .sort()
                  .map((category) => (
                    <optgroup key={category} label={category}>
                      {grouped[category].map((s) => (
                        <option
                          key={s.skill_id}
                          value={s.skill_id}
                          disabled={ownedIds.has(s.skill_id)}
                        >
                          {s.skill_name}
                          {ownedIds.has(s.skill_id) ? ' (already added)' : ''}
                        </option>
                      ))}
                    </optgroup>
                  ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">
                Proficiency
              </label>
              <select
                className="w-full rounded-xl border border-line bg-white px-3 py-2.5 outline-none focus:border-accent"
                value={level}
                onChange={(e) => setLevel(e.target.value)}
              >
                {LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">
              Or type a custom skill
            </label>
            <input
              className="w-full rounded-xl border border-line bg-white px-3 py-2.5 outline-none focus:border-accent"
              placeholder="e.g. GraphQL, Penetration Testing"
              value={customSkill}
              onChange={(e) => setCustomSkill(e.target.value)}
            />
          </div>

          <button
            type="submit"
            className="rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-800"
          >
            Add skill
          </button>
        </form>
      </section>
    </div>
  )
}
