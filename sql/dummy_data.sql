-- DevBook dummy data for demo / show
-- Run database_creation.sql first, then this file.

USE devbook;

-- 3 demo users. password_hash values are fake placeholders.
INSERT INTO USER (user_id, full_name, email, password_hash, bio, github_url, created_at) VALUES
(1, 'Ayesha Rahman', 'ayesha@devbook.test', 'hash_ayesha_demo', 'Backend developer. Loves SQL and APIs.', 'https://github.com/ayesha-demo', '2026-11-01 10:00:00'),
(2, 'Rafiul Islam',  'rafiul@devbook.test',  'hash_rafiul_demo',  'Frontend developer. React and UI.',     'https://github.com/rafiul-demo',  '2026-11-02 11:00:00'),
(3, 'Nabila Chowdhury','nabila@devbook.test','hash_nabila_demo', 'Full-stack student. CSE370 project.',    'https://github.com/nabila-demo',  '2026-11-03 12:00:00');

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

INSERT INTO POST (post_id, content, created_at, user_id, project_id, story_id) VALUES
(1, 'Working on DevBook ER and schema this week.', '2026-12-01 10:00:00', 1, 1, NULL),
(2, 'Wrote a short story about how DevBook started.', '2026-12-02 12:00:00', 1, 1, 1),
(3, 'Campus Mart is live. Feedback welcome.', '2026-12-03 15:00:00', 2, 2, 2),
(4, 'Looking for SQL study partners.', '2026-12-04 09:00:00', 3, NULL, NULL);

INSERT INTO REACTS (user_id, post_id, reaction_type) VALUES
(2, 1, 'like'),
(3, 1, 'love'),
(2, 2, 'like'),
(1, 3, 'like'),
(1, 4, 'like');

INSERT INTO COMMENT (comment_id, content, created_at, post_id, user_id) VALUES
(1, 'ER diagram looks clean.', '2026-12-01 11:00:00', 1, 2),
(2, 'Need help with JOIN queries too.', '2026-12-04 10:15:00', 4, 1),
(3, 'Nice launch.', '2026-12-03 16:00:00', 3, 3);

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
