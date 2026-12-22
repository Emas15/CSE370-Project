"""
queries/admin.py = admin dashboard RAW SQL

ADMIN table e row thakle ei query gulo cholbe.
Password hash ekhane select kora hoy na.
"""

OVERVIEW = """
SELECT
  (SELECT COUNT(*) FROM USER) AS user_count,
  (SELECT COUNT(*) FROM USER WHERE account_status = 'disabled') AS disabled_count,
  (SELECT COUNT(*) FROM ADMIN) AS admin_count,
  (SELECT COUNT(*) FROM POST) AS post_count,
  (SELECT COUNT(*) FROM PROJECT) AS project_count,
  (SELECT COUNT(*) FROM COMMENT) AS comment_count,
  (SELECT COUNT(*) FROM PROJECT_COMMENT) AS project_comment_count,
  (SELECT COUNT(*) FROM COLLAB_COMMENT) AS request_comment_count,
  (SELECT COUNT(*) FROM COLLAB_REQUEST) AS request_count;
"""

# %s = search text, same text abar
LIST_USERS = """
SELECT
  u.user_id,
  u.full_name,
  u.email,
  u.account_status,
  u.created_at,
  a.admin_level,
  a.appointed_at,
  (SELECT COUNT(*) FROM POST p WHERE p.user_id = u.user_id) AS post_count,
  (SELECT COUNT(*) FROM PROJECT pr WHERE pr.user_id = u.user_id) AS project_count
FROM USER u
LEFT JOIN ADMIN a ON a.user_id = u.user_id
WHERE %s = ''
   OR u.full_name LIKE %s
   OR u.email LIKE %s
ORDER BY u.created_at DESC, u.user_id DESC;
"""

GET_USER = """
SELECT
  u.user_id,
  u.full_name,
  u.email,
  u.account_status,
  a.admin_level
FROM USER u
LEFT JOIN ADMIN a ON a.user_id = u.user_id
WHERE u.user_id = %s;
"""

COUNT_ADMINS = """
SELECT COUNT(*) AS admin_count
FROM ADMIN;
"""

SET_STATUS = """
UPDATE USER
SET account_status = %s
WHERE user_id = %s;
"""

ADD_ADMIN = """
INSERT INTO ADMIN (user_id, admin_level)
VALUES (%s, %s);
"""

REMOVE_ADMIN = """
DELETE FROM ADMIN
WHERE user_id = %s;
"""

DELETE_USER = """
DELETE FROM USER
WHERE user_id = %s;
"""

# %s = search
LIST_POSTS = """
SELECT
  p.post_id,
  p.title,
  p.content,
  p.created_at,
  p.user_id,
  u.full_name,
  u.account_status
FROM POST p
JOIN USER u ON u.user_id = p.user_id
WHERE %s = ''
   OR p.title LIKE %s
   OR p.content LIKE %s
   OR u.full_name LIKE %s
ORDER BY p.created_at DESC, p.post_id DESC
LIMIT 100;
"""

GET_POST = """
SELECT post_id
FROM POST
WHERE post_id = %s;
"""

DELETE_POST = """
DELETE FROM POST
WHERE post_id = %s;
"""

LIST_PROJECTS = """
SELECT
  p.project_id,
  p.title,
  p.status,
  p.created_at,
  p.user_id,
  u.full_name,
  u.account_status
FROM PROJECT p
JOIN USER u ON u.user_id = p.user_id
WHERE %s = ''
   OR p.title LIKE %s
   OR u.full_name LIKE %s
ORDER BY p.created_at DESC, p.project_id DESC
LIMIT 100;
"""

GET_PROJECT = """
SELECT project_id
FROM PROJECT
WHERE project_id = %s;
"""

DELETE_PROJECT = """
DELETE FROM PROJECT
WHERE project_id = %s;
"""

LIST_COMMENTS = """
SELECT * FROM (
  SELECT
    'post' AS kind,
    c.comment_id,
    c.content,
    c.created_at,
    c.user_id,
    u.full_name,
    c.post_id AS parent_id,
    p.title AS parent_title
  FROM COMMENT c
  JOIN USER u ON u.user_id = c.user_id
  JOIN POST p ON p.post_id = c.post_id
  UNION ALL
  SELECT
    'project' AS kind,
    c.comment_id,
    c.content,
    c.created_at,
    c.user_id,
    u.full_name,
    c.project_id AS parent_id,
    pr.title AS parent_title
  FROM PROJECT_COMMENT c
  JOIN USER u ON u.user_id = c.user_id
  JOIN PROJECT pr ON pr.project_id = c.project_id
  UNION ALL
  SELECT
    'request' AS kind,
    c.comment_id,
    c.content,
    c.created_at,
    c.user_id,
    u.full_name,
    c.request_id AS parent_id,
    r.title AS parent_title
  FROM COLLAB_COMMENT c
  JOIN USER u ON u.user_id = c.user_id
  JOIN COLLAB_REQUEST r ON r.request_id = c.request_id
) comments
WHERE %s = ''
   OR content LIKE %s
   OR full_name LIKE %s
ORDER BY created_at DESC, comment_id DESC
LIMIT 100;
"""

DELETE_POST_COMMENT = """
DELETE FROM COMMENT
WHERE comment_id = %s;
"""

DELETE_PROJECT_COMMENT = """
DELETE FROM PROJECT_COMMENT
WHERE comment_id = %s;
"""

DELETE_REQUEST_COMMENT = """
DELETE FROM COLLAB_COMMENT
WHERE comment_id = %s;
"""

GET_POST_COMMENT = """
SELECT comment_id FROM COMMENT WHERE comment_id = %s;
"""

GET_PROJECT_COMMENT = """
SELECT comment_id FROM PROJECT_COMMENT WHERE comment_id = %s;
"""

GET_REQUEST_COMMENT = """
SELECT comment_id FROM COLLAB_COMMENT WHERE comment_id = %s;
"""

LIST_REQUESTS = """
SELECT
  r.request_id,
  r.title,
  r.details,
  r.kind,
  r.created_at,
  r.user_id,
  u.full_name,
  u.account_status
FROM COLLAB_REQUEST r
JOIN USER u ON u.user_id = r.user_id
WHERE %s = ''
   OR r.title LIKE %s
   OR r.details LIKE %s
   OR u.full_name LIKE %s
ORDER BY r.created_at DESC, r.request_id DESC
LIMIT 100;
"""

GET_REQUEST = """
SELECT request_id
FROM COLLAB_REQUEST
WHERE request_id = %s;
"""

DELETE_REQUEST = """
DELETE FROM COLLAB_REQUEST
WHERE request_id = %s;
"""
