// Badge.jsx = point theke unlock howa badge icon

function Mark({ id }) {
  const common = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round' }
  if (id === 'spark') {
    return (
      <svg viewBox="0 0 24 24" className="h-4 w-4" {...common}>
        <path d="M12 3.5 13.6 9 19 10.5 13.6 12 12 17.5 10.4 12 5 10.5 10.4 9Z" />
      </svg>
    )
  }
  if (id === 'brew') {
    return (
      <svg viewBox="0 0 24 24" className="h-4 w-4" {...common}>
        <path d="M7 9h8v5.5a4 4 0 0 1-8 0V9Z" />
        <path d="M15 10.5h1.8a2.2 2.2 0 0 1 0 4.4H15" />
        <path d="M8 20.5h8" />
      </svg>
    )
  }
  if (id === 'roast') {
    return (
      <svg viewBox="0 0 24 24" className="h-4 w-4" {...common}>
        <ellipse cx="12" cy="12" rx="5" ry="7.5" />
        <path d="M12 5.5c1.8 2.2 1.8 8.8 0 13" />
      </svg>
    )
  }
  if (id === 'barista') {
    return (
      <svg viewBox="0 0 24 24" className="h-4 w-4" {...common}>
        <path d="M8 12h7v4.2a3.5 3.5 0 0 1-7 0V12Z" />
        <path d="M15 13h1.6a2 2 0 0 1 0 4H15" />
        <path d="M9 8.5c.6 1 0 1.6.7 2.4M12.2 7.2c.6 1 0 1.6.7 2.4" />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" {...common}>
      <path d="M4.5 19.5V11L12 5l7.5 6v8.5" />
      <path d="M10 19.5v-5h4v5" />
    </svg>
  )
}

// badge id onujayi icon + naam. locked hole halka color
export function BadgeIcon({ id, name, locked = false }) {
  return (
    <span
      title={name}
      className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-semibold ${
        locked ? 'bg-mist text-muted' : 'bg-accent-soft text-ink'
      }`}
    >
      <Mark id={id} />
      {name}
    </span>
  )
}

export function BadgeRow({ badges }) {
  if (!badges?.length) return null
  return (
    <div className="mt-3 flex flex-wrap gap-2">
      {badges.map((badge) => (
        <BadgeIcon key={badge.id} id={badge.id} name={badge.name} />
      ))}
    </div>
  )
}
