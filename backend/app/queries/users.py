"""
queries/users.py = profile header RAW SQL

Eta alada feature na.
Profile page e naam, bio, point, follower count dekhate ei query.
"""

# %s = user_id
GET_PROFILE = """
SELECT
  u.user_id,
  u.full_name,
  u.email,
  u.bio,
  u.github_url,
  u.linkedin_url,
  u.facebook_url,
  u.avatar_url,
  u.created_at,
  d.experience_level,
  d.availability_status,
  u.account_status,
  (
    SELECT COALESCE(SUM(points), 0)
    FROM POINT_HISTORY ph
    WHERE ph.user_id = u.user_id
  ) AS total_points, -- Feature 8 er total, ekhane sudhu dekhai
  (
    SELECT COUNT(*)
    FROM FOLLOWS f
    WHERE f.following_id = u.user_id
  ) AS followers, -- koyjon follow kore
  (
    SELECT COUNT(*)
    FROM FOLLOWS f
    WHERE f.follower_id = u.user_id
  ) AS following_count -- ei user koyjon ke follow kore
FROM USER u
LEFT JOIN DEVELOPER d ON d.user_id = u.user_id
WHERE u.user_id = %s;
"""

# profile photo path update
# %s = avatar_url, user_id
SET_AVATAR = """
UPDATE USER
SET avatar_url = %s
WHERE user_id = %s;
"""

# nijer bio ar social link. faka hole NULL
# %s = bio, github, linkedin, facebook, user_id
UPDATE_ABOUT = """
UPDATE USER
SET bio = %s,
    github_url = %s,
    linkedin_url = %s,
    facebook_url = %s
WHERE user_id = %s;
"""

# ami ki ei user ke follow kori
# %s = my id, their id
AM_I_FOLLOWING = """
SELECT follower_id
FROM FOLLOWS
WHERE follower_id = %s AND following_id = %s;
"""
