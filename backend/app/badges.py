"""
badges.py = point theke badge

Feature 8 er SUM(POINT_HISTORY.points) theke ber hoy.
Alada table nai. edit/delete e point bodlay na, badge-o bodlay na.
"""

# kom point theke beshi. total shamne gele unlock.
LADDER = [
    {
        "id": "spark",
        "name": "Spark",
        "points": 5,
        "how": "About one post (5 points), or a few reactions and a comment.",
    },
    {
        "id": "brew",
        "name": "Brew",
        "points": 15,
        "how": "About one project (10) plus a skill (2) or a comment (2).",
    },
    {
        "id": "roast",
        "name": "Roast",
        "points": 30,
        "how": "A steady mix of projects, posts, and comments.",
    },
    {
        "id": "barista",
        "name": "Barista",
        "points": 50,
        "how": "Regular building: projects (10), stories (8), and posts (5).",
    },
    {
        "id": "estate",
        "name": "Estate",
        "points": 80,
        "how": "A long run of the same actions. Nothing extra is awarded for edits.",
    },
]


def catalog():
    # leaderboard guide. copy, jate route mutate na kore
    return [dict(item) for item in LADDER]


def for_total(total):
    # koyta badge unlock, porer ta koto point e
    score = int(total or 0)
    earned = [dict(item) for item in LADDER if score >= item["points"]]
    nxt = next((dict(item) for item in LADDER if score < item["points"]), None)
    return {"badges": earned, "next_badge": nxt}


def attach(row):
    # SQL row e badge list boshay. total int kore dei
    info = for_total(row.get("total_points"))
    row["total_points"] = int(row.get("total_points") or 0)
    row["badges"] = info["badges"]
    row["next_badge"] = info["next_badge"]
    return row
