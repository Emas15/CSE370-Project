"""
queries/matcher.py = Feature 7 (Member 3) RAW SQL

Feature: Skill-Based Collaborator Matcher

Idea:
1. Project er required skills PROJECT_SKILL e thake
2. User er skills USER_SKILL e thake
3. Same skill_id JOIN kore overlap count kori = match_score
4. Score beshi = better collaborator

Tables:
- PROJECT
- PROJECT_SKILL
- USER_SKILL
- SKILL
- USER
"""

# Sob project list (dropdown er jonno)
LIST_PROJECTS = """
SELECT
  p.project_id,
  p.title,
  p.description,
  p.status,
  p.user_id,
  u.full_name AS owner_name
FROM PROJECT p
JOIN USER u ON u.user_id = p.user_id AND u.account_status = 'active'
ORDER BY p.title;
"""

# Ek project er required skills
# %s = project_id
LIST_PROJECT_SKILLS = """
SELECT
  s.skill_id,
  s.skill_name,
  s.category
FROM PROJECT_SKILL ps
JOIN SKILL s ON s.skill_id = ps.skill_id
WHERE ps.project_id = %s
ORDER BY s.skill_name;
"""

# Project ase kina
# %s = project_id
GET_PROJECT = """
SELECT
  p.project_id,
  p.title,
  p.description,
  p.status,
  p.user_id,
  u.full_name AS owner_name
FROM PROJECT p
JOIN USER u ON u.user_id = p.user_id AND u.account_status = 'active'
WHERE p.project_id = %s;
"""

# Skill catalog (required skill add korte)
LIST_ALL_SKILLS = """
SELECT skill_id, skill_name, category
FROM SKILL
ORDER BY category, skill_name;
"""

# Ei project e ei skill age required kina
# %s, %s = project_id, skill_id
GET_PROJECT_SKILL = """
SELECT project_id, skill_id
FROM PROJECT_SKILL
WHERE project_id = %s AND skill_id = %s;
"""

# Required skill save (feature step 1)
# %s, %s = project_id, skill_id
ADD_PROJECT_SKILL = """
INSERT INTO PROJECT_SKILL (project_id, skill_id)
VALUES (%s, %s);
"""

# Required skill remove
# %s, %s = project_id, skill_id
DELETE_PROJECT_SKILL = """
DELETE FROM PROJECT_SKILL
WHERE project_id = %s AND skill_id = %s;
"""

# MAIN MATCHER QUERY (feature steps 2, 3, 4)
# %s = project_id (twice: once for join filter, once to exclude owner)
#
# Kaaj:
# - PROJECT_SKILL + USER_SKILL same skill_id te JOIN
# - COUNT(*) = match_score
# - GROUP BY user
# - ORDER BY score DESC
# - project owner ke bad dao (nije nije match na)
MATCH_COLLABORATORS = """
SELECT
  u.user_id, -- collaborator id
  u.full_name, -- naam
  u.bio, -- bio
  u.avatar_url, -- profile photo
  COUNT(*) AS match_score, -- koto ta skill mileche
  GROUP_CONCAT(s.skill_name ORDER BY s.skill_name SEPARATOR ', ') AS matched_skills -- mil skill er naam
FROM PROJECT_SKILL ps -- project er required skills
JOIN USER_SKILL us
  ON us.skill_id = ps.skill_id -- same skill_id mane overlap
JOIN USER u
  ON u.user_id = us.user_id AND u.account_status = 'active' -- oi skill wala user
JOIN SKILL s
  ON s.skill_id = us.skill_id -- skill er naam
WHERE ps.project_id = %s -- ei project
  AND u.user_id <> (
    SELECT user_id FROM PROJECT WHERE project_id = %s
  ) -- <> mane not equal, owner bad
GROUP BY u.user_id, u.full_name, u.bio, u.avatar_url -- ek user = ek row
ORDER BY match_score DESC, u.full_name ASC -- beshi score age
"""

# hackathon skill matcher
# /*SKILLS*/ = %s, %s, ... (router boshay)
# %s seshe = current user, nijeke bad
# project chara: user je skill gula pick kore, oigular overlap
MATCH_HACKATHON = """
SELECT
  u.user_id,
  u.full_name,
  u.bio,
  u.avatar_url,
  COUNT(*) AS match_score, -- koto ta dorkar skill milche
  GROUP_CONCAT(
    CONCAT(s.skill_name, '|', us.proficiency_level)
    ORDER BY s.skill_name
    SEPARATOR ', '
  ) AS matched_skills
FROM USER_SKILL us
JOIN USER u ON u.user_id = us.user_id AND u.account_status = 'active'
JOIN SKILL s ON s.skill_id = us.skill_id
WHERE us.skill_id IN (/*SKILLS*/)
  AND u.user_id <> %s
GROUP BY u.user_id, u.full_name, u.bio, u.avatar_url
ORDER BY match_score DESC, u.full_name ASC;
"""
