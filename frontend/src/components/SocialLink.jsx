// SocialLink.jsx = GitHub / LinkedIn / Facebook + logo

import { useState } from 'react'

function logoUrls(slug) {
  return [
    `https://cdn.simpleicons.org/${slug}`,
    `https://cdn.jsdelivr.net/npm/simple-icons@11.15.0/icons/${slug}.svg`,
  ]
}

export default function SocialLink({ label, url, slug }) {
  const [source, setSource] = useState(0)
  const urls = logoUrls(slug)
  // link na thakle kichu dekhay na
  if (!url) return null

  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      className="inline-flex items-center gap-1.5 rounded-full bg-chip px-2.5 py-1 text-xs font-semibold text-chip-text"
    >
      {source < urls.length ? (
        <img
          src={urls[source]}
          alt=""
          className="h-3.5 w-3.5"
          onError={() => setSource((n) => n + 1)}
        />
      ) : (
        <span className="grid h-3.5 w-3.5 place-items-center rounded-full bg-accent text-[8px] font-bold text-on-accent">
          {label.slice(0, 1)}
        </span>
      )}
      {label}
    </a>
  )
}
