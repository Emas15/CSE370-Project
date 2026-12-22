"""
queries/search.py = Member 1 — Feature 3 — Developer Search

RAW SQL.
Ekta search box e naam, skill, ba project tech stack diye developer khuje.

Tables:
- USER
- DEVELOPER
- USER_SKILL
- SKILL
- PROJECT
- PROJECT_TECH_STACK
"""

# skill naam gulo ek string e, card e dekhate
SKILL_NAMES = """
(
  SELECT GROUP_CONCAT(s.skill_name ORDER BY s.skill_name SEPARATOR ', ')
  FROM USER_SKILL us
  JOIN SKILL s ON s.skill_id = us.skill_id
  WHERE us.user_id = u.user_id
) AS skill_names
"""

# q faka hole sob developer
LIST_DEVELOPERS = f"""
SELECT
  u.user_id, -- id
  u.full_name, -- naam
  u.bio, -- bio
  u.github_url, -- github
  u.avatar_url, -- profile photo
  d.experience_level, -- experience, UI te ar dekhai na
  d.availability_status, -- available kina
  CAST((
    SELECT COALESCE(SUM(ph.points), 0)
    FROM POINT_HISTORY ph
    WHERE ph.user_id = u.user_id
  ) AS SIGNED) AS total_points, -- badge er jonno, leaderboard er same SUM
  {SKILL_NAMES}
FROM USER u
LEFT JOIN DEVELOPER d ON d.user_id = u.user_id
WHERE u.account_status = 'active'
ORDER BY u.full_name;
"""

# %s teen bar = same LIKE pattern (naam, skill, tech)
# IN subquery: skill mile, ba tech stack mile
SEARCH_DEVELOPERS = f"""
SELECT
  u.user_id,
  u.full_name,
  u.bio,
  u.github_url,
  u.avatar_url,
  d.experience_level,
  d.availability_status,
  CAST((
    SELECT COALESCE(SUM(ph.points), 0)
    FROM POINT_HISTORY ph
    WHERE ph.user_id = u.user_id
  ) AS SIGNED) AS total_points,
  {SKILL_NAMES}
FROM USER u
LEFT JOIN DEVELOPER d ON d.user_id = u.user_id
WHERE u.account_status = 'active'
  AND (
    u.full_name LIKE %s
   OR u.user_id IN (
        SELECT us.user_id
        FROM USER_SKILL us
        JOIN SKILL s ON s.skill_id = us.skill_id
        WHERE s.skill_name LIKE %s
      )
   OR u.user_id IN (
        SELECT p.user_id
        FROM PROJECT p
        JOIN PROJECT_TECH_STACK t ON t.project_id = p.project_id
        WHERE t.tech_stack LIKE %s
      )
  )
ORDER BY u.full_name;
"""
