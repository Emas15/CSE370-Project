// TechChip.jsx = skill / stack naam + brand logo
// logo Simple Icons theke. brand na hole prothom letter.

import { useState } from 'react'

const SLUGS = {
  python: 'python',
  react: 'react',
  javascript: 'javascript',
  fastapi: 'fastapi',
  java: 'openjdk',
  'c++': 'cplusplus',
  typescript: 'typescript',
  'node.js': 'nodedotjs',
  flask: 'flask',
  django: 'django',
  express: 'express',
  html: 'html5',
  css: 'css',
  'next.js': 'nextdotjs',
  'tailwind css': 'tailwindcss',
  mysql: 'mysql',
  postgresql: 'postgresql',
  mongodb: 'mongodb',
  redis: 'redis',
  aws: 'amazonaws',
  azure: 'microsoftazure',
  'google cloud': 'googlecloud',
  docker: 'docker',
  kubernetes: 'kubernetes',
  git: 'git',
  linux: 'linux',
  owasp: 'owasp',
}

function logoUrls(slug) {
  return [
    `https://cdn.simpleicons.org/${slug}`,
    `https://cdn.jsdelivr.net/npm/simple-icons@11.15.0/icons/${slug}.svg`,
  ]
}

export default function TechChip({ name }) {
  // naam map e thakle brand logo, naile prothom letter
  const slug = SLUGS[String(name || '').trim().toLowerCase()]
  const [source, setSource] = useState(0)
  const urls = slug ? logoUrls(slug) : []
  const showLogo = slug && source < urls.length

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-chip px-2.5 py-1 text-xs font-medium text-chip-text">
      {showLogo ? (
        <img
          src={urls[source]}
          alt=""
          className="h-3.5 w-3.5"
          onError={() => setSource((n) => n + 1)}
        />
      ) : (
        <span className="grid h-3.5 w-3.5 place-items-center rounded-full bg-accent text-[8px] font-bold text-on-accent">
          {(name || '?').slice(0, 1).toUpperCase()}
        </span>
      )}
      {name}
    </span>
  )
}
