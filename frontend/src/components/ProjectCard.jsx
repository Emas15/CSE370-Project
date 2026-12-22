// ProjectCard.jsx = Member 1 Feature 2 gallery card

import { Link } from 'react-router-dom'
import { mediaUrl } from '../api'
import { emojiFor } from './ReactionBar'
import TechChip from './TechChip'

// card click korle /projects/:id detail page
export default function ProjectCard({ project }) {
  return (
    <Link
      to={`/projects/${project.project_id}`}
      className="rise overflow-hidden rounded-2xl border border-line bg-card shadow-sm"
    >
      <div className="aspect-[16/10] bg-gradient-to-br from-[#6f4e37] to-[#1c1410]">
        {project.image_url && (
          <img src={mediaUrl(project.image_url)} alt="" className="h-full w-full object-cover" />
        )}
      </div>
      <div className="p-5">
        <h3 className="text-lg font-bold text-ink">{project.title}</h3>
        <p className="mt-1 text-sm text-muted">By {project.owner_name}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {(project.reactions || []).map((row) => (
            <span key={row.reaction_type} className="text-xs text-muted">
              {emojiFor(row.reaction_type)} {row.cnt}
            </span>
          ))}
          {(project.tech_stack || []).map((tech) => (
            <TechChip key={tech} name={tech} />
          ))}
        </div>
      </div>
    </Link>
  )
}
