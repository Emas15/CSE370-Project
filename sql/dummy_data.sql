-- dummy_data.sql = demo user, skill, project, post
-- Age database_creation.sql. Ei file e password hash ache, public e care kore
-- Run database_creation.sql first, then this file.

USE devbook;

-- 3 demo users. password for all three is devbook123
-- hash = salt $ pbkdf2_sha256 (see backend/app/security.py)
INSERT INTO USER (user_id, full_name, email, password_hash, bio, github_url, linkedin_url, facebook_url, created_at) VALUES
(1, 'Ayesha Rahman', 'ayesha@devbook.test', 'a1b2c3d4e5f60718$12bf6da917f0c3a936e435a16a9290cde32a1995d08946325a726c7ca67e5ffb', 'Backend developer. Loves SQL and APIs.', 'https://github.com', 'https://www.linkedin.com', 'https://www.facebook.com', '2026-11-01 10:00:00'),
(2, 'Rafiul Islam',  'rafiul@devbook.test',  'b2c3d4e5f6071829$19f4a80f31503b3bd4ff3fed9ab9918a63d68d15cd72b109aab24f23c42470ce',  'Frontend developer. React and UI.',     'https://github.com', 'https://www.linkedin.com', 'https://www.facebook.com', '2026-11-02 11:00:00'),
(3, 'Nabila Chowdhury','nabila@devbook.test','c3d4e5f60718293a$04650067f0ff9b9ca5bafe58f11c1dcfdc599d34a54ede1b9776c589440e8425', 'Full-stack student. CSE370 project.',    'https://github.com', 'https://www.linkedin.com', 'https://www.facebook.com', '2026-11-03 12:00:00');

INSERT INTO DEVELOPER (user_id, experience_level, availability_status) VALUES
(1, 'Mid',    'Available'),
(2, 'Junior', 'Open to collaborate'),
(3, 'Junior', 'Available');

INSERT INTO ADMIN (user_id, admin_level, appointed_at) VALUES
(1, 'moderator', '2026-11-10 09:00:00');

INSERT INTO SKILL (skill_id, skill_name, category) VALUES
(1,  'Python',        'Language'),
(2,  'SQL',           'Database'),
(3,  'React',         'Frontend'),
(4,  'JavaScript',    'Language'),
(5,  'FastAPI',       'Backend'),
(6,  'Java',          'Language'),
(7,  'C++',           'Language'),
(8,  'TypeScript',    'Language'),
(9,  'Node.js',       'Backend'),
(10, 'Flask',         'Backend'),
(11, 'Django',        'Backend'),
(12, 'Express',       'Backend'),
(13, 'HTML',          'Frontend'),
(14, 'CSS',           'Frontend'),
(15, 'Next.js',       'Frontend'),
(16, 'Tailwind CSS',  'Frontend'),
(17, 'MySQL',         'Database'),
(18, 'PostgreSQL',    'Database'),
(19, 'MongoDB',       'Database'),
(20, 'Redis',         'Database'),
(21, 'AWS',           'Cloud'),
(22, 'Azure',         'Cloud'),
(23, 'Google Cloud',  'Cloud'),
(24, 'Docker',        'DevOps'),
(25, 'Kubernetes',    'DevOps'),
(26, 'Git',           'Tools'),
(27, 'Linux',         'Tools'),
(28, 'Cybersecurity', 'Security'),
(29, 'OWASP',         'Security'),
(30, 'Authentication','Security'),
(31, 'Machine Learning','AI'),
(32, 'Data Analysis', 'AI');

INSERT INTO USER_SKILL (user_id, skill_id, proficiency_level) VALUES
(1, 1, 'Advanced'),
(1, 2, 'Advanced'),
(1, 5, 'Intermediate'),
(2, 3, 'Advanced'),
(2, 4, 'Advanced'),
(2, 2, 'Beginner'),
(3, 1, 'Intermediate'),
(3, 2, 'Intermediate'),
(3, 3, 'Beginner'),
(3, 4, 'Intermediate');

