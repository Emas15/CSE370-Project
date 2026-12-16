"""
points_helper.py = shared point writer

Eta nijer feature na.
Member 3 Feature 8 (Leaderboard) er table e
onno feature gulo point likhe.

Point rule (create e ekbar, edit e na, delete e kombe na):
- skill add = 2
- project create = 10
- story create = 8
- post create = 5
- comment = 2
- follow = 1
- react = 1
"""


def award_points(cursor, user_id: int, points: int, reason: str):
    # ei user er last history_no + 1 = notun partial key
    cursor.execute(
        """
        SELECT COALESCE(MAX(history_no), 0) + 1 AS next_no
        FROM POINT_HISTORY
        WHERE user_id = %s
        """,
        (user_id,),
    )
    next_no = cursor.fetchone()["next_no"]
    # weak entity POINT_HISTORY e ekta row
    cursor.execute(
        """
        INSERT INTO POINT_HISTORY (user_id, history_no, points, reason)
        VALUES (%s, %s, %s, %s)
        """,
        (user_id, next_no, points, reason),
    )
