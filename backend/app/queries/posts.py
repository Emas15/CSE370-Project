"""
queries/posts.py = Member 2 — Feature 4 — Posts

RAW SQL.
Feed post = LinkedIn-style story:
title, ki banaisi, inspiration, kivabe solve korlam, project link, image.
Project thakle STORY row o create hoy (ER link). Alada story page nai.

Tables:
- POST
- USER
- PROJECT
- PROJECT_TECH_STACK
- STORY
- REACTS
- COMMENT
"""

# feed select. prothom %s = je user dekhche, tar reaction
_POST_SELECT = """
SELECT
  p.post_id, -- post id
  p.title, -- story title
  p.content, -- ki banaisi
  p.inspiration, -- inspiration
  p.solution, -- kivabe solve
  p.image_url, -- post er photo
  p.created_at, -- somoy
  p.user_id, -- author id
  u.full_name, -- author naam
  u.avatar_url, -- author photo
  p.project_id, -- linked project
  proj.title AS project_title,
  (
    SELECT GROUP_CONCAT(t.tech_stack ORDER BY t.tech_stack SEPARATOR ', ')
    FROM PROJECT_TECH_STACK t
    WHERE t.project_id = p.project_id
  ) AS project_tech, -- project er tech chips
  p.story_id, -- ER story link
  s.title AS story_title,
  (
    SELECT r.reaction_type
    FROM REACTS r
    WHERE r.post_id = p.post_id AND r.user_id = %s
  ) AS my_reaction, -- amar reaction
  (
    SELECT COUNT(*)
    FROM REACTS r
    WHERE r.post_id = p.post_id
  ) AS reaction_count,
  (
    SELECT COUNT(*)
    FROM COMMENT c
    WHERE c.post_id = p.post_id
  ) AS comment_count
FROM POST p
JOIN USER u ON u.user_id = p.user_id AND u.account_status = 'active'
LEFT JOIN PROJECT proj ON proj.project_id = p.project_id
LEFT JOIN STORY s ON s.story_id = p.story_id
"""

LIST_RECENT_POSTS = _POST_SELECT + """
ORDER BY p.created_at DESC, p.post_id DESC;
"""

# %s = viewer reaction, %s = follower id
LIST_FOLLOWING_POSTS = _POST_SELECT + """
WHERE p.user_id IN (
  SELECT following_id
  FROM FOLLOWS
  WHERE follower_id = %s
)
ORDER BY p.created_at DESC, p.post_id DESC;
"""

# %s = viewer, %s = author
LIST_USER_POSTS = _POST_SELECT + """
WHERE p.user_id = %s
ORDER BY p.created_at DESC, p.post_id DESC;
"""

# %s = viewer, %s = post_id
GET_POST = _POST_SELECT + """
WHERE p.post_id = %s;
"""

GET_PROJECT = """
SELECT project_id, title, user_id
FROM PROJECT
WHERE project_id = %s;
"""

# %s = title, content, inspiration, solution, image_url, user_id, project_id, story_id
CREATE_POST = """
INSERT INTO POST (title, content, inspiration, solution, image_url, user_id, project_id, story_id)
VALUES (%s, %s, %s, %s, %s, %s, %s, %s);
"""

# %s = title, content, inspiration, solution, image_url, project_id, story_id, post_id
UPDATE_POST = """
UPDATE POST
SET title = %s,
    content = %s,
    inspiration = %s,
    solution = %s,
    image_url = %s,
    project_id = %s,
    story_id = %s
WHERE post_id = %s;
"""

DELETE_POST = """
DELETE FROM POST
WHERE post_id = %s;
"""

LIST_PROJECTS = """
SELECT p.project_id, p.title, p.user_id
FROM PROJECT p
JOIN USER u ON u.user_id = p.user_id AND u.account_status = 'active'
ORDER BY p.title;
"""