INSERT INTO PROJECT (project_id, title, description, github_link, demo_link, status, created_at, user_id) VALUES
(1, 'DevBook', 'Developer portfolio and collaboration platform.', 'https://github.com/Faysal611/CSE370-Project', NULL, 'In Progress', '2026-11-14 19:44:00', 1),
(2, 'Campus Mart', 'Simple campus marketplace.', 'https://github.com/rafiul-demo/campus-mart', 'https://example.com/campus-mart', 'Completed', '2026-10-20 16:00:00', 2);

INSERT INTO PROJECT_SKILL (project_id, skill_id) VALUES
(1, 1),
(1, 2),
(1, 5),
(2, 3),
(2, 4);

INSERT INTO PROJECT_TECH_STACK (project_id, tech_stack) VALUES
(1, 'Python'),
(1, 'FastAPI'),
(1, 'MySQL'),
(1, 'React'),
(2, 'React'),
(2, 'JavaScript');

INSERT INTO STORY (story_id, title, created_at, updated_at, project_id, user_id) VALUES
(1, 'How DevBook started', '2026-11-20 18:00:00', '2026-11-21 09:30:00', 1, 1),
(2, 'Campus Mart launch notes', '2026-10-25 14:00:00', '2026-10-25 14:00:00', 2, 2);

INSERT INTO POST (post_id, title, content, inspiration, solution, created_at, user_id, project_id, story_id) VALUES
(1, 'Schema week on DevBook', 'Working on DevBook ER and schema this week.', 'We needed one diagram the whole group could explain.', 'Mapped each Chen relationship to its own table, then checked the foreign keys.', '2026-12-01 10:00:00', 1, 1, 1),
(2, 'How DevBook started', 'Wrote a short story about how DevBook started.', 'Class projects were scattered across chats.', 'Turned the idea into a portfolio, a feed, and a skill matcher.', '2026-12-02 12:00:00', 1, 1, 1),
(3, 'Campus Mart is live', 'Campus Mart is live. Feedback welcome.', 'Students had no simple place to sell used books.', 'Built a small React shop and deployed the demo.', '2026-12-03 15:00:00', 2, 2, 2);

INSERT INTO REACTS (user_id, post_id, reaction_type) VALUES
(2, 1, 'like'),
(3, 1, 'love'),
(2, 2, 'like'),
(1, 3, 'like');

INSERT INTO COMMENT (comment_id, content, created_at, post_id, user_id) VALUES
(1, 'ER diagram looks clean.', '2026-12-01 11:00:00', 1, 2),
(3, 'Nice launch.', '2026-12-03 16:00:00', 3, 3);

-- help request matcher page e. feed e "looking for" post na
INSERT INTO COLLAB_REQUEST (request_id, title, details, kind, created_at, user_id, project_id) VALUES
(1, 'Planning a SQL practice tool', 'I want to build a small tool for JOIN practice. Looking for people who want to help.', 'plan', '2026-12-04 09:00:00', 3, NULL),
(2, 'Planning a notes app for class', 'I want to build a small notes app. Looking for people who want to help shape it.', 'plan', '2026-12-05 11:00:00', 2, NULL);

INSERT INTO COLLAB_REQUEST_SKILL (request_id, skill_id) VALUES
(1, 2);

INSERT INTO COLLAB_COMMENT (comment_id, content, created_at, request_id, user_id) VALUES
(1, 'I am interested. I can help with JOIN queries.', '2026-12-04 10:15:00', 1, 1);

INSERT INTO FOLLOWS (follower_id, following_id, since) VALUES
(2, 1, '2026-11-15 10:00:00'),
(3, 1, '2026-11-16 10:00:00'),
(1, 2, '2026-11-17 10:00:00'),
(3, 2, '2026-11-18 10:00:00');

-- total_points is derived: SUM of POINT_HISTORY.points
INSERT INTO POINT_HISTORY (user_id, history_no, points, reason, earned_at) VALUES
(1, 1, 10, 'Created a project', '2026-11-14 19:44:00'),
(1, 2, 5,  'Created a post',    '2026-12-01 10:00:00'),
(1, 3, 8,  'Created a story',   '2026-11-20 18:00:00'),
(2, 1, 10, 'Created a project', '2026-10-20 16:00:00'),
(2, 2, 5,  'Created a post',    '2026-12-03 15:00:00'),
(3, 1, 5,  'Created a post',    '2026-12-04 09:00:00');
