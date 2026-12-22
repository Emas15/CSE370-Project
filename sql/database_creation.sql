-- database_creation.sql = table structure
-- Age ei file, tarpor dummy_data.sql
-- Ei file chalale purono devbook database muche jay
-- Run this file first in MySQL / phpMyAdmin.
-- Then run dummy_data.sql

DROP DATABASE IF EXISTS devbook;
CREATE DATABASE devbook;

USE devbook;

-- USER: developer account. login er email + password_hash ekhane
CREATE TABLE USER (
  user_id        INT AUTO_INCREMENT PRIMARY KEY,
  full_name      VARCHAR(100) NOT NULL,
  email          VARCHAR(120) NOT NULL UNIQUE,
  password_hash  VARCHAR(255) NOT NULL,
  bio            TEXT,
  github_url     VARCHAR(255),
  linkedin_url   VARCHAR(255),
  facebook_url   VARCHAR(255),
  avatar_url     VARCHAR(500),
  account_status VARCHAR(20) NOT NULL DEFAULT 'active',
  created_at     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- EER subclass: extra developer info for a USER
CREATE TABLE DEVELOPER (
  user_id              INT PRIMARY KEY,
  experience_level     VARCHAR(30) NOT NULL,
  availability_status  VARCHAR(40) NOT NULL,
  CONSTRAINT fk_developer_user
    FOREIGN KEY (user_id) REFERENCES USER(user_id)
    ON DELETE CASCADE
);

-- EER subclass: extra admin info for a USER
CREATE TABLE ADMIN (
  user_id       INT PRIMARY KEY,
  admin_level   VARCHAR(30) NOT NULL,
  appointed_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_admin_user
    FOREIGN KEY (user_id) REFERENCES USER(user_id)
    ON DELETE CASCADE
);

-- SKILL: catalog of skills
CREATE TABLE SKILL (
  skill_id    INT AUTO_INCREMENT PRIMARY KEY,
  skill_name  VARCHAR(80) NOT NULL UNIQUE,
  category    VARCHAR(50)
);

-- has: USER M:N SKILL, with proficiency_level. Feature 1 skill portfolio
CREATE TABLE USER_SKILL (
  user_id            INT NOT NULL,
  skill_id           INT NOT NULL,
  proficiency_level  VARCHAR(30) NOT NULL,
  PRIMARY KEY (user_id, skill_id),
  CONSTRAINT fk_user_skill_user
    FOREIGN KEY (user_id) REFERENCES USER(user_id)
    ON DELETE CASCADE,
  CONSTRAINT fk_user_skill_skill
    FOREIGN KEY (skill_id) REFERENCES SKILL(skill_id)
    ON DELETE CASCADE
);

-- owns: USER 1:N PROJECT. Feature 2. prottek project ekjon er
CREATE TABLE PROJECT (
  project_id    INT AUTO_INCREMENT PRIMARY KEY,
  title         VARCHAR(150) NOT NULL,
  description   TEXT,
  github_link   VARCHAR(255),
  demo_link     VARCHAR(255),
  image_url     VARCHAR(500),
  status        VARCHAR(30) NOT NULL,
  created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  user_id       INT NOT NULL,
  CONSTRAINT fk_project_user
    FOREIGN KEY (user_id) REFERENCES USER(user_id)
    ON DELETE CASCADE
);

-- requires: SKILL N:M PROJECT
CREATE TABLE PROJECT_SKILL (
  project_id  INT NOT NULL,
  skill_id    INT NOT NULL,
  PRIMARY KEY (project_id, skill_id),
  CONSTRAINT fk_project_skill_project
    FOREIGN KEY (project_id) REFERENCES PROJECT(project_id)
    ON DELETE CASCADE,
  CONSTRAINT fk_project_skill_skill
    FOREIGN KEY (skill_id) REFERENCES SKILL(skill_id)
    ON DELETE CASCADE
);

-- tech_stack is multivalued, so it becomes its own table
CREATE TABLE PROJECT_TECH_STACK (
  project_id  INT NOT NULL,
  tech_stack  VARCHAR(60) NOT NULL,
  PRIMARY KEY (project_id, tech_stack),
  CONSTRAINT fk_project_tech_project
    FOREIGN KEY (project_id) REFERENCES PROJECT(project_id)
    ON DELETE CASCADE
);

-- based_on + creates: every story comes from one project and one user
CREATE TABLE STORY (
  story_id     INT AUTO_INCREMENT PRIMARY KEY,
  title        VARCHAR(150) NOT NULL,
  created_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  project_id   INT NOT NULL,
  user_id      INT NOT NULL,
  CONSTRAINT fk_story_project
    FOREIGN KEY (project_id) REFERENCES PROJECT(project_id)
    ON DELETE CASCADE,
  CONSTRAINT fk_story_user
    FOREIGN KEY (user_id) REFERENCES USER(user_id)
    ON DELETE CASCADE
);

-- writes: USER 1:N POST. Feature 4 feed
-- refers_proj / refers_story: post e optional project ba story link
CREATE TABLE POST (
  post_id      INT AUTO_INCREMENT PRIMARY KEY,
  title        VARCHAR(150),
  content      TEXT NOT NULL,
  inspiration  TEXT,
  solution     TEXT,
  image_url    VARCHAR(500),
  created_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  user_id      INT NOT NULL,
  project_id   INT NULL,
  story_id     INT NULL,
  CONSTRAINT fk_post_user
    FOREIGN KEY (user_id) REFERENCES USER(user_id)
    ON DELETE CASCADE,
  CONSTRAINT fk_post_project
    FOREIGN KEY (project_id) REFERENCES PROJECT(project_id)
    ON DELETE SET NULL,
  CONSTRAINT fk_post_story
    FOREIGN KEY (story_id) REFERENCES STORY(story_id)
    ON DELETE SET NULL
);

-- reacts: USER M:N POST, with reaction_type
CREATE TABLE REACTS (
  user_id         INT NOT NULL,
  post_id         INT NOT NULL,
  reaction_type   VARCHAR(30) NOT NULL,
  PRIMARY KEY (user_id, post_id),
  CONSTRAINT fk_reacts_user
    FOREIGN KEY (user_id) REFERENCES USER(user_id)
    ON DELETE CASCADE,
  CONSTRAINT fk_reacts_post
    FOREIGN KEY (post_id) REFERENCES POST(post_id)
    ON DELETE CASCADE
);

-- on + written_by: every comment is on one post and written by one user
CREATE TABLE COMMENT (
  comment_id   INT AUTO_INCREMENT PRIMARY KEY,
  content      TEXT NOT NULL,
  created_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  post_id      INT NOT NULL,
  user_id      INT NOT NULL,
  CONSTRAINT fk_comment_post
    FOREIGN KEY (post_id) REFERENCES POST(post_id)
    ON DELETE CASCADE,
  CONSTRAINT fk_comment_user
    FOREIGN KEY (user_id) REFERENCES USER(user_id)
    ON DELETE CASCADE
);

-- project_reacts: USER M:N PROJECT, ek user ek project e ekta reaction
CREATE TABLE PROJECT_REACTS (
  user_id         INT NOT NULL,
  project_id      INT NOT NULL,
  reaction_type   VARCHAR(30) NOT NULL,
  PRIMARY KEY (user_id, project_id),
  CONSTRAINT fk_project_reacts_user
    FOREIGN KEY (user_id) REFERENCES USER(user_id)
    ON DELETE CASCADE,
  CONSTRAINT fk_project_reacts_project
    FOREIGN KEY (project_id) REFERENCES PROJECT(project_id)
    ON DELETE CASCADE
);

-- project_comment: comment project er detail page e, post er COMMENT alada
CREATE TABLE PROJECT_COMMENT (
  comment_id   INT AUTO_INCREMENT PRIMARY KEY,
  content      TEXT NOT NULL,
  created_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  project_id   INT NOT NULL,
  user_id      INT NOT NULL,
  CONSTRAINT fk_project_comment_project
    FOREIGN KEY (project_id) REFERENCES PROJECT(project_id)
    ON DELETE CASCADE,
  CONSTRAINT fk_project_comment_user
    FOREIGN KEY (user_id) REFERENCES USER(user_id)
    ON DELETE CASCADE
);

-- matcher help request: skill lagbe, ba ekta project e contribution lagbe
CREATE TABLE COLLAB_REQUEST (
  request_id   INT AUTO_INCREMENT PRIMARY KEY,
  title        VARCHAR(150) NOT NULL,
  details      TEXT NOT NULL,
  kind         VARCHAR(20) NOT NULL, -- plan, project
  created_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  user_id      INT NOT NULL,
  project_id   INT NULL,
  CONSTRAINT fk_request_user
    FOREIGN KEY (user_id) REFERENCES USER(user_id)
    ON DELETE CASCADE,
  CONSTRAINT fk_request_project
    FOREIGN KEY (project_id) REFERENCES PROJECT(project_id)
    ON DELETE SET NULL
);

-- request e kon skill er manush dorkar
CREATE TABLE COLLAB_REQUEST_SKILL (
  request_id  INT NOT NULL,
  skill_id    INT NOT NULL,
  PRIMARY KEY (request_id, skill_id),
  CONSTRAINT fk_reqskill_request
    FOREIGN KEY (request_id) REFERENCES COLLAB_REQUEST(request_id)
    ON DELETE CASCADE,
  CONSTRAINT fk_reqskill_skill
    FOREIGN KEY (skill_id) REFERENCES SKILL(skill_id)
    ON DELETE CASCADE
);

-- interested comment. messaging nai, profile er social diye reach out
CREATE TABLE COLLAB_COMMENT (
  comment_id   INT AUTO_INCREMENT PRIMARY KEY,
  content      TEXT NOT NULL,
  created_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  request_id   INT NOT NULL,
  user_id      INT NOT NULL,
  CONSTRAINT fk_collab_comment_request
    FOREIGN KEY (request_id) REFERENCES COLLAB_REQUEST(request_id)
    ON DELETE CASCADE,
  CONSTRAINT fk_collab_comment_user
    FOREIGN KEY (user_id) REFERENCES USER(user_id)
    ON DELETE CASCADE
);

-- follows: USER M:N USER. Feature 6. nije ke follow kora jay na
CREATE TABLE FOLLOWS (
  follower_id   INT NOT NULL,
  following_id  INT NOT NULL,
  since         DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (follower_id, following_id),
  CONSTRAINT fk_follows_follower
    FOREIGN KEY (follower_id) REFERENCES USER(user_id)
    ON DELETE CASCADE,
  CONSTRAINT fk_follows_following
    FOREIGN KEY (following_id) REFERENCES USER(user_id)
    ON DELETE CASCADE,
  CONSTRAINT chk_no_self_follow
    CHECK (follower_id <> following_id)
);

-- earns: POINT_HISTORY weak entity. Feature 8
-- history_no = partial key, user_id USER theke. total = SUM(points)
CREATE TABLE POINT_HISTORY (
  user_id      INT NOT NULL,
  history_no   INT NOT NULL,
  points       INT NOT NULL,
  reason       VARCHAR(120) NOT NULL,
  earned_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, history_no),
  CONSTRAINT fk_point_history_user
    FOREIGN KEY (user_id) REFERENCES USER(user_id)
    ON DELETE CASCADE
);
