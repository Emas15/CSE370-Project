// Profile.jsx
// Header shared.
// Member 1 Feature 1 skills edit (sudhu nijer profile)
// Member 1 Feature 2 projects list
// Member 2 Feature 4 tader posts
// Member 2 Feature 6 follow button + lists

import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  addUserSkill,
  deleteUserSkill,
  followUser,
  getAllSkills,
  getFollowers,
  getFollowing,
  getPostOptions,
  getProfile,
  getUserPosts,
  getUserProjects,
  getUserSkills,
  mediaUrl,
  setAvatar,
  unfollowUser,
  updateAbout,
  updateUserSkill,
  uploadImage,
} from '../api'
import { useAuth } from '../auth'
import { BadgeRow } from '../components/Badge'
import PostCard from '../components/PostCard'
import ProjectCard from '../components/ProjectCard'
import SocialLink from '../components/SocialLink'
import TechChip from '../components/TechChip'
import { Notice, btnClass, fieldClass, ghostClass, when } from '../components/ui.jsx'

const LEVELS = ['Beginner', 'Intermediate', 'Advanced']

export default function Profile() {
  const { userId } = useParams()
  const { user, refresh } = useAuth()
  const [profile, setProfile] = useState(null)
  const [skills, setSkills] = useState([])
  const [catalog, setCatalog] = useState([])
  const [projects, setProjects] = useState([])
  const [posts, setPosts] = useState([])
  const [options, setOptions] = useState({ projects: [] })
  const [followers, setFollowers] = useState([])
  const [following, setFollowing] = useState([])
  const [skillId, setSkillId] = useState('')
  const [custom, setCustom] = useState('')
  const [level, setLevel] = useState('Beginner')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [editing, setEditing] = useState(false)
  const [bio, setBio] = useState('')
  const [github, setGithub] = useState('')
  const [linkedin, setLinkedin] = useState('')
  const [facebook, setFacebook] = useState('')

  async function load() {
    setError('')
    try {
      // profile, skill, project, post, follow list ekshathe
      const [person, skillData, allSkills, projectRows, postRows, postOptions, followerRows, followingRows] = await Promise.all([
        getProfile(userId),
        getUserSkills(userId),
        getAllSkills(),
        getUserProjects(userId),
        getUserPosts(userId),
        getPostOptions(),
        getFollowers(userId),
        getFollowing(userId),
      ])
      setProfile(person)
      setSkills(skillData.skills || [])
      setCatalog(allSkills)
      setProjects(projectRows)
      setPosts(postRows)
      setOptions(postOptions)
      setFollowers(followerRows)
      setFollowing(followingRows)
      const owned = new Set((skillData.skills || []).map((s) => s.skill_id))
      const next = allSkills.find((s) => !owned.has(s.skill_id))
      if (next) setSkillId(String(next.skill_id))
    } catch (err) {
      setError(err.message)
    }
  }

  useEffect(() => {
    setEditing(false)
    load()
  }, [userId])

  function startEdit() {
    setBio(profile.bio || '')
    setGithub(profile.github_url || '')
    setLinkedin(profile.linkedin_url || '')
    setFacebook(profile.facebook_url || '')
    setEditing(true)
    setMessage('')
    setError('')
  }

  async function saveAbout(e) {
    e.preventDefault()
    setMessage('')
    setError('')
    try {
      await updateAbout({
        bio,
        github_url: github,
        linkedin_url: linkedin,
        facebook_url: facebook,
      })
      await refresh()
      setEditing(false)
      setMessage('Profile updated')
      await load()
    } catch (err) {
      setError(err.message)
    }
  }

  async function toggleFollow() {
    setMessage('')
    setError('')
    try {
      // Feature 6: follow e 1 point, unfollow e point kombe na
      if (profile.is_following) {
        await unfollowUser(profile.user_id)
        setMessage('Unfollowed')
      } else {
        await followUser(profile.user_id)
        setMessage('Following')
      }
      await load()
    } catch (err) {
      setError(err.message)
    }
  }

  async function addSkill(e) {
    e.preventDefault()
    setMessage('')
    setError('')
    try {
      if (custom.trim()) {
        await addUserSkill(user.user_id, { skillName: custom.trim(), proficiencyLevel: level, category: 'General' })
        setCustom('')
      } else {
        await addUserSkill(user.user_id, { skillId, proficiencyLevel: level })
      }
      setMessage('Skill added')
      await load()
    } catch (err) {
      setError(err.message)
    }
  }

  async function changeLevel(skill, next) {
    setError('')
    try {
      await updateUserSkill(user.user_id, skill.skill_id, next)
      await load()
    } catch (err) {
      setError(err.message)
    }
  }

  async function changePhoto(e) {
    const file = e.target.files?.[0]
    if (!file) return
    setMessage('')
    setError('')
    try {
      // photo upload, tarpor profile e path save
      const url = await uploadImage(file)
      await setAvatar(url)
      await refresh()
      setMessage('Photo updated')
      await load()
    } catch (err) {
      setError(err.message)
    }
  }

  async function removeSkill(skill) {
    setError('')
    try {
      await deleteUserSkill(user.user_id, skill.skill_id)
      await load()
    } catch (err) {
      setError(err.message)
    }
  }

  if (!profile) {
    return error ? <p className="text-sm text-rose-700">{error}</p> : <p className="text-sm text-muted">Loading profile…</p>
  }

  const owned = new Set(skills.map((s) => s.skill_id))
  const available = catalog.filter((s) => !owned.has(s.skill_id))
  const initial = profile.full_name.slice(0, 1).toUpperCase()

  return (
    <div>
      <section className="mb-6 rounded-3xl border border-line bg-card p-6 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex min-w-0 flex-1 gap-4">
            <div>
              {profile.avatar_url ? (
                <img src={mediaUrl(profile.avatar_url)} alt="" className="h-16 w-16 rounded-full object-cover" />
              ) : (
                <span className="grid h-16 w-16 place-items-center rounded-full bg-accent font-display text-3xl text-on-accent">
                  {initial}
                </span>
              )}
              {profile.is_me && (
                <label className="mt-2 block cursor-pointer text-xs font-semibold text-accent">
                  Change photo
                  <input className="hidden" type="file" accept="image/*" onChange={changePhoto} />
                </label>
              )}
            </div>
            <div className="min-w-0">
              <h1 className="break-words font-display text-3xl font-bold text-ink sm:text-4xl">{profile.full_name}</h1>
              {editing ? (
                <form onSubmit={saveAbout} className="mt-3 grid gap-3">
                  <textarea
                    className={fieldClass}
                    rows={3}
                    placeholder="Short bio"
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                  />
                  <input className={fieldClass} placeholder="GitHub URL" value={github} onChange={(e) => setGithub(e.target.value)} />
                  <input className={fieldClass} placeholder="LinkedIn URL" value={linkedin} onChange={(e) => setLinkedin(e.target.value)} />
                  <input className={fieldClass} placeholder="Facebook URL" value={facebook} onChange={(e) => setFacebook(e.target.value)} />
                  <div className="flex flex-wrap gap-2">
                    <button className={btnClass} type="submit">Save</button>
                    <button className={ghostClass} type="button" onClick={() => setEditing(false)}>Cancel</button>
                  </div>
                </form>
              ) : (
                <>
                  <p className="text-sm text-muted">{profile.bio || 'No bio yet'}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <SocialLink label="GitHub" url={profile.github_url} slug="github" />
                    <SocialLink label="LinkedIn" url={profile.linkedin_url} slug="linkedin" />
                    <SocialLink label="Facebook" url={profile.facebook_url} slug="facebook" />
                  </div>
                </>
              )}
              <BadgeRow badges={profile.badges} />
              {profile.is_me && (
                <p className="mt-2 text-sm text-muted">
                  {profile.total_points} points
                  {profile.next_badge
                    ? ` · next ${profile.next_badge.name} at ${profile.next_badge.points}`
                    : ' · every badge unlocked'}
                </p>
              )}
              <p className="mt-1 text-xs text-muted">
                {profile.availability_status || 'Developer'}
                {' · joined '}
                {when(profile.created_at)}
              </p>
            </div>
          </div>
          {profile.is_me && !editing && (
            <button className={ghostClass} type="button" onClick={startEdit}>Edit profile</button>
          )}
          {!profile.is_me && (
            <button className={btnClass} type="button" onClick={toggleFollow}>
              {profile.is_following ? 'Unfollow' : 'Follow'}
            </button>
          )}
        </div>
        <div className="mt-5 grid grid-cols-3 gap-3 text-center">
          <Stat label="Points" value={profile.total_points} />
          <Stat label="Followers" value={profile.followers} />
          <Stat label="Following" value={profile.following_count} />
        </div>
      </section>
      <Notice message={message} error={error} />

      <section className="mb-6 rounded-2xl border border-line bg-card p-6">
        <h2 className="font-display text-2xl font-semibold">Skills</h2>
        <ul className="mt-3 flex flex-wrap gap-2">
          {skills.map((skill) => (
            <li key={skill.skill_id} className="flex flex-wrap items-center gap-3 rounded-full border border-line bg-mist px-3 py-2 text-sm">
              <TechChip name={skill.skill_name} />
              {profile.is_me ? (
                <select
                  className="bg-transparent text-xs"
                  value={skill.proficiency_level}
                  onChange={(e) => changeLevel(skill, e.target.value)}
                >
                  {LEVELS.map((item) => <option key={item}>{item}</option>)}
                </select>
              ) : (
                <span className="text-xs text-muted">{skill.proficiency_level}</span>
              )}
              {profile.is_me && (
                <button type="button" className="text-xs font-semibold text-rose-700" onClick={() => removeSkill(skill)}>
                  Remove
                </button>
              )}
            </li>
          ))}
          {!skills.length && <p className="text-sm text-muted">No skills yet.</p>}
        </ul>
        {profile.is_me && (
          <form onSubmit={addSkill} className="mt-4 grid gap-2 sm:grid-cols-[1fr_1fr_auto_auto]">
            <select className={fieldClass} value={skillId} onChange={(e) => setSkillId(e.target.value)}>
              {available.map((s) => (
                <option key={s.skill_id} value={s.skill_id}>
                  {s.category ? `${s.category}: ` : ''}{s.skill_name}
                </option>
              ))}
            </select>
            <input className={fieldClass} placeholder="Or type a new skill" value={custom} onChange={(e) => setCustom(e.target.value)} />
            <select className={fieldClass} value={level} onChange={(e) => setLevel(e.target.value)}>
              {LEVELS.map((item) => <option key={item}>{item}</option>)}
            </select>
            <button className={btnClass} type="submit">Add</button>
          </form>
        )}
      </section>

      <section className="mb-6 rounded-2xl border border-line bg-card p-5">
        <h2 className="font-display text-2xl font-semibold">Projects</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {projects.map((project) => (
            <ProjectCard key={project.project_id} project={project} />
          ))}
          {!projects.length && <p className="text-sm text-muted">No projects yet.</p>}
        </div>
      </section>

      <section className="mb-6 grid gap-4 md:grid-cols-2">
        <People title="Followers" people={followers} />
        <People title="Following" people={following} />
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-2xl font-semibold">Posts</h2>
        {posts.map((post) => (
          <PostCard
            key={post.post_id}
            post={post}
            me={user}
            projects={options.projects}
            onChanged={load}
          />
        ))}
        {!posts.length && <p className="text-sm text-muted">No posts yet.</p>}
      </section>
    </div>
  )
}

function Stat({ label, value }) {
  return (
    <div className="rounded-2xl bg-mist px-3 py-3">
      <p className="font-display text-2xl font-bold">{value ?? 0}</p>
      <p className="text-xs uppercase tracking-wide text-muted">{label}</p>
    </div>
  )
}

function People({ title, people }) {
  return (
    <div className="rounded-2xl border border-line bg-card p-4">
      <h3 className="font-semibold">{title}</h3>
      <ul className="mt-2 space-y-1 text-sm">
        {people.map((person) => (
          <li key={person.user_id}>
            <Link className="font-medium text-accent" to={`/u/${person.user_id}`}>{person.full_name}</Link>
          </li>
        ))}
        {!people.length && <li className="text-muted">None yet</li>}
      </ul>
    </div>
  )
}
