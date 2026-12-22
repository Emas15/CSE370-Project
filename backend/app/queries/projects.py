"""
queries/projects.py = Member 1 — Feature 2 — Project Showcase

RAW SQL.
Developer nijer portfolio project create / edit / delete kore.
Tech stack alada table PROJECT_TECH_STACK e thake (multivalued).

Tables:
- PROJECT
- PROJECT_TECH_STACK
- USER
"""

# sob project, matcher dropdown o eta use kore
LIST_PROJECTS = """
SELECT
  p.project_id, -- project id
  p.title, -- naam
  p.description, -- description
  p.github_link, -- github
  p.demo_link, -- live demo
  p.image_url, -- cover photo
  p.status, -- Planned / In Progress / Completed
  p.created_at, -- kobe banano
  p.user_id, -- owner id
  u.full_name AS owner_name, -- owner er naam
  u.avatar_url AS owner_avatar -- owner er photo
FROM PROJECT p
JOIN USER u ON u.user_id = p.user_id AND u.account_status = 'active'
ORDER BY p.created_at DESC, p.project_id DESC;
"""

# ek user er project list (profile)
# %s = user_id
LIST_USER_PROJECTS = """
SELECT
  p.project_id,
  p.title,
  p.description,
  p.github_link,
  p.demo_link,
  p.image_url,
  p.status,
  p.created_at,
  p.user_id,
  u.full_name AS owner_name,
  u.avatar_url AS owner_avatar
FROM PROJECT p
JOIN USER u ON u.user_id = p.user_id AND u.account_status = 'active'
WHERE p.user_id = %s
ORDER BY p.created_at DESC, p.project_id DESC;
"""

# ekta project
# %s = project_id
GET_PROJECT = """
SELECT
  p.project_id,
  p.title,
  p.description,
  p.github_link,
  p.demo_link,
  p.image_url,
  p.status,
  p.created_at,
  p.user_id,
  u.full_name AS owner_name,
  u.avatar_url AS owner_avatar
FROM PROJECT p
JOIN USER u ON u.user_id = p.user_id AND u.account_status = 'active'
WHERE p.project_id = %s;
"""

# notun project
# %s = title, description, github_link, demo_link, image_url, status, user_id
INSERT_PROJECT = """
INSERT INTO PROJECT (title, description, github_link, demo_link, image_url, status, user_id)
VALUES (%s, %s, %s, %s, %s, %s, %s);
"""

# project edit
# %s = title, description, github_link, demo_link, image_url, status, project_id
UPDATE_PROJECT = """
UPDATE PROJECT
SET title = %s,
    description = %s,
    github_link = %s,
    demo_link = %s,
    image_url = %s,
    status = %s
WHERE project_id = %s;
"""

# project delete (tech stack FK cascade e jabe)
# %s = project_id
DELETE_PROJECT = """
DELETE FROM PROJECT
WHERE project_id = %s;
"""

# ei project er tech stack list
# %s = project_id
LIST_TECH = """
SELECT tech_stack
FROM PROJECT_TECH_STACK
WHERE project_id = %s
ORDER BY tech_stack;
"""

# purono tech stack muche notun gulo boshabe
# %s = project_id
DELETE_TECH = """
DELETE FROM PROJECT_TECH_STACK
WHERE project_id = %s;
"""

# ekta tech naam
# %s = project_id, tech_stack
INSERT_TECH = """
INSERT INTO PROJECT_TECH_STACK (project_id, tech_stack)
VALUES (%s, %s);
"""
