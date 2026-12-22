"""
queries/auth.py = login/signup RAW SQL

Eta kono member er numbered feature na.
USER + DEVELOPER te account thake.
"""

# email diye user + password hash + developer info
# %s = email
GET_USER_BY_EMAIL = """
SELECT
  u.user_id, -- id
  u.full_name, -- naam
  u.email, -- login email
  u.password_hash, -- hash, plain password na
  u.bio, -- short bio
  u.github_url, -- github link
  u.linkedin_url, -- linkedin link
  u.facebook_url, -- facebook link
  u.avatar_url, -- profile photo path
  d.experience_level, -- Junior / Mid ...
  d.availability_status, -- Available / Open to collaborate
  u.account_status, -- active / disabled
  a.admin_level -- ADMIN row thakle admin
FROM USER u
LEFT JOIN DEVELOPER d ON d.user_id = u.user_id
LEFT JOIN ADMIN a ON a.user_id = u.user_id
WHERE u.email = %s;
"""

# id diye same public profile (password chara route e pathano hoy)
# %s = user_id
GET_USER_BY_ID = """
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
  a.admin_level
FROM USER u
LEFT JOIN DEVELOPER d ON d.user_id = u.user_id
LEFT JOIN ADMIN a ON a.user_id = u.user_id
WHERE u.user_id = %s;
"""

# notun account
# %s = full_name, email, password_hash, bio, github, linkedin, facebook
INSERT_USER = """
INSERT INTO USER (full_name, email, password_hash, bio, github_url, linkedin_url, facebook_url)
VALUES (%s, %s, %s, %s, %s, %s, %s);
"""

# prottek user ke developer subclass e dhukaw
# %s = user_id, experience_level, availability_status
INSERT_DEVELOPER = """
INSERT INTO DEVELOPER (user_id, experience_level, availability_status)
VALUES (%s, %s, %s);
"""
