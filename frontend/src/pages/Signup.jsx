// Signup.jsx — notun USER + DEVELOPER (feature count na)

import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth'
import BrandLogo from '../components/BrandLogo'
import ThemeToggle from '../components/ThemeToggle'
import { btnClass, fieldClass } from '../components/ui.jsx'

export default function Signup() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    full_name: '',
    email: '',
    password: '',
    bio: '',
    github_url: '',
    linkedin_url: '',
    facebook_url: '',
  })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  function set(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      // USER + DEVELOPER row banay, tarpor login er moto feed e
      await register(form)
      navigate('/feed')
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto grid min-h-screen max-w-md place-items-center px-4 py-10">
      <div className="w-full">
      <div className="mb-4 flex justify-end">
        <ThemeToggle />
      </div>
      <Link to="/" className="mb-5 flex justify-center" aria-label="devBook home">
        <BrandLogo className="h-16 w-auto" />
      </Link>
      <div className="w-full rounded-3xl border border-line bg-card p-8 shadow-sm">
        <p className="font-display text-3xl font-bold text-ink">Create account</p>
        <form onSubmit={submit} className="mt-6 space-y-3">
          <input className={fieldClass} placeholder="Full name" value={form.full_name} onChange={(e) => set('full_name', e.target.value)} />
          <input className={fieldClass} type="email" placeholder="Email" value={form.email} onChange={(e) => set('email', e.target.value)} />
          <input className={fieldClass} type="password" placeholder="Password (min 6)" value={form.password} onChange={(e) => set('password', e.target.value)} />
          <textarea className={fieldClass} rows={3} placeholder="Short bio" value={form.bio} onChange={(e) => set('bio', e.target.value)} />
          <input className={fieldClass} placeholder="GitHub URL" value={form.github_url} onChange={(e) => set('github_url', e.target.value)} />
          <input className={fieldClass} placeholder="LinkedIn URL" value={form.linkedin_url} onChange={(e) => set('linkedin_url', e.target.value)} />
          <input className={fieldClass} placeholder="Facebook URL" value={form.facebook_url} onChange={(e) => set('facebook_url', e.target.value)} />
          {error && <p className="text-sm text-rose-700">{error}</p>}
          <button className={`${btnClass} w-full`} disabled={busy} type="submit">
            {busy ? 'Creating…' : 'Sign up'}
          </button>
        </form>
        <p className="mt-6 text-sm text-muted">
          Already have an account? <Link to="/login" className="font-semibold text-accent">Log in</Link>
        </p>
      </div>
      </div>
    </div>
  )
}
