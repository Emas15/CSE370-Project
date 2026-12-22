// api.js = shared API helper (feature na)
// Token localStorage theke ney, prottek request e pathay.

// khali thakle Vite proxy diye same origin. alada port e CORS drop hoy na.
export const API_BASE = import.meta.env.VITE_API_BASE ?? ''

// DB te path thake (/uploads/..). browser e full URL lagbe.
export function mediaUrl(path) {
  if (!path) return ''
  if (path.startsWith('http')) return path
  return `${API_BASE}${path}`
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

async function requestOnce(path, options) {
  // login token thakle header e boshaw
  const token = localStorage.getItem('devbook_token')
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  })

  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const message = data.detail || 'Request failed'
    throw new Error(typeof message === 'string' ? message : JSON.stringify(message))
  }
  return data
}

async function request(path, options = {}) {
  const method = (options.method || 'GET').toUpperCase()
  // GET connection drop hole abar try. POST double hoye jabe, tai ekbar.
  const attempts = method === 'GET' ? 3 : 1
  let lastError
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    try {
      return await requestOnce(path, options)
    } catch (err) {
      lastError = err
      const dropped = err instanceof TypeError
      if (!dropped || attempt === attempts - 1) throw err
      await sleep(250 * (attempt + 1))
    }
  }
  throw lastError
}

// ----- auth (feature count hoy na) -----

export function registerAccount(body) {
  return request('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(body),
  })
}

export function loginAccount(email, password) {
  return request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  })
}

export function getMe() {
  return request('/api/auth/me')
}

export function getProfile(userId) {
  return request(`/api/users/${userId}`)
}

// ----- Member 1 Feature 1 Skill Portfolio -----

export function getAllSkills() {
  return request('/api/skills')
}

export function getUserSkills(userId) {
  return request(`/api/users/${userId}/skills`)
}

export function addUserSkill(userId, { skillId, skillName, proficiencyLevel, category }) {
  const body = { proficiency_level: proficiencyLevel }
  if (skillId) body.skill_id = Number(skillId)
  else {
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
    body: JSON.stringify({ proficiency_level: proficiencyLevel }),
  })
}

export function deleteUserSkill(userId, skillId) {
  return request(`/api/users/${userId}/skills/${skillId}`, { method: 'DELETE' })
}

// ----- Member 1 Feature 2 Project Showcase -----

export function getProjects() {
  return request('/api/projects')
}

export function getUserProjects(userId) {
  return request(`/api/users/${userId}/projects`)
}

export function createProject(body) {
  return request('/api/projects', { method: 'POST', body: JSON.stringify(body) })
}

export function updateProject(projectId, body) {
  return request(`/api/projects/${projectId}`, {
    method: 'PUT',
    body: JSON.stringify(body),
  })
}

export function deleteProject(projectId) {
  return request(`/api/projects/${projectId}`, { method: 'DELETE' })
}

// ----- Member 1 Feature 3 Developer Search -----

export function searchDevelopers(q) {
  const query = new URLSearchParams({ q: q || '' })
  return request(`/api/search?${query.toString()}`)
}

// ----- Member 2 Feature 4 Posts -----

export function getPosts(scope = 'all') {
  return request(`/api/posts?scope=${scope}`)
}

export function getUserPosts(userId) {
  return request(`/api/users/${userId}/posts`)
}

export function getPostOptions() {
  return request('/api/posts/options')
}

function postPayload({ title, content, inspiration, solution, projectId, imageUrl }) {
  return {
    title,
    content,
    inspiration: inspiration || null,
    solution: solution || null,
    project_id: projectId ? Number(projectId) : null,
    image_url: imageUrl || null,
  }
}

export function createPost(fields) {
  return request('/api/posts', {
    method: 'POST',
    body: JSON.stringify(postPayload(fields)),
  })
}

export function updatePost(postId, fields) {
  return request(`/api/posts/${postId}`, {
    method: 'PUT',
    body: JSON.stringify(postPayload(fields)),
  })
}

