"""
queries/reactions.py = Member 2 — Feature 5 — Reactions & Comments

RAW SQL.
Ek user ek post e ekta reaction (PRIMARY KEY user_id + post_id).
Comment alada row, thread hisebe dekhay.

Tables:
- REACTS
- COMMENT
- POST
- USER
"""

# post ache kina + owner
GET_POST = """
SELECT post_id, user_id
FROM POST
WHERE post_id = %s;
"""

# amar reaction
# %s = user_id, post_id
# kon type e koyta reaction
# %s = post_id
COUNT_BY_TYPE = """
SELECT reaction_type, COUNT(*) AS cnt
FROM REACTS
WHERE post_id = %s
GROUP BY reaction_type;
"""

GET_MY_REACTION = """
SELECT user_id, post_id, reaction_type
FROM REACTS
WHERE user_id = %s AND post_id = %s;
"""

# notun reaction
ADD_REACTION = """
INSERT INTO REACTS (user_id, post_id, reaction_type)
VALUES (%s, %s, %s);
"""

# reaction type bodlao (like theke love)
UPDATE_REACTION = """
UPDATE REACTS
SET reaction_type = %s
WHERE user_id = %s AND post_id = %s;
"""

# abar same button = reaction tule nao
DELETE_REACTION = """
DELETE FROM REACTS
WHERE user_id = %s AND post_id = %s;
"""

# ek post er comment thread, purono age
LIST_COMMENTS = """
SELECT
  c.comment_id, -- comment id
  c.content, -- text
  c.created_at, -- somoy
  c.post_id, -- kon post
  c.user_id, -- ke likhse
  u.full_name, -- likhok er naam
  u.avatar_url -- profile photo, na thakle null
FROM COMMENT c
JOIN USER u ON u.user_id = c.user_id AND u.account_status = 'active'
WHERE c.post_id = %s
ORDER BY c.created_at ASC, c.comment_id ASC;
"""

# notun comment
ADD_COMMENT = """
INSERT INTO COMMENT (content, post_id, user_id)
VALUES (%s, %s, %s);
"""

# nijer comment kina. %s = comment_id, post_id
GET_COMMENT = """
SELECT comment_id, user_id, post_id
FROM COMMENT
WHERE comment_id = %s AND post_id = %s;
"""

# edit e point barbe na
UPDATE_COMMENT = """
UPDATE COMMENT
SET content = %s
WHERE comment_id = %s AND user_id = %s;
"""

# delete e point kombe na
DELETE_COMMENT = """
DELETE FROM COMMENT
WHERE comment_id = %s AND user_id = %s;
"""
