-- MariaDB dump 10.19  Distrib 10.4.32-MariaDB, for Win64 (AMD64)
--
-- Host: localhost    Database: devbook
-- ------------------------------------------------------
-- Server version	10.4.32-MariaDB

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Current Database: `devbook`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `devbook` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci */;

USE `devbook`;

--
-- Table structure for table `admin`
--

DROP TABLE IF EXISTS `admin`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `admin` (
  `user_id` int(11) NOT NULL,
  `admin_level` varchar(30) NOT NULL,
  `appointed_at` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`user_id`),
  CONSTRAINT `fk_admin_user` FOREIGN KEY (`user_id`) REFERENCES `user` (`user_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `admin`
--

LOCK TABLES `admin` WRITE;
/*!40000 ALTER TABLE `admin` DISABLE KEYS */;
INSERT INTO `admin` VALUES (1,'moderator','2026-11-10 09:00:00');
/*!40000 ALTER TABLE `admin` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `collab_comment`
--

DROP TABLE IF EXISTS `collab_comment`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `collab_comment` (
  `comment_id` int(11) NOT NULL AUTO_INCREMENT,
  `content` text NOT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `request_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  PRIMARY KEY (`comment_id`),
  KEY `fk_collab_comment_request` (`request_id`),
  KEY `fk_collab_comment_user` (`user_id`),
  CONSTRAINT `fk_collab_comment_request` FOREIGN KEY (`request_id`) REFERENCES `collab_request` (`request_id`) ON DELETE CASCADE,
  CONSTRAINT `fk_collab_comment_user` FOREIGN KEY (`user_id`) REFERENCES `user` (`user_id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `collab_comment`
--

LOCK TABLES `collab_comment` WRITE;
/*!40000 ALTER TABLE `collab_comment` DISABLE KEYS */;
INSERT INTO `collab_comment` VALUES (1,'I am interested. I can help with JOIN queries.','2026-12-04 10:15:00',1,1),(2,'anyonee??','2026-12-16 22:39:06',4,1);
/*!40000 ALTER TABLE `collab_comment` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `collab_request`
--

DROP TABLE IF EXISTS `collab_request`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `collab_request` (
  `request_id` int(11) NOT NULL AUTO_INCREMENT,
  `title` varchar(150) NOT NULL,
  `details` text NOT NULL,
  `kind` varchar(20) NOT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `user_id` int(11) NOT NULL,
  `project_id` int(11) DEFAULT NULL,
  PRIMARY KEY (`request_id`),
  KEY `fk_request_user` (`user_id`),
  KEY `fk_request_project` (`project_id`),
  CONSTRAINT `fk_request_project` FOREIGN KEY (`project_id`) REFERENCES `project` (`project_id`) ON DELETE SET NULL,
  CONSTRAINT `fk_request_user` FOREIGN KEY (`user_id`) REFERENCES `user` (`user_id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `collab_request`
--

LOCK TABLES `collab_request` WRITE;
/*!40000 ALTER TABLE `collab_request` DISABLE KEYS */;
INSERT INTO `collab_request` VALUES (1,'Planning a SQL practice tool','I want to build a small tool for JOIN practice. Looking for people who want to help.','plan','2026-12-04 09:00:00',3,NULL),(2,'Planning a notes app for class','I want to build a small notes app. Looking for people who want to help shape it.','plan','2026-12-05 11:00:00',2,NULL),(3,'looking for a python study partner','python','study','2026-12-16 22:36:38',1,NULL),(4,'looking for someon to work on my new project','a website for researchers','plan','2026-12-16 22:38:03',1,NULL);
/*!40000 ALTER TABLE `collab_request` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `collab_request_skill`
--

DROP TABLE IF EXISTS `collab_request_skill`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `collab_request_skill` (
  `request_id` int(11) NOT NULL,
  `skill_id` int(11) NOT NULL,
  PRIMARY KEY (`request_id`,`skill_id`),
  KEY `fk_reqskill_skill` (`skill_id`),
  CONSTRAINT `fk_reqskill_request` FOREIGN KEY (`request_id`) REFERENCES `collab_request` (`request_id`) ON DELETE CASCADE,
  CONSTRAINT `fk_reqskill_skill` FOREIGN KEY (`skill_id`) REFERENCES `skill` (`skill_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `collab_request_skill`
--

LOCK TABLES `collab_request_skill` WRITE;
/*!40000 ALTER TABLE `collab_request_skill` DISABLE KEYS */;
INSERT INTO `collab_request_skill` VALUES (1,2),(3,1),(4,5),(4,6),(4,32);
/*!40000 ALTER TABLE `collab_request_skill` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `comment`
--

DROP TABLE IF EXISTS `comment`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `comment` (
  `comment_id` int(11) NOT NULL AUTO_INCREMENT,
  `content` text NOT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `post_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  PRIMARY KEY (`comment_id`),
  KEY `fk_comment_post` (`post_id`),
  KEY `fk_comment_user` (`user_id`),
  CONSTRAINT `fk_comment_post` FOREIGN KEY (`post_id`) REFERENCES `post` (`post_id`) ON DELETE CASCADE,
  CONSTRAINT `fk_comment_user` FOREIGN KEY (`user_id`) REFERENCES `user` (`user_id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `comment`
--

LOCK TABLES `comment` WRITE;
/*!40000 ALTER TABLE `comment` DISABLE KEYS */;
INSERT INTO `comment` VALUES (1,'ER diagram looks clean.','2026-12-01 11:00:00',1,2),(3,'Nice launch.','2026-12-03 16:00:00',3,3),(5,'that\'s great!','2026-12-16 22:09:39',3,1),(7,'great one so far!!','2026-12-17 00:45:47',3,5),(8,'aeh??','2026-12-17 00:46:09',2,5);
/*!40000 ALTER TABLE `comment` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `developer`
--

DROP TABLE IF EXISTS `developer`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `developer` (
  `user_id` int(11) NOT NULL,
  `experience_level` varchar(30) NOT NULL,
  `availability_status` varchar(40) NOT NULL,
  PRIMARY KEY (`user_id`),
  CONSTRAINT `fk_developer_user` FOREIGN KEY (`user_id`) REFERENCES `user` (`user_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `developer`
--

LOCK TABLES `developer` WRITE;
/*!40000 ALTER TABLE `developer` DISABLE KEYS */;
INSERT INTO `developer` VALUES (1,'Mid','Available'),(2,'Junior','Open to collaborate'),(3,'Junior','Available'),(5,'Junior','Available');
/*!40000 ALTER TABLE `developer` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `follows`
--

DROP TABLE IF EXISTS `follows`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `follows` (
  `follower_id` int(11) NOT NULL,
  `following_id` int(11) NOT NULL,
  `since` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`follower_id`,`following_id`),
  KEY `fk_follows_following` (`following_id`),
  CONSTRAINT `fk_follows_follower` FOREIGN KEY (`follower_id`) REFERENCES `user` (`user_id`) ON DELETE CASCADE,
  CONSTRAINT `fk_follows_following` FOREIGN KEY (`following_id`) REFERENCES `user` (`user_id`) ON DELETE CASCADE,
  CONSTRAINT `chk_no_self_follow` CHECK (`follower_id` <> `following_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `follows`
--

LOCK TABLES `follows` WRITE;
/*!40000 ALTER TABLE `follows` DISABLE KEYS */;
INSERT INTO `follows` VALUES (1,2,'2026-11-17 10:00:00'),(2,1,'2026-11-15 10:00:00'),(3,1,'2026-11-16 10:00:00'),(3,2,'2026-11-18 10:00:00'),(5,1,'2026-12-17 00:04:28'),(5,2,'2026-12-17 00:04:41');
/*!40000 ALTER TABLE `follows` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `point_history`
--

DROP TABLE IF EXISTS `point_history`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `point_history` (
  `user_id` int(11) NOT NULL,
  `history_no` int(11) NOT NULL,
  `points` int(11) NOT NULL,
  `reason` varchar(120) NOT NULL,
  `earned_at` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`user_id`,`history_no`),
  CONSTRAINT `fk_point_history_user` FOREIGN KEY (`user_id`) REFERENCES `user` (`user_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `point_history`
--

LOCK TABLES `point_history` WRITE;
/*!40000 ALTER TABLE `point_history` DISABLE KEYS */;
INSERT INTO `point_history` VALUES (1,1,10,'Created a project','2026-11-14 19:44:00'),(1,2,5,'Created a post','2026-12-01 10:00:00'),(1,3,8,'Created a story','2026-11-20 18:00:00'),(1,4,2,'Wrote a comment','2026-12-16 22:09:39'),(1,5,1,'Reacted to a post','2026-12-16 22:09:53'),(1,6,2,'Commented on a project','2026-12-16 22:21:19'),(1,7,1,'Reacted to a post','2026-12-16 22:22:56'),(1,8,2,'Asked for a collaborator','2026-12-16 22:36:38'),(1,9,2,'Asked for a collaborator','2026-12-16 22:38:03'),(1,10,2,'Offered to help','2026-12-16 22:39:06'),(1,11,10,'Created a project','2026-12-16 23:16:53'),(1,12,1,'Reacted to a project','2026-12-16 23:17:21'),(1,13,2,'Commented on a project','2026-12-16 23:17:33'),(2,1,10,'Created a project','2026-10-20 16:00:00'),(2,2,5,'Created a post','2026-12-03 15:00:00'),(3,1,5,'Created a post','2026-12-04 09:00:00'),(5,1,2,'Added a skill','2026-12-17 00:00:28'),(5,2,2,'Added a skill','2026-12-17 00:00:32'),(5,3,2,'Added a skill','2026-12-17 00:00:36'),(5,4,2,'Added a skill','2026-12-17 00:00:41'),(5,5,2,'Added a skill','2026-12-17 00:00:49'),(5,6,2,'Added a skill','2026-12-17 00:00:53'),(5,7,2,'Added a skill','2026-12-17 00:00:55'),(5,8,2,'Added a skill','2026-12-17 00:01:26'),(5,9,2,'Added a skill','2026-12-17 00:02:02'),(5,10,10,'Created a project','2026-12-17 00:03:47'),(5,11,1,'Followed a developer','2026-12-17 00:04:28'),(5,12,1,'Followed a developer','2026-12-17 00:04:41'),(5,13,1,'Reacted to a post','2026-12-17 00:45:38'),(5,14,2,'Wrote a comment','2026-12-17 00:45:47'),(5,15,2,'Wrote a comment','2026-12-17 00:46:09'),(5,16,5,'Created a post','2026-12-17 01:11:34'),(5,17,1,'Reacted to a post','2026-12-17 01:12:18');
/*!40000 ALTER TABLE `point_history` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `post`
--

DROP TABLE IF EXISTS `post`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `post` (
  `post_id` int(11) NOT NULL AUTO_INCREMENT,
  `content` text NOT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `user_id` int(11) NOT NULL,
  `project_id` int(11) DEFAULT NULL,
  `story_id` int(11) DEFAULT NULL,
  `title` varchar(150) DEFAULT NULL,
  `inspiration` text DEFAULT NULL,
  `solution` text DEFAULT NULL,
  `image_url` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`post_id`),
  KEY `fk_post_user` (`user_id`),
  KEY `fk_post_project` (`project_id`),
  KEY `fk_post_story` (`story_id`),
  CONSTRAINT `fk_post_project` FOREIGN KEY (`project_id`) REFERENCES `project` (`project_id`) ON DELETE SET NULL,
  CONSTRAINT `fk_post_story` FOREIGN KEY (`story_id`) REFERENCES `story` (`story_id`) ON DELETE SET NULL,
  CONSTRAINT `fk_post_user` FOREIGN KEY (`user_id`) REFERENCES `user` (`user_id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `post`
--

LOCK TABLES `post` WRITE;
/*!40000 ALTER TABLE `post` DISABLE KEYS */;
INSERT INTO `post` VALUES (1,'Working on DevBook ER and schema this week.','2026-12-01 10:00:00',1,1,NULL,'Schema week on DevBook','We needed one diagram the whole group could explain.','Mapped each Chen relationship to its own table, then checked the foreign keys.',NULL),(2,'i built a social media for developers','2026-12-02 12:00:00',1,1,1,'How DevBook started','Class projects were scattered across chats.','Turned the idea into a portfolio, a feed, and a skill matcher.',NULL),(3,'Campus Mart is live. Feedback welcome.','2026-12-03 15:00:00',2,2,2,'Campus Mart is live','Students had no simple place to sell used books.','Built a small React shop and deployed the demo.',NULL),(8,'DevArena is a personal tech knowledge hub. You sign in with Google, pick your interests, the careers you are aiming for, your level, and the kind of content you want every day. From there it pulls real articles, Reddit threads, YouTube videos, career advice, tech news, and role roadmaps into one place. You can refresh for new posts, bookmark what you want to come back to, hide what is not relevant, and open the original source. Roadmaps are broken into stages, with topics, free and paid resources, and projects to build. There is also a Most Popular section — all-time, trending, and rising — across articles, GitHub, and YouTube','2026-12-17 01:11:34',5,4,4,'devArena','I was learning as a beginner and the useful stuff was scattered. Articles on Medium, Dev.to, Hashnode, and Substack. Discussion on Reddit. Tutorials on YouTube. Career paths on separate roadmap sites. News somewhere else. I did not lack tutorials. I was drowning in them. A static roadmap felt like homework. An infinite feed felt like noise. I wanted one place that knew what I was trying to become, showed me what is happening in the industry, and told me what to learn next. That is why DevArena exists.','I built it as a Next.js app with Supabase for Google sign-in and Postgres. Onboarding saves interests, target careers, experience level, and content preferences, and the home feed is ranked from those. Each source has its own adapter: Dev.to, Hashnode, Medium, Substack, Hacker News, Reddit, YouTube, GitHub, and tech-news RSS, including NVIDIA, AWS, and Cerebras. Refresh fetches live posts and stores them, so the feed is real content, not placeholders. Advice and skills are separate lanes. Bookmarks and hide are saved per user. Roadmaps are seeded per role, stage by stage, with resources and projects. Most Popular ranks content as all-time, trending, and rising. Tech News keeps the real outlet name and color. I shipped it on Vercel, then kept fixing the feed, mobile layout, and bookmarks from actual use.','/uploads/b951ee260c57482b837c04be3e8b6db1.png');
/*!40000 ALTER TABLE `post` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `project`
--

DROP TABLE IF EXISTS `project`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `project` (
  `project_id` int(11) NOT NULL AUTO_INCREMENT,
  `title` varchar(150) NOT NULL,
  `description` text DEFAULT NULL,
  `github_link` varchar(255) DEFAULT NULL,
  `demo_link` varchar(255) DEFAULT NULL,
  `status` varchar(30) NOT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `user_id` int(11) NOT NULL,
  `image_url` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`project_id`),
  KEY `fk_project_user` (`user_id`),
  CONSTRAINT `fk_project_user` FOREIGN KEY (`user_id`) REFERENCES `user` (`user_id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `project`
--

LOCK TABLES `project` WRITE;
/*!40000 ALTER TABLE `project` DISABLE KEYS */;
INSERT INTO `project` VALUES (1,'DevBook','Developer portfolio and collaboration platform.','https://github.com/Faysal611/CSE370-Project',NULL,'In Progress','2026-11-14 19:44:00',1,NULL),(2,'Campus Mart','Simple campus marketplace.','https://github.com/rafiul-demo/campus-mart','https://example.com/campus-mart','Completed','2026-10-20 16:00:00',2,NULL),(4,'devArena','Personalized tech knowledge hub — aggregate engineering articles, Reddit discussions, and YouTube tutorials, publish your own blogs, and follow structured career roadmaps from one dashboard.','https://github.com/Emas15/devarena','https://devarena-taupe.vercel.app/','Completed','2026-12-17 00:03:47',5,'/uploads/ea6726f43c5f45998fdb8627d09c6395.png');
/*!40000 ALTER TABLE `project` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `project_comment`
--

DROP TABLE IF EXISTS `project_comment`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `project_comment` (
  `comment_id` int(11) NOT NULL AUTO_INCREMENT,
  `content` text NOT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `project_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  PRIMARY KEY (`comment_id`),
  KEY `fk_project_comment_project` (`project_id`),
  KEY `fk_project_comment_user` (`user_id`),
  CONSTRAINT `fk_project_comment_project` FOREIGN KEY (`project_id`) REFERENCES `project` (`project_id`) ON DELETE CASCADE,
  CONSTRAINT `fk_project_comment_user` FOREIGN KEY (`user_id`) REFERENCES `user` (`user_id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `project_comment`
--

LOCK TABLES `project_comment` WRITE;
/*!40000 ALTER TABLE `project_comment` DISABLE KEYS */;
INSERT INTO `project_comment` VALUES (2,'love this project man','2026-12-16 22:21:19',2,1);
/*!40000 ALTER TABLE `project_comment` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `project_reacts`
--

DROP TABLE IF EXISTS `project_reacts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `project_reacts` (
  `user_id` int(11) NOT NULL,
  `project_id` int(11) NOT NULL,
  `reaction_type` varchar(30) NOT NULL,
  PRIMARY KEY (`user_id`,`project_id`),
  KEY `fk_project_reacts_project` (`project_id`),
  CONSTRAINT `fk_project_reacts_project` FOREIGN KEY (`project_id`) REFERENCES `project` (`project_id`) ON DELETE CASCADE,
  CONSTRAINT `fk_project_reacts_user` FOREIGN KEY (`user_id`) REFERENCES `user` (`user_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `project_reacts`
--

LOCK TABLES `project_reacts` WRITE;
/*!40000 ALTER TABLE `project_reacts` DISABLE KEYS */;
/*!40000 ALTER TABLE `project_reacts` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `project_skill`
--

DROP TABLE IF EXISTS `project_skill`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `project_skill` (
  `project_id` int(11) NOT NULL,
  `skill_id` int(11) NOT NULL,
  PRIMARY KEY (`project_id`,`skill_id`),
  KEY `fk_project_skill_skill` (`skill_id`),
  CONSTRAINT `fk_project_skill_project` FOREIGN KEY (`project_id`) REFERENCES `project` (`project_id`) ON DELETE CASCADE,
  CONSTRAINT `fk_project_skill_skill` FOREIGN KEY (`skill_id`) REFERENCES `skill` (`skill_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `project_skill`
--

LOCK TABLES `project_skill` WRITE;
/*!40000 ALTER TABLE `project_skill` DISABLE KEYS */;
INSERT INTO `project_skill` VALUES (1,5),(2,3),(2,4),(2,5);
/*!40000 ALTER TABLE `project_skill` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `project_tech_stack`
--

DROP TABLE IF EXISTS `project_tech_stack`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `project_tech_stack` (
  `project_id` int(11) NOT NULL,
  `tech_stack` varchar(60) NOT NULL,
  PRIMARY KEY (`project_id`,`tech_stack`),
  CONSTRAINT `fk_project_tech_project` FOREIGN KEY (`project_id`) REFERENCES `project` (`project_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `project_tech_stack`
--

LOCK TABLES `project_tech_stack` WRITE;
/*!40000 ALTER TABLE `project_tech_stack` DISABLE KEYS */;
INSERT INTO `project_tech_stack` VALUES (1,'FastAPI'),(1,'MySQL'),(1,'Python'),(1,'React'),(2,'JavaScript'),(2,'React'),(4,'css'),(4,'javascript'),(4,'nextjs'),(4,'sql'),(4,'supabase'),(4,'typescirpt');
/*!40000 ALTER TABLE `project_tech_stack` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `reacts`
--

DROP TABLE IF EXISTS `reacts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `reacts` (
  `user_id` int(11) NOT NULL,
  `post_id` int(11) NOT NULL,
  `reaction_type` varchar(30) NOT NULL,
  PRIMARY KEY (`user_id`,`post_id`),
  KEY `fk_reacts_post` (`post_id`),
  CONSTRAINT `fk_reacts_post` FOREIGN KEY (`post_id`) REFERENCES `post` (`post_id`) ON DELETE CASCADE,
  CONSTRAINT `fk_reacts_user` FOREIGN KEY (`user_id`) REFERENCES `user` (`user_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `reacts`
--

LOCK TABLES `reacts` WRITE;
/*!40000 ALTER TABLE `reacts` DISABLE KEYS */;
INSERT INTO `reacts` VALUES (1,1,'wow'),(1,2,'love'),(1,3,'wow'),(2,1,'like'),(2,2,'like'),(3,1,'love'),(5,3,'wow'),(5,8,'love');
/*!40000 ALTER TABLE `reacts` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `skill`
--

DROP TABLE IF EXISTS `skill`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `skill` (
  `skill_id` int(11) NOT NULL AUTO_INCREMENT,
  `skill_name` varchar(80) NOT NULL,
  `category` varchar(50) DEFAULT NULL,
  PRIMARY KEY (`skill_id`),
  UNIQUE KEY `skill_name` (`skill_name`)
) ENGINE=InnoDB AUTO_INCREMENT=33 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `skill`
--

LOCK TABLES `skill` WRITE;
/*!40000 ALTER TABLE `skill` DISABLE KEYS */;
INSERT INTO `skill` VALUES (1,'Python','Language'),(2,'SQL','Database'),(3,'React','Frontend'),(4,'JavaScript','Language'),(5,'FastAPI','Backend'),(6,'Java','Language'),(7,'C++','Language'),(8,'TypeScript','Language'),(9,'Node.js','Backend'),(10,'Flask','Backend'),(11,'Django','Backend'),(12,'Express','Backend'),(13,'HTML','Frontend'),(14,'CSS','Frontend'),(15,'Next.js','Frontend'),(16,'Tailwind CSS','Frontend'),(17,'MySQL','Database'),(18,'PostgreSQL','Database'),(19,'MongoDB','Database'),(20,'Redis','Database'),(21,'AWS','Cloud'),(22,'Azure','Cloud'),(23,'Google Cloud','Cloud'),(24,'Docker','DevOps'),(25,'Kubernetes','DevOps'),(26,'Git','Tools'),(27,'Linux','Tools'),(28,'Cybersecurity','Security'),(29,'OWASP','Security'),(30,'Authentication','Security'),(31,'Machine Learning','AI'),(32,'Data Analysis','AI');
/*!40000 ALTER TABLE `skill` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `story`
--

DROP TABLE IF EXISTS `story`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `story` (
  `story_id` int(11) NOT NULL AUTO_INCREMENT,
  `title` varchar(150) NOT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `project_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  PRIMARY KEY (`story_id`),
  KEY `fk_story_project` (`project_id`),
  KEY `fk_story_user` (`user_id`),
  CONSTRAINT `fk_story_project` FOREIGN KEY (`project_id`) REFERENCES `project` (`project_id`) ON DELETE CASCADE,
  CONSTRAINT `fk_story_user` FOREIGN KEY (`user_id`) REFERENCES `user` (`user_id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `story`
--

LOCK TABLES `story` WRITE;
/*!40000 ALTER TABLE `story` DISABLE KEYS */;
INSERT INTO `story` VALUES (1,'How DevBook started','2026-11-20 18:00:00','2026-11-21 09:30:00',1,1),(2,'Campus Mart launch notes','2026-10-25 14:00:00','2026-10-25 14:00:00',2,2),(4,'devArena','2026-12-17 01:11:34','2026-12-17 01:11:34',4,5);
/*!40000 ALTER TABLE `story` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user`
--

DROP TABLE IF EXISTS `user`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `user` (
  `user_id` int(11) NOT NULL AUTO_INCREMENT,
  `full_name` varchar(100) NOT NULL,
  `email` varchar(120) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `bio` text DEFAULT NULL,
  `github_url` varchar(255) DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `avatar_url` varchar(255) DEFAULT NULL,
  `linkedin_url` varchar(255) DEFAULT NULL,
  `facebook_url` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`user_id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user`
--

LOCK TABLES `user` WRITE;
/*!40000 ALTER TABLE `user` DISABLE KEYS */;
INSERT INTO `user` VALUES (1,'Ayesha Rahman','ayesha@devbook.test','REMOVED_PASSWORD_HASH','Backend developer. Loves SQL and APIs.','https://github.com','2026-11-01 10:00:00','/uploads/638482fd45f242bfb430653973e30f83.png','https://www.linkedin.com','https://www.facebook.com'),(2,'Rafiul Islam','rafiul@devbook.test','REMOVED_PASSWORD_HASH','Frontend developer. React and UI.','https://github.com','2026-11-02 11:00:00',NULL,'https://www.linkedin.com','https://www.facebook.com'),(3,'Nabila Chowdhury','nabila@devbook.test','REMOVED_PASSWORD_HASH','Full-stack student. CSE370 project.','https://github.com','2026-11-03 12:00:00',NULL,'https://www.linkedin.com','https://www.facebook.com'),(5,'Emtiaz Ahmed Siam','bolbona@gmail.com','REMOVED_PASSWORD_HASH','A human being','https://github.com/emas15','2026-12-16 23:59:20','/uploads/e1f8cbe8b76e47879a1045a9c0480fcc.jpg',NULL,NULL);
/*!40000 ALTER TABLE `user` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user_skill`
--

DROP TABLE IF EXISTS `user_skill`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `user_skill` (
  `user_id` int(11) NOT NULL,
  `skill_id` int(11) NOT NULL,
  `proficiency_level` varchar(30) NOT NULL,
  PRIMARY KEY (`user_id`,`skill_id`),
  KEY `fk_user_skill_skill` (`skill_id`),
  CONSTRAINT `fk_user_skill_skill` FOREIGN KEY (`skill_id`) REFERENCES `skill` (`skill_id`) ON DELETE CASCADE,
  CONSTRAINT `fk_user_skill_user` FOREIGN KEY (`user_id`) REFERENCES `user` (`user_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_skill`
--

LOCK TABLES `user_skill` WRITE;
/*!40000 ALTER TABLE `user_skill` DISABLE KEYS */;
INSERT INTO `user_skill` VALUES (1,1,'Advanced'),(1,2,'Advanced'),(1,5,'Intermediate'),(1,22,'Advanced'),(2,2,'Beginner'),(2,3,'Advanced'),(2,4,'Advanced'),(3,1,'Intermediate'),(3,2,'Intermediate'),(3,3,'Beginner'),(3,4,'Intermediate'),(5,2,'Intermediate'),(5,3,'Beginner'),(5,4,'Intermediate'),(5,5,'Intermediate'),(5,6,'Intermediate'),(5,13,'Intermediate'),(5,14,'Intermediate'),(5,21,'Intermediate'),(5,27,'Intermediate');
/*!40000 ALTER TABLE `user_skill` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-22 15:29:10
