"""
queries/analytics.py = Member 3 — Feature 9 — Engagement Analytics

RAW SQL aggregation.
Amar post, paoa reaction, paoa comment, follower, following, story.

Tables:
- POST
- REACTS
- COMMENT
- FOLLOWS
- STORY
"""

# %s 6 bar = same user_id
MY_COUNTS = """
SELECT
  (SELECT COUNT(*) FROM POST WHERE user_id = %s) AS post_count,
  (
    SELECT COUNT(*)
    FROM REACTS r
    JOIN POST p ON p.post_id = r.post_id
    WHERE p.user_id = %s
  ) AS reactions_received, -- amar post e onnojon react
  (
    SELECT COUNT(*)
    FROM COMMENT c
    JOIN POST p ON p.post_id = c.post_id
    WHERE p.user_id = %s
  ) AS comments_received,
  (
    SELECT COUNT(*)
    FROM FOLLOWS
    WHERE following_id = %s
  ) AS followers,
  (
    SELECT COUNT(*)
    FROM FOLLOWS
    WHERE follower_id = %s
  ) AS following_count,
  (SELECT COUNT(*) FROM STORY WHERE user_id = %s) AS story_count;
"""

# amar post gulo, reaction beshi age
# %s = user_id
TOP_POSTS = """
SELECT
  p.post_id,
  p.content,
  p.created_at,
  COUNT(r.user_id) AS reaction_count -- LEFT JOIN tai 0 o hote pare
FROM POST p
LEFT JOIN REACTS r ON r.post_id = p.post_id
WHERE p.user_id = %s
GROUP BY p.post_id, p.content, p.created_at
ORDER BY reaction_count DESC, p.created_at DESC
LIMIT 5;
"""

# story activity
# %s = user_id
MY_STORIES = """
SELECT story_id, title, created_at, project_id
FROM STORY
WHERE user_id = %s
ORDER BY created_at DESC;
"""
