"""
queries/project_social.py = project reaction + comment

Post er REACTS / COMMENT theke alada.
Ek user ek project e ekta reaction.

Tables:
- PROJECT_REACTS
- PROJECT_COMMENT
- USER
- PROJECT
"""

# amar reaction
# %s = user_id, project_id
GET_MY_REACTION = """
SELECT user_id, project_id, reaction_type
FROM PROJECT_REACTS
WHERE user_id = %s AND project_id = %s;
"""

# type onujayi count
# %s = project_id
COUNT_BY_TYPE = """
SELECT reaction_type, COUNT(*) AS cnt
FROM PROJECT_REACTS
WHERE project_id = %s
GROUP BY reaction_type;
"""

ADD_REACTION = """
INSERT INTO PROJECT_REACTS (user_id, project_id, reaction_type)
VALUES (%s, %s, %s);
"""

UPDATE_REACTION = """
UPDATE PROJECT_REACTS
SET reaction_type = %s
WHERE user_id = %s AND project_id = %s;
"""

DELETE_REACTION = """
DELETE FROM PROJECT_REACTS
WHERE user_id = %s AND project_id = %s;
"""

# comment thread, purono age
LIST_COMMENTS = """
SELECT
  c.comment_id,
  c.content,
  c.created_at,
  c.project_id,
  c.user_id,
  u.full_name,
  u.avatar_url -- profile photo, na thakle null
FROM PROJECT_COMMENT c
JOIN USER u ON u.user_id = c.user_id AND u.account_status = 'active'
WHERE c.project_id = %s
ORDER BY c.created_at ASC, c.comment_id ASC;
"""

ADD_COMMENT = """
INSERT INTO PROJECT_COMMENT (content, project_id, user_id)
VALUES (%s, %s, %s);
"""

GET_COMMENT = """
SELECT comment_id, user_id, project_id
FROM PROJECT_COMMENT
WHERE comment_id = %s AND project_id = %s;
"""

UPDATE_COMMENT = """
UPDATE PROJECT_COMMENT
SET content = %s
WHERE comment_id = %s AND user_id = %s;
"""

DELETE_COMMENT = """
DELETE FROM PROJECT_COMMENT
WHERE comment_id = %s AND user_id = %s;
"""
