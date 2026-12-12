"""
queries/posts.py = Feature 4 (Member 2) er RAW SQL

Feature: Posts
- create / edit / delete feed posts
- optional link to PROJECT or STORY
- recent feed browse

Tables:
- POST
- USER        (ke likhse)
- PROJECT     (optional refers_proj)
- STORY       (optional refers_story)

%s = placeholder, pore Python value boshe
"""

# Recent feed: notun post age
# JOIN diye author name + optional project/story title ano
LIST_RECENT_POSTS = """
SELECT
  p.post_id,
  p.content,
  p.created_at,
  p.user_id,
  u.full_name,
  p.project_id,
  proj.title AS project_title,
  p.story_id,
  s.title AS story_title
FROM POST p
JOIN USER u ON u.user_id = p.user_id
LEFT JOIN PROJECT proj ON proj.project_id = p.project_id
LEFT JOIN STORY s ON s.story_id = p.story_id
ORDER BY p.created_at DESC, p.post_id DESC;
"""

# Ekta post detail
# %s = post_id
GET_POST = """
SELECT
  p.post_id,
  p.content,
  p.created_at,
  p.user_id,
  u.full_name,
  p.project_id,
  proj.title AS project_title,
  p.story_id,
  s.title AS story_title
FROM POST p
JOIN USER u ON u.user_id = p.user_id
LEFT JOIN PROJECT proj ON proj.project_id = p.project_id
LEFT JOIN STORY s ON s.story_id = p.story_id
WHERE p.post_id = %s;
"""

# User ase kina
# %s = user_id
GET_USER = """
SELECT user_id, full_name
FROM USER
WHERE user_id = %s;
"""

# Optional project link valid kina
# %s = project_id
GET_PROJECT = """
SELECT project_id, title
FROM PROJECT
WHERE project_id = %s;
"""

# Optional story link valid kina
# %s = story_id
GET_STORY = """
SELECT story_id, title
FROM STORY
WHERE story_id = %s;
"""

# Notun post create
# %s x4 = content, user_id, project_id, story_id
CREATE_POST = """
INSERT INTO POST (content, user_id, project_id, story_id)
VALUES (%s, %s, %s, %s);
"""

# Post edit (content + optional links)
# %s x4 = content, project_id, story_id, post_id
UPDATE_POST = """
UPDATE POST
SET content = %s,
    project_id = %s,
    story_id = %s
WHERE post_id = %s;
"""

# Post delete
# %s = post_id
DELETE_POST = """
DELETE FROM POST
WHERE post_id = %s;
"""

# Dropdown er jonno project list
LIST_PROJECTS = """
SELECT project_id, title
FROM PROJECT
ORDER BY title;
"""

# Dropdown er jonno story list
LIST_STORIES = """
SELECT story_id, title, project_id
FROM STORY
ORDER BY title;
"""
