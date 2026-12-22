"""
queries/follows.py = Member 2 — Feature 6 — Follow System

RAW SQL.
follow / unfollow, follower list, following list.
Nije ke follow kora jay na (DB CHECK o ache).

Tables:
- FOLLOWS
- USER
"""

# age theke follow kori kina
# %s = follower, following
GET_FOLLOW = """
SELECT follower_id, following_id
FROM FOLLOWS
WHERE follower_id = %s AND following_id = %s;
"""

ADD_FOLLOW = """
INSERT INTO FOLLOWS (follower_id, following_id)
VALUES (%s, %s);
"""

DELETE_FOLLOW = """
DELETE FROM FOLLOWS
WHERE follower_id = %s AND following_id = %s;
"""

# jar followers: je je amake follow kore
# %s = user_id (following_id)
LIST_FOLLOWERS = """
SELECT
  u.user_id,
  u.full_name,
  u.bio,
  f.since -- kobe theke follow
FROM FOLLOWS f
JOIN USER u ON u.user_id = f.follower_id AND u.account_status = 'active'
WHERE f.following_id = %s
ORDER BY f.since DESC;
"""

# ami jader follow kori
# %s = user_id (follower_id)
LIST_FOLLOWING = """
SELECT
  u.user_id,
  u.full_name,
  u.bio,
  f.since
FROM FOLLOWS f
JOIN USER u ON u.user_id = f.following_id AND u.account_status = 'active'
WHERE f.follower_id = %s
ORDER BY f.since DESC;
"""
