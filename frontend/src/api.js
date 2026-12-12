// FastAPI base URL
// Local default: 8002
// Deploy: set VITE_API_BASE in frontend env (Vercel/Railway)
const API_BASE = import.meta.env.VITE_API_BASE || 'http://127.0.0.1:8002'

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  })

  const data = await res.json().catch(() => ({}))

  if (!res.ok) {
    const message = data.detail || 'Request failed'
    throw new Error(typeof message === 'string' ? message : JSON.stringify(message))
  }

  return data
}

export function getAllSkills() {
  return request('/api/skills')
}

export function getUserSkills(userId) {
  return request(`/api/users/${userId}/skills`)
}

export function addUserSkill(userId, { skillId, skillName, proficiencyLevel, category }) {
  const body = {
    proficiency_level: proficiencyLevel,
  }

  if (skillId) {
    body.skill_id = Number(skillId)
  } else {
    body.skill_name = skillName
    if (category) body.category = category
  }

  return request(`/api/users/${userId}/skills`, {
    method: 'POST',
    body: JSON.stringify(body),
  })
}

export function updateUserSkill(userId, skillId, proficiencyLevel) {
  return request(`/api/users/${userId}/skills/${skillId}`, {
    method: 'PUT',
    body: JSON.stringify({
      proficiency_level: proficiencyLevel,
    }),
  })
}

export function deleteUserSkill(userId, skillId) {
  return request(`/api/users/${userId}/skills/${skillId}`, {
    method: 'DELETE',
  })
}

// -------- Member 2: Posts --------

export function getPosts() {
  return request('/api/posts')
}

export function getPostOptions() {
  return request('/api/posts/options')
}

export function createPost({ content, userId, projectId, storyId }) {
  return request('/api/posts', {
    method: 'POST',
    body: JSON.stringify({
      content,
      user_id: Number(userId),
      project_id: projectId ? Number(projectId) : null,
      story_id: storyId ? Number(storyId) : null,
    }),
  })
}

export function updatePost(postId, { content, projectId, storyId }) {
  return request(`/api/posts/${postId}`, {
    method: 'PUT',
    body: JSON.stringify({
      content,
      project_id: projectId ? Number(projectId) : null,
      story_id: storyId ? Number(storyId) : null,
    }),
  })
}

export function deletePost(postId) {
  return request(`/api/posts/${postId}`, {
    method: 'DELETE',
  })
}

// -------- Member 3: Collaborator Matcher --------

export function getProjects() {
  return request('/api/projects')
}

export function getProjectMatches(projectId) {
  return request(`/api/projects/${projectId}/matches`)
}

export function addProjectSkill(projectId, skillId) {
  return request(`/api/projects/${projectId}/skills`, {
    method: 'POST',
    body: JSON.stringify({ skill_id: Number(skillId) }),
  })
}

export function removeProjectSkill(projectId, skillId) {
  return request(`/api/projects/${projectId}/skills/${skillId}`, {
    method: 'DELETE',
  })
}
