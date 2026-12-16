"""
queries/skills.py = Member 1 — Feature 1 — Skill Portfolio

RAW SQL.

Important:
- Ekhane normal SQL-i ache
- Sudhu Python string er vitore rakha
- %s mane placeholder (pore value boshbe)

Tables:
- USER
- SKILL
- USER_SKILL   (M:N junction + proficiency_level)
"""

# Dropdown er jonno sob skill
# %s nai, karon kono input dorkar nai
LIST_ALL_SKILLS = """
SELECT skill_id, skill_name, category
FROM SKILL
ORDER BY skill_name;
"""

# Ek user er skills + proficiency
# JOIN: USER_SKILL e id thake, naam SKILL table e
# %s = user_id
LIST_USER_SKILLS = """
SELECT
  s.skill_id,
  s.skill_name,
  s.category,
  us.proficiency_level
FROM USER_SKILL us
JOIN SKILL s ON s.skill_id = us.skill_id
WHERE us.user_id = %s
ORDER BY s.skill_name;
"""

# User ase kina check
# %s = user_id
GET_USER = """
SELECT user_id, full_name
FROM USER
WHERE user_id = %s;
"""

# skill_id diye skill khujho
# %s = skill_id
GET_SKILL = """
SELECT skill_id, skill_name
FROM SKILL
WHERE skill_id = %s;
"""

# naam diye skill khujho (case ignore)
# %s = skill_name
GET_SKILL_BY_NAME = """
SELECT skill_id, skill_name
FROM SKILL
WHERE LOWER(skill_name) = LOWER(%s);
"""

# Notun skill catalog e add
# %s, %s = skill_name, category
CREATE_SKILL = """
INSERT INTO SKILL (skill_name, category)
VALUES (%s, %s);
"""

# Ei user er kache ei skill age ache kina
# %s, %s = user_id, skill_id
GET_USER_SKILL = """
SELECT user_id, skill_id, proficiency_level
FROM USER_SKILL
WHERE user_id = %s AND skill_id = %s;
"""

# Profile e skill add
# %s, %s, %s = user_id, skill_id, proficiency_level
ADD_USER_SKILL = """
INSERT INTO USER_SKILL (user_id, skill_id, proficiency_level)
VALUES (%s, %s, %s);
"""

# Sudhu proficiency change
# %s, %s, %s = new_level, user_id, skill_id
UPDATE_USER_SKILL = """
UPDATE USER_SKILL
SET proficiency_level = %s
WHERE user_id = %s AND skill_id = %s;
"""

# Profile theke skill remove
# %s, %s = user_id, skill_id
DELETE_USER_SKILL = """
DELETE FROM USER_SKILL
WHERE user_id = %s AND skill_id = %s;
"""
