// Login.jsx — account dhukar page (feature count na)
// demo password sobar: devbook123

import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth'
import BrandLogo from '../components/BrandLogo'
import ThemeToggle from '../components/ThemeToggle'
import { btnClass, fieldClass } from '../components/ui.jsx'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('ayesha@devbook.test')
  const [password, setPassword] = useState('devbook123')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      // email+password API te jay. thik hole token save, feed e
      await login(email, password)
      navigate('/feed')
    } catch (err) {
      // backend na cholle "Request failed", password vul hole onno message
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto grid min-h-screen max-w-md place-items-center px-4">
      <div className="w-full">
      <div className="mb-4 flex justify-end">
        <ThemeToggle />
      </div>
      <Link to="/" className="mb-5 flex justify-center" aria-label="devBook home">
        <BrandLogo className="h-16 w-auto" />
      </Link>
      <div className="w-full rounded-3xl border border-line bg-card p-8 shadow-sm">
        <p className="font-display text-3xl font-bold text-ink">Log in</p>
        <p className="mt-2 text-sm text-muted">
          Demo password is <span className="font-semibold">devbook123</span>
        </p>
        <form onSubmit={submit} className="mt-6 space-y-3">
          <input className={fieldClass} type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" />
          <input className={fieldClass} type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" />
          {error && <p className="text-sm text-rose-700">{error}</p>}
          <button className={`${btnClass} w-full`} disabled={busy} type="submit">
            {busy ? 'Checking…' : 'Log in'}
          </button>
        </form>
        <p className="mt-6 text-sm text-muted">
          New here? <Link to="/signup" className="font-semibold text-accent">Create an account</Link>
        </p>
      </div>
      </div>
    </div>
  )
}
