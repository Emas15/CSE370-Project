"""
queries/stories.py = story helper (10th feature na)

Member 2 Feature 4 post er optional story link.
Member 3 Feature 9 analytics e story count.
Tai story create/edit/delete thakbe, kintu eta alada numbered feature na.

Tables:
- STORY
- PROJECT
- USER
"""

LIST_STORIES = """
SELECT
  s.story_id,
  s.title,
  s.created_at,
  s.updated_at,
  s.project_id,
  p.title AS project_title,
  s.user_id,
  u.full_name
FROM STORY s
JOIN PROJECT p ON p.project_id = s.project_id
JOIN USER u ON u.user_id = s.user_id AND u.account_status = 'active'
ORDER BY s.created_at DESC;
"""

# %s = user_id
LIST_USER_STORIES = """
SELECT
  s.story_id,
  s.title,
  s.created_at,
  s.updated_at,
  s.project_id,
  p.title AS project_title,
  s.user_id,
  u.full_name
FROM STORY s
JOIN PROJECT p ON p.project_id = s.project_id
JOIN USER u ON u.user_id = s.user_id AND u.account_status = 'active'
WHERE s.user_id = %s
ORDER BY s.created_at DESC;
"""

GET_STORY = """
SELECT
  s.story_id,
  s.title,
  s.created_at,
  s.updated_at,
  s.project_id,
  p.title AS project_title,
  s.user_id,
  u.full_name
FROM STORY s
JOIN PROJECT p ON p.project_id = s.project_id
JOIN USER u ON u.user_id = s.user_id
WHERE s.story_id = %s;
"""

# project owner ke story likhte parbe
GET_PROJECT_OWNER = """
SELECT project_id, user_id, title
FROM PROJECT
WHERE project_id = %s;
"""

INSERT_STORY = """
INSERT INTO STORY (title, project_id, user_id)
VALUES (%s, %s, %s);
"""

UPDATE_STORY = """
UPDATE STORY
SET title = %s,
    project_id = %s
WHERE story_id = %s;
"""

DELETE_STORY = """
DELETE FROM STORY
WHERE story_id = %s;
"""
