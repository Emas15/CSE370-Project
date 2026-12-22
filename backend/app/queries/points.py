"""
queries/points.py = Member 3 — Feature 8 — Gamification & Leaderboard

RAW SQL.
POINT_HISTORY te row jog hoy (points_helper).
Total = SUM(points). Alada total table nai.

Tables:
- USER
- POINT_HISTORY
"""

# sobar total, beshi point age
LEADERBOARD = """
SELECT
  u.user_id,
  u.full_name,
  u.bio,
  CAST(COALESCE(SUM(ph.points), 0) AS SIGNED) AS total_points -- NULL hole 0
FROM USER u
LEFT JOIN POINT_HISTORY ph ON ph.user_id = u.user_id
WHERE u.account_status = 'active'
GROUP BY u.user_id, u.full_name, u.bio
ORDER BY total_points DESC, u.full_name ASC;
"""

# amar breakdown, notun age
# %s = user_id
MY_HISTORY = """
SELECT
  history_no, -- weak entity er partial key
  points, -- koto point
  reason, -- keno
  earned_at -- kobe
FROM POINT_HISTORY
WHERE user_id = %s
ORDER BY earned_at DESC, history_no DESC;
"""
