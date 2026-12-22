"""
queries/requests.py = Feature 7 help board

Feed er build-story na.
Ekhon kauke skill dorkar, ba ekta project e contribution dorkar,
sheta matcher page e request hisebe thake.

Tables:
- COLLAB_REQUEST
- COLLAB_REQUEST_SKILL
- COLLAB_COMMENT
- USER
- PROJECT
- SKILL
"""

LIST_REQUESTS = """
SELECT
  r.request_id,
  r.title,
  r.details,
  r.kind, -- study / plan / project
  r.created_at,
  r.user_id,
  r.project_id,
  u.full_name,
  u.avatar_url,
  p.title AS project_title
FROM COLLAB_REQUEST r
JOIN USER u ON u.user_id = r.user_id AND u.account_status = 'active'
LEFT JOIN PROJECT p ON p.project_id = r.project_id
ORDER BY r.created_at DESC, r.request_id DESC;
"""

LIST_SKILLS = """
SELECT s.skill_id, s.skill_name
FROM COLLAB_REQUEST_SKILL rs
JOIN SKILL s ON s.skill_id = rs.skill_id
WHERE rs.request_id = %s
ORDER BY s.skill_name;
"""

LIST_COMMENTS = """
SELECT
  c.comment_id,
  c.content,
  c.created_at,
  c.user_id,
  u.full_name,
  u.avatar_url -- profile photo, na thakle null
FROM COLLAB_COMMENT c
JOIN USER u ON u.user_id = c.user_id AND u.account_status = 'active'
WHERE c.request_id = %s
ORDER BY c.created_at ASC, c.comment_id ASC;
"""

INSERT_REQUEST = """
INSERT INTO COLLAB_REQUEST (title, details, kind, user_id, project_id)
VALUES (%s, %s, %s, %s, %s);
"""

# study request: oi skill e Beginner, point beshi = upore
# %s = request_id, request_id (author bad)
LIST_BEGINNERS = """
SELECT
  u.user_id,
  u.full_name,
  u.bio,
  u.avatar_url,
  GROUP_CONCAT(DISTINCT s.skill_name ORDER BY s.skill_name SEPARATOR ', ') AS matched_skills,
  CAST((
    SELECT COALESCE(SUM(ph.points), 0)
    FROM POINT_HISTORY ph
    WHERE ph.user_id = u.user_id
  ) AS SIGNED) AS total_points
FROM COLLAB_REQUEST_SKILL rs
JOIN USER_SKILL us
  ON us.skill_id = rs.skill_id
 AND us.proficiency_level = 'Beginner'
JOIN USER u ON u.user_id = us.user_id AND u.account_status = 'active'
JOIN SKILL s ON s.skill_id = us.skill_id
WHERE rs.request_id = %s
  AND u.user_id <> (
    SELECT user_id FROM COLLAB_REQUEST WHERE request_id = %s
  )
GROUP BY u.user_id, u.full_name, u.bio, u.avatar_url
ORDER BY total_points DESC, u.full_name ASC;
"""

INSERT_SKILL = """
INSERT INTO COLLAB_REQUEST_SKILL (request_id, skill_id)
VALUES (%s, %s);
"""

INSERT_COMMENT = """
INSERT INTO COLLAB_COMMENT (content, request_id, user_id)
VALUES (%s, %s, %s);
"""

GET_COMMENT = """
SELECT comment_id, user_id, request_id
FROM COLLAB_COMMENT
WHERE comment_id = %s AND request_id = %s;
"""

UPDATE_COMMENT = """
UPDATE COLLAB_COMMENT
SET content = %s
WHERE comment_id = %s AND user_id = %s;
"""

DELETE_COMMENT = """
DELETE FROM COLLAB_COMMENT
WHERE comment_id = %s AND user_id = %s;
"""

GET_REQUEST = """
SELECT request_id, user_id, kind, title, details, project_id
FROM COLLAB_REQUEST
WHERE request_id = %s;
"""

# edit e point barbe na. kind thake plan.
UPDATE_REQUEST = """
UPDATE COLLAB_REQUEST
SET title = %s, details = %s, project_id = %s
WHERE request_id = %s AND user_id = %s;
"""

# skill list replace: age purono gula muche, pore notun gula
DELETE_REQUEST_SKILLS = """
DELETE FROM COLLAB_REQUEST_SKILL
WHERE request_id = %s;
"""

# delete e point kombe na. comment + skill cascade.
DELETE_REQUEST = """
DELETE FROM COLLAB_REQUEST
WHERE request_id = %s AND user_id = %s;
"""