export async function uploadImage(file) {
  // file upload e Content-Type json dewa jabe na
  const token = localStorage.getItem('devbook_token')
  const body = new FormData()
  body.append('file', file)
  const res = await fetch(`${API_BASE}/api/uploads`, {
    method: 'POST',
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body,
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.detail || 'Upload failed')
  return data.url
}

export function setAvatar(avatarUrl) {
  return request('/api/me/avatar', {
    method: 'PUT',
    body: JSON.stringify({ avatar_url: avatarUrl }),
  })
}

export function updateAbout(body) {
  return request('/api/me/about', {
    method: 'PUT',
    body: JSON.stringify(body),
  })
}

export function getProject(projectId) {
  return request(`/api/projects/${projectId}`)
}

export function reactToProject(projectId, reactionType) {
  return request(`/api/projects/${projectId}/reactions`, {
    method: 'POST',
    body: JSON.stringify({ reaction_type: reactionType }),
  })
}

export function getProjectComments(projectId) {
  return request(`/api/projects/${projectId}/comments`)
}

export function addProjectComment(projectId, content) {
  return request(`/api/projects/${projectId}/comments`, {
    method: 'POST',
    body: JSON.stringify({ content }),
  })
}

export function updateProjectComment(projectId, commentId, content) {
  return request(`/api/projects/${projectId}/comments/${commentId}`, {
    method: 'PUT',
    body: JSON.stringify({ content }),
  })
}

export function deleteProjectComment(projectId, commentId) {
  return request(`/api/projects/${projectId}/comments/${commentId}`, { method: 'DELETE' })
}

export function deletePost(postId) {
  return request(`/api/posts/${postId}`, { method: 'DELETE' })
}

// ----- Member 2 Feature 5 Reactions & Comments -----

export function reactToPost(postId, reactionType) {
  return request(`/api/posts/${postId}/reactions`, {
    method: 'POST',
    body: JSON.stringify({ reaction_type: reactionType }),
  })
}

export function addComment(postId, content) {
  return request(`/api/posts/${postId}/comments`, {
    method: 'POST',
    body: JSON.stringify({ content }),
  })
}

export function updateComment(postId, commentId, content) {
  return request(`/api/posts/${postId}/comments/${commentId}`, {
    method: 'PUT',
    body: JSON.stringify({ content }),
  })
}

export function deleteComment(postId, commentId) {
  return request(`/api/posts/${postId}/comments/${commentId}`, { method: 'DELETE' })
}

// ----- Member 2 Feature 6 Follow -----

export function followUser(userId) {
  return request(`/api/users/${userId}/follow`, { method: 'POST' })
}

export function unfollowUser(userId) {
  return request(`/api/users/${userId}/follow`, { method: 'DELETE' })
}

export function getFollowers(userId) {
  return request(`/api/users/${userId}/followers`)
}

export function getFollowing(userId) {
  return request(`/api/users/${userId}/following`)
}

// ----- Member 3 Feature 7 Matcher -----

export function getRequests() {
  return request('/api/requests')
}

export function createRequest(body) {
  return request('/api/requests', {
    method: 'POST',
    body: JSON.stringify(body),
  })
}

export function commentOnRequest(requestId, content) {
  return request(`/api/requests/${requestId}/comments`, {
    method: 'POST',
    body: JSON.stringify({ content }),
  })
}

export function updateRequestComment(requestId, commentId, content) {
  return request(`/api/requests/${requestId}/comments/${commentId}`, {
    method: 'PUT',
    body: JSON.stringify({ content }),
  })
}

export function deleteRequestComment(requestId, commentId) {
  return request(`/api/requests/${requestId}/comments/${commentId}`, { method: 'DELETE' })
}

export function updateRequest(requestId, body) {
  return request(`/api/requests/${requestId}`, {
    method: 'PUT',
    body: JSON.stringify(body),
  })
}

export function deleteRequest(requestId) {
  return request(`/api/requests/${requestId}`, { method: 'DELETE' })
}

export function matchHackathon(skillIds) {
  return request('/api/hackathon/matches', {
    method: 'POST',
    body: JSON.stringify({ skill_ids: skillIds }),
  })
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
  return request(`/api/projects/${projectId}/skills/${skillId}`, { method: 'DELETE' })
}

// ----- Member 3 Feature 8 Leaderboard -----

export function getLeaderboard() {
  return request('/api/leaderboard')
}

export function getBadges() {
  return request('/api/badges')
}

export function getMyPoints() {
  return request('/api/me/points')
}

// ----- Member 3 Feature 9 Analytics -----

export function getMyAnalytics() {
  return request('/api/analytics/me')
}

// ----- admin dashboard. ADMIN table check backend e -----

function adminQuery(path, q) {
  const query = new URLSearchParams({ q: q || '' })
  return request(`${path}?${query.toString()}`)
}

export function getAdminOverview() {
  return request('/api/admin/overview')
}

export function getAdminUsers(q) {
  return adminQuery('/api/admin/users', q)
}

export function setAdminUserStatus(userId, accountStatus) {
  return request(`/api/admin/users/${userId}/status`, {
    method: 'PUT',
    body: JSON.stringify({ account_status: accountStatus }),
  })
}

export function appointAdmin(userId) {
  return request(`/api/admin/users/${userId}/admin`, { method: 'POST' })
}

export function removeAdmin(userId) {
  return request(`/api/admin/users/${userId}/admin`, { method: 'DELETE' })
}

export function deleteAdminUser(userId) {
  return request(`/api/admin/users/${userId}`, { method: 'DELETE' })
}

export function getAdminPosts(q) {
  return adminQuery('/api/admin/posts', q)
}

export function deleteAdminPost(postId) {
  return request(`/api/admin/posts/${postId}`, { method: 'DELETE' })
}

export function getAdminProjects(q) {
  return adminQuery('/api/admin/projects', q)
}

export function deleteAdminProject(projectId) {
  return request(`/api/admin/projects/${projectId}`, { method: 'DELETE' })
}

export function getAdminComments(q) {
  return adminQuery('/api/admin/comments', q)
}

export function deleteAdminComment(kind, commentId) {
  return request(`/api/admin/comments/${kind}/${commentId}`, { method: 'DELETE' })
}

export function getAdminRequests(q) {
  return adminQuery('/api/admin/requests', q)
}

export function deleteAdminRequest(requestId) {
  return request(`/api/admin/requests/${requestId}`, { method: 'DELETE' })
}
