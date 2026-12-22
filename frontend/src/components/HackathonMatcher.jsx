// HackathonMatcher.jsx = Member 3 Feature 7
// project chara skill pick koro, overlap diye teammate rank hoy.

import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getAllSkills, matchHackathon, mediaUrl } from '../api'
import TechChip from './TechChip'
import { btnClass, fieldClass } from './ui.jsx'

export default function HackathonMatcher() {
  const [catalog, setCatalog] = useState([])
  const [skillId, setSkillId] = useState('')
  const [picked, setPicked] = useState([])
  const [matches, setMatches] = useState(null)
  const [asked, setAsked] = useState(0)
  const [error, setError] = useState('')

  useEffect(() => {
    getAllSkills()
      .then((skills) => {
        setCatalog(skills)
        if (skills[0]) setSkillId(String(skills[0].skill_id))
      })
      .catch((err) => setError(err.message))
  }, [])

  function addSkill() {
    const skill = catalog.find((item) => String(item.skill_id) === skillId)
    if (!skill || picked.some((item) => item.skill_id === skill.skill_id)) return
    setPicked((prev) => [...prev, skill])
  }

  async function find(e) {
    e.preventDefault()
    setError('')
    try {
      // project chara skill list pathay. nijeke bad diye rank kore
      const data = await matchHackathon(picked.map((skill) => skill.skill_id))
      setMatches(data.matches || [])
      setAsked(data.asked || picked.length)
    } catch (err) {
      setError(err.message)
    }
  }

  const topScore = matches?.[0]?.match_score || 1

  return (
    <div className="space-y-4">
      <p className="max-w-xl text-sm text-muted">
        Pick the skills your hackathon team needs. People who already have those skills are ranked by how many overlap. You are left out.
      </p>
      {error && <p className="text-sm text-rose-700">{error}</p>}
      <form onSubmit={find} className="grid gap-3 rounded-2xl border border-line bg-card p-5 shadow-sm">
        <div className="flex flex-wrap items-center gap-3">
          <select className={`${fieldClass} max-w-xs`} value={skillId} onChange={(e) => setSkillId(e.target.value)}>
            {catalog.map((skill) => (
              <option key={skill.skill_id} value={skill.skill_id}>{skill.skill_name}</option>
            ))}
          </select>
          <button className={btnClass} type="button" onClick={addSkill}>Add skill</button>
        </div>
        <div className="flex flex-wrap gap-3">
          {picked.map((skill) => (
            <button key={skill.skill_id} type="button" onClick={() => setPicked((prev) => prev.filter((item) => item.skill_id !== skill.skill_id))}>
              <TechChip name={skill.skill_name} />
            </button>
          ))}
          {!picked.length && <p className="text-sm text-muted">No skills picked yet.</p>}
        </div>
        <button className={btnClass} type="submit" disabled={!picked.length}>Find teammates</button>
      </form>

      {matches && (
        <section className="space-y-3">
          <h2 className="font-display text-2xl font-semibold">Ranked teammates</h2>
          {matches.map((person, index) => {
            const skills = (person.matched_skills || '').split(', ').map((part) => {
              const [name, level] = part.split('|')
              return { name, level }
            }).filter((item) => item.name)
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
                    <p className="mt-1 text-xs font-semibold text-accent">
                      {person.match_score} of {asked} skills
                    </p>
                    <div className="mt-3 flex flex-wrap items-center gap-3">
                      {skills.map((skill) => (
                        <span key={skill.name} className="flex items-center gap-1">
                          <TechChip name={skill.name} />
                          {skill.level && <span className="text-xs text-muted">{skill.level}</span>}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </article>
            )
          })}
          {!matches.length && (
            <p className="rounded-2xl border border-dashed border-line bg-card px-4 py-8 text-center text-sm text-muted">
              Nobody else has these skills yet.
            </p>
          )}
        </section>
      )}
    </div>
  )
}
