<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="frontend/public/logo-dark.png">
  <img src="frontend/public/logo.png" alt="devBook" width="360">
</picture>

### Show your work. Find people who match it.

A database-driven social platform where developers build a portfolio, share what they make,<br>
and find collaborators whose skills fit their next project.

[![React](https://img.shields.io/badge/React_19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-0F172A?style=for-the-badge&logo=tailwindcss&logoColor=38BDF8)](https://tailwindcss.com/)
[![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![Python](https://img.shields.io/badge/Python_3.12-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://www.python.org/)
[![MySQL](https://img.shields.io/badge/MySQL-4479A1?style=for-the-badge&logo=mysql&logoColor=white)](https://www.mysql.com/)
[![Railway](https://img.shields.io/badge/Railway-0B0D0E?style=for-the-badge&logo=railway&logoColor=white)](https://railway.com/)

**[Live Demo](https://frontend-production-77e741e0.up.railway.app)** &nbsp;·&nbsp;
**[API Docs](https://cse370-project-production.up.railway.app/docs)** &nbsp;·&nbsp;
**[Database Design](#-database-design)** &nbsp;·&nbsp;
**[Run Locally](#-getting-started)**

<br>

<img src="docs/screenshots/landing.png" alt="devBook landing page" width="100%">

</div>

<br>

## 📑 Table of Contents

- [Overview](#-overview)
- [Features](#-features)
- [Screenshots](#-screenshots)
- [Architecture](#-architecture)
- [Database Design](#-database-design)
- [How the Core Features Work](#-how-the-core-features-work)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
- [API Reference](#-api-reference)
- [Deployment](#-deployment)
- [Security](#-security)

<br>

## 🔭 Overview

Developers finish projects all the time, but the work usually stays buried in a repository or a group chat. It is hard to present it well, to see what others are building, and to find teammates with the right skills.

**devBook** puts all of that in one place:

| | |
|---|---|
| 🧰 **Portfolio** | Skills with proficiency levels and a showcase of projects with links, cover images and tech stack. |
| 📰 **Community** | A feed of build stories (what was built, the inspiration, how it was solved) with reactions, comments and follows. |
| 🤝 **Matching** | A skill-overlap engine that ranks the best collaborators for a project or a hackathon team. |
| 🏆 **Motivation** | Points for every contribution, unlockable badges and a live leaderboard. |

Every feature is powered by a relational database and **hand-written SQL**. There is no ORM: joins, subqueries, aggregates and rankings are written directly in SQL and executed through parameterized queries.

<br>

## ✨ Features

Nine core features, grouped into three modules.

<table>
  <tr>
    <th width="33%">🧰 Portfolio</th>
    <th width="33%">📰 Community</th>
    <th width="33%">🤝 Discovery &amp; Growth</th>
  </tr>
  <tr valign="top">
    <td>
      <b>Skill Portfolio</b><br>
      Add, update and remove skills with a proficiency level. New skills join a shared catalog.
      <br><br>
      <b>Project Showcase</b><br>
      Publish projects with description, GitHub and demo links, status, cover image and tech stack.
      <br><br>
      <b>Developer Search</b><br>
      One search box that matches names, skills and project technologies.
    </td>
    <td>
      <b>Posts</b><br>
      Build stories with a title, inspiration, solution, linked project and image. Global or following-only feed.
      <br><br>
      <b>Reactions &amp; Comments</b><br>
      Seven reaction types and threaded comments, with counts aggregated in SQL.
      <br><br>
      <b>Follow System</b><br>
      Follow developers, view follower and following lists, and filter the feed.
    </td>
    <td>
      <b>Collaborator Matcher</b> ⭐<br>
      Ranks developers by how many of a project's required skills they have. Also works for any custom hackathon skill set.
      <br><br>
      <b>Gamification &amp; Leaderboard</b> ⭐<br>
      Points for every action, five badge tiers and a ranked leaderboard.
      <br><br>
      <b>Engagement Analytics</b><br>
      A personal dashboard of posts, reactions, comments, followers and top posts.
    </td>
  </tr>
</table>

⭐ = unique features of the platform.

**Also included:** secure sign up and login, an admin dashboard for moderation, image uploads, project stories, collaboration help requests, and light and dark themes.

<br>

## 📸 Screenshots

<table>
  <tr>
    <td width="50%" align="center"><img src="docs/screenshots/analytics.png" alt="Engagement analytics dashboard"><br><sub><b>Engagement Analytics</b> — six live counts and the most reacted posts</sub></td>
    <td width="50%" align="center"><img src="docs/screenshots/post-composer.png" alt="Post composer"><br><sub><b>Post Composer</b> — what was built, the inspiration and the solution</sub></td>
  </tr>
  <tr>
    <td width="50%" align="center"><img src="docs/screenshots/project-form.png" alt="Add project form"><br><sub><b>Project Showcase</b> — links, status, tech stack and cover image</sub></td>
    <td width="50%" align="center"><img src="docs/screenshots/api-docs.png" alt="Interactive API documentation"><br><sub><b>Interactive API Docs</b> — every endpoint, generated by FastAPI</sub></td>
  </tr>
</table>

<br>

## 🏗 Architecture

```mermaid
flowchart LR
    U(["👤 User"]) --> FE

    subgraph FE["Frontend · React 19 + Vite"]
        direction TB
        P["Pages and Components"] --> A["api.js<br/>token + fetch"]
    end

    A -- "REST / JSON" --> R

    subgraph BE["Backend · FastAPI"]
        direction TB
        R["Routers<br/>validation and auth"] --> Q["SQL Query Modules<br/>raw, parameterized"]
        R --> PH["Points Helper"]
        Q --> C["get_cursor()<br/>commit / rollback"]
        PH --> C
    end

    C --> DB[("MySQL<br/>19 tables")]
    R -- "image uploads" --> S[("Object Storage<br/>Railway bucket")]
```

- **One query module per feature.** All SQL lives in `backend/app/queries/`, so every database operation can be reviewed in one place.
- **Transactions by default.** A shared `get_cursor()` helper commits when a request succeeds and rolls back on any error.
- **Pluggable image storage.** Uploads go to an S3-compatible bucket in production and fall back to a local folder in development.

<br>

## 🗄 Database Design

The schema was designed from an ER model, mapped to relations and normalized to **3NF / BCNF**.

```mermaid
erDiagram
    USER ||--o| DEVELOPER : "is a"
    USER ||--o| ADMIN : "is a"
    USER ||--o{ USER_SKILL : has
    SKILL ||--o{ USER_SKILL : "used in"
    USER ||--o{ PROJECT : owns
    PROJECT ||--o{ PROJECT_SKILL : requires
    SKILL ||--o{ PROJECT_SKILL : "required by"
    PROJECT ||--o{ PROJECT_TECH_STACK : uses
    PROJECT ||--o{ STORY : "based on"
    USER ||--o{ STORY : creates
    USER ||--o{ POST : writes
    PROJECT |o--o{ POST : "referenced by"
    STORY |o--o{ POST : "referenced by"
    USER ||--o{ REACTS : reacts
    POST ||--o{ REACTS : receives
    POST ||--o{ COMMENT : has
    USER ||--o{ COMMENT : writes
    USER ||--o{ FOLLOWS : follower
    USER ||--o{ FOLLOWS : following
    USER ||--o{ POINT_HISTORY : earns

    USER {
        int user_id PK
        string full_name
        string email UK
        string password_hash
        string account_status
    }
    DEVELOPER {
        int user_id PK, FK
        string experience_level
        string availability_status
    }
    ADMIN {
        int user_id PK, FK
        string admin_level
    }
    SKILL {
        int skill_id PK
        string skill_name UK
        string category
    }
    USER_SKILL {
        int user_id PK, FK
        int skill_id PK, FK
        string proficiency_level
    }
    PROJECT {
        int project_id PK
        string title
        string status
        int user_id FK
    }
    PROJECT_SKILL {
        int project_id PK, FK
        int skill_id PK, FK
    }
    PROJECT_TECH_STACK {
        int project_id PK, FK
        string tech_stack PK
    }
    STORY {
        int story_id PK
        string title
        int project_id FK
        int user_id FK
    }
    COMMENT {
        int comment_id PK
        text content
        int post_id FK
        int user_id FK
    }
    POST {
        int post_id PK
        string title
        text content
        int user_id FK
        int project_id FK "nullable"
        int story_id FK "nullable"
    }
    REACTS {
        int user_id PK, FK
        int post_id PK, FK
        string reaction_type
    }
    FOLLOWS {
        int follower_id PK, FK
        int following_id PK, FK
        datetime since
    }
    POINT_HISTORY {
        int user_id PK, FK
        int history_no PK
        int points
        string reason
    }
```

| ER concept | How it is modeled |
|---|---|
| **Weak entity** | `POINT_HISTORY` is identified by its owner and a partial key: `PRIMARY KEY (user_id, history_no)` with `ON DELETE CASCADE`. |
| **Multivalued attribute** | A project's tech stack is stored as rows in `PROJECT_TECH_STACK`, keeping every column atomic (1NF). |
| **Derived attribute** | A user's total points are never stored. They are computed with `SUM(points)`, so they can never go stale. |
| **Recursive relationship** | `FOLLOWS` links `USER` to `USER`, with `CHECK (follower_id <> following_id)` to block self-follows. |
| **Specialization (EER)** | `DEVELOPER` and `ADMIN` share the `USER` primary key as their own primary and foreign key. |
| **Optional relationship** | A post may reference a project or story through nullable foreign keys with `ON DELETE SET NULL`. |

<details>
<summary><b>View the full ER diagram and relational schema</b></summary>
<br>

**ER diagram (Chen notation)**

<img src="docs/devbook_ER_diagram.png" alt="ER diagram" width="100%">

**Relational schema**

<img src="docs/schema.png" alt="Relational schema" width="100%">

</details>

<br>

## ⚙ How the Core Features Work

### 🤝 Skill-Based Collaborator Matcher

```mermaid
flowchart LR
    A["Project owner sets<br/>required skills"] --> B[("PROJECT_SKILL")]
    C[("USER_SKILL")] --> D{"JOIN on<br/>skill_id"}
    B --> D
    D --> E["COUNT matches<br/>per developer"]
    E --> F["Exclude owner,<br/>ORDER BY score"]
    F --> G["🏅 Ranked<br/>collaborators"]
```

```sql
SELECT u.user_id, u.full_name,
       COUNT(*) AS match_score,
       GROUP_CONCAT(s.skill_name ORDER BY s.skill_name SEPARATOR ', ') AS matched_skills
FROM PROJECT_SKILL ps
JOIN USER_SKILL us ON us.skill_id = ps.skill_id
JOIN USER u        ON u.user_id = us.user_id AND u.account_status = 'active'
JOIN SKILL s       ON s.skill_id = us.skill_id
WHERE ps.project_id = %s
  AND u.user_id <> (SELECT user_id FROM PROJECT WHERE project_id = %s)
GROUP BY u.user_id, u.full_name
ORDER BY match_score DESC, u.full_name ASC;
```

The **Hackathon mode** runs the same overlap ranking against any set of skills a user picks, without needing a project.

### 🏆 Gamification & Leaderboard

Every contribution writes one row to `POINT_HISTORY`. The leaderboard and badges are calculated from those rows.

<table>
<tr><td valign="top">

| Action | Points |
|---|:---:|
| Create a project | **10** |
| Write a story | **8** |
| Publish a post | **5** |
| Add a skill | **2** |
| Comment | **2** |
| Follow | **1** |
| React | **1** |

</td><td valign="top">

| Badge | Unlocks at |
|---|:---:|
| ✨ Spark | 5 pts |
| ☕ Brew | 15 pts |
| 🫘 Roast | 30 pts |
| 🧑‍🍳 Barista | 50 pts |
| 🏡 Estate | 80 pts |

</td></tr>
</table>

```sql
SELECT u.user_id, u.full_name,
       CAST(COALESCE(SUM(ph.points), 0) AS SIGNED) AS total_points
FROM USER u
LEFT JOIN POINT_HISTORY ph ON ph.user_id = u.user_id
WHERE u.account_status = 'active'
GROUP BY u.user_id, u.full_name
ORDER BY total_points DESC, u.full_name ASC;
```

### 📊 SQL techniques across the platform

| Technique | Where it is used |
|---|---|
| `JOIN` across junction tables | Skills, matcher, feed, comments, follower lists |
| `GROUP BY` + `COUNT` / `SUM` | Matcher scores, leaderboard, reaction totals, analytics |
| Correlated subqueries | Feed reaction and comment counts, profile skill lists |
| `IN (SELECT ...)` | Following-only feed, developer search by skill or technology |
| `LEFT JOIN` + `COALESCE` | Leaderboard users with zero points, top posts with zero reactions |
| `GROUP_CONCAT` | Matched skills and tech stack chips |
| Composite keys and `CHECK` | One reaction per user per post, no duplicate follows, no self-follow |

<br>

## 🧪 Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 19, Vite, React Router, Tailwind CSS v4 |
| **Backend** | Python 3.12, FastAPI, Uvicorn |
| **Database** | MySQL 8 (MariaDB 10.4+ compatible), `mysql-connector-python` |
| **Auth** | PBKDF2-SHA256 salted hashes, signed bearer tokens |
| **Storage** | S3-compatible object storage (Railway bucket) via `boto3`, local folder fallback |
| **Hosting** | Railway (frontend, backend, MySQL, bucket) |

<br>

## 📁 Project Structure

```
.
├── backend/
│   ├── app/
│   │   ├── main.py            # FastAPI app, CORS, router registration
│   │   ├── db.py              # MySQL connection, transactional cursor
│   │   ├── security.py        # password hashing, tokens, admin check
│   │   ├── points_helper.py   # awards points into POINT_HISTORY
│   │   ├── badges.py          # badge tiers
│   │   ├── routers/           # HTTP endpoints, one file per feature
│   │   └── queries/           # raw SQL, one file per feature
│   ├── uploads/               # local image storage (development)
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── pages/             # Feed, Projects, Developers, Matcher, Leaderboard, Analytics, Profile, Admin
│   │   ├── components/        # PostCard, ReactionBar, ProjectForm, HackathonMatcher, Badge, ...
│   │   └── api.js             # API client
│   └── vite.config.js         # dev server + API proxy
├── sql/
│   ├── database_creation.sql  # full schema
│   └── dummy_data.sql         # sample data
└── docs/                      # ER diagram, schema, screenshots
```

<br>

## 🚀 Getting Started

### Prerequisites

- **Python** 3.12
- **Node.js** 20.19 or newer
- **MySQL** 8 or **MariaDB** 10.4+ (XAMPP works)

### 1. Create the database

```bash
mysql -u root -p < sql/database_creation.sql
mysql -u root -p devbook < sql/dummy_data.sql
```

> [!WARNING]
> `database_creation.sql` drops and recreates the `devbook` database. Run it only on a fresh setup.

### 2. Start the backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env               # then fill in your database settings
python -m uvicorn app.main:app --host 127.0.0.1 --port 8002 --reload
```

The API runs at `http://127.0.0.1:8002`, with interactive docs at **`/docs`**.

### 3. Start the frontend

```bash
cd frontend
npm install
npm run dev
```

Open **`http://localhost:5173`**. The Vite dev server proxies `/api` and `/uploads` to the backend, so no extra configuration is needed.

### Environment variables

| Variable | Description |
|---|---|
| `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | MySQL connection |
| `AUTH_SECRET` | Secret used to sign login tokens |
| `CORS_ORIGINS` | Extra allowed frontend origins, comma separated |
| `BUCKET`, `ACCESS_KEY_ID`, `SECRET_ACCESS_KEY`, `ENDPOINT`, `REGION` | Optional object storage for uploads. Leave empty to store images locally. |
| `VITE_API_BASE` *(frontend)* | Backend URL for production builds only |

<br>

## 📡 API Reference

All endpoints are prefixed with `/api`. Full interactive documentation is available at **[/docs](https://cse370-project-production.up.railway.app/docs)**.

| Module | Endpoints |
|---|---|
| **Auth** | `POST /auth/register` · `POST /auth/login` · `GET /auth/me` |
| **Skills** | `GET /skills` · `GET/POST /users/{id}/skills` · `PUT/DELETE /users/{id}/skills/{skill_id}` |
| **Projects** | `GET/POST /projects` · `GET/PUT/DELETE /projects/{id}` · `GET /users/{id}/projects` |
| **Search** | `GET /search` |
| **Posts** | `GET/POST /posts` · `GET/PUT/DELETE /posts/{id}` · `GET /users/{id}/posts` |
| **Reactions & Comments** | `POST/DELETE /posts/{id}/reactions` · `GET/POST /posts/{id}/comments` · `PUT/DELETE /posts/{id}/comments/{comment_id}` |
| **Follows** | `POST/DELETE /users/{id}/follow` · `GET /users/{id}/followers` · `GET /users/{id}/following` |
| **Matcher** | `GET /projects/{id}/matches` · `POST/DELETE /projects/{id}/skills` · `POST /hackathon/matches` · `/requests` |
| **Gamification** | `GET /leaderboard` · `GET /badges` · `GET /me/points` |
| **Analytics** | `GET /analytics/me` |
| **Media** | `POST /uploads` |
| **Admin** | `/admin/overview` · `/admin/users` · moderation of posts, projects, comments and requests |

<br>

## ☁ Deployment

The platform runs on **[Railway](https://railway.com/)** as four connected pieces:

```mermaid
flowchart LR
    B(["🌐 Browser"]) --> F["Frontend service<br/>Vite build"]
    F -- "/api" --> A["Backend service<br/>FastAPI · Docker"]
    A --> M[("MySQL")]
    A --> K[("Storage bucket<br/>uploaded images")]
```

Uploaded images are stored in a private bucket and served through the backend, so they persist across redeploys.

<br>

## 🔐 Security

- **SQL injection protection:** every value is passed as a `%s` parameter, never concatenated into SQL.
- **Password storage:** salted PBKDF2-SHA256 hashes. Plain-text passwords are never stored.
- **Authentication:** signed bearer tokens on protected endpoints.
- **Authorization:** users can only edit or delete their own content; admin actions require a row in the `ADMIN` table.
- **Data integrity:** foreign keys with `CASCADE` / `SET NULL`, composite primary keys, `UNIQUE` and `CHECK` constraints.
- **Upload validation:** images only (JPG, PNG, WebP, GIF), 2 MB maximum.

<br>

---

<div align="center">

Built for **CSE370 · Database Systems** at **BRAC University**

</div>
