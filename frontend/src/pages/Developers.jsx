// Developers.jsx = Member 1 Feature 3
// naam, skill, ba tech diye developer khuje. card e photo + skill chip.

import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { mediaUrl, searchDevelopers } from '../api'
import { BadgeRow } from '../components/Badge'
import TechChip from '../components/TechChip'

export default function Developers() {
  const [q, setQ] = useState('')
  const [people, setPeople] = useState([])
  const [error, setError] = useState('')

  async function run(text) {
    setError('')
    try {
      // faka hole sobai. text dile naam / skill / tech stack e khuje
      setPeople(await searchDevelopers(text))
    } catch (err) {
      setError(err.message)
    }
  }

  useEffect(() => {
    // prothome sob developer
    run('')
  }, [])

  return (
    <div className="-mx-4">
      <section className="bg-hero px-4 py-14 text-center text-on-hero">
        <h1 className="mx-auto max-w-xl font-display text-4xl font-bold leading-tight md:text-5xl">
          Connect with developers
        </h1>
        <form
          className="mx-auto mt-6 flex max-w-xl gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            run(q)
          }}
        >
          <input
            className="flex-1 rounded-lg bg-card px-4 py-3 text-sm text-ink outline-none"
            placeholder="Search by developer name"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <button className="lift rounded-lg bg-on-hero/15 px-4 py-3 text-sm font-semibold text-on-hero" type="submit">
            Search
          </button>
        </form>
      </section>
      <div className="mx-auto max-w-5xl px-4 py-8">
        {error && <p className="mb-4 text-sm text-rose-700">{error}</p>}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {people.map((person) => {
            const skills = (person.skill_names || '').split(',').map((s) => s.trim()).filter(Boolean)
            return (
              <Link
                key={person.user_id}
                to={`/u/${person.user_id}`}
                className="rise rounded-2xl border border-line bg-card p-5 shadow-sm hover:border-accent"
              >
                <div className="flex items-center gap-3">
                  {person.avatar_url ? (
                    <img src={mediaUrl(person.avatar_url)} alt="" className="h-14 w-14 rounded-full object-cover" />
                  ) : (
                    <span className="grid h-14 w-14 place-items-center rounded-full bg-accent text-lg font-bold text-on-accent">
                      {person.full_name.slice(0, 1)}
                    </span>
                  )}
                  <div className="min-w-0">
                    <p className="font-semibold text-ink">{person.full_name}</p>
                    <p className="text-xs text-muted">
                      {person.badges?.length ? person.badges[person.badges.length - 1].name : 'No badge yet'}
                    </p>
                  </div>
                </div>
                <p className="mt-3 text-sm leading-6 text-muted">{person.bio || 'No bio yet.'}</p>
                <BadgeRow badges={person.badges} />
                <div className="mt-3 flex flex-wrap gap-2">
                  {skills.slice(0, 6).map((skill) => (
                    <TechChip key={skill} name={skill} />
                  ))}
                </div>
              </Link>
            )
          })}
        </div>
        {!people.length && <p className="text-sm text-muted">No developers matched.</p>}
      </div>
    </div>
  )
}
