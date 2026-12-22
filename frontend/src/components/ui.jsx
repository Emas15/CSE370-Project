// choto shared class — feature na

export const fieldClass =
  'w-full rounded-xl border border-line bg-card px-3 py-2.5 text-base outline-none focus:border-accent'

export const btnClass =
  'lift rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-on-accent hover:brightness-110 disabled:opacity-50'

export const ghostClass =
  'lift rounded-xl border border-line bg-card px-4 py-2.5 text-sm font-semibold text-muted hover:bg-mist'

export function Notice({ message, error }) {
  if (!message && !error) return null
  if (error) {
    return (
      <p className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
        {error}
      </p>
    )
  }
  return (
    <p className="mb-4 rounded-xl border border-line bg-accent-soft px-4 py-3 text-sm text-ink">
      {message}
    </p>
  )
}

// DB timestamp ke local date-time text e
export function when(value) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return String(value).replace('T', ' ').slice(0, 16)
  return date.toLocaleString()
}
