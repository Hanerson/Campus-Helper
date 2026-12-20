-- MySQL dump 10.13  Distrib 8.4.8, for Win64 (x86_64)
--
-- Host: localhost    Database: campus_helper
-- ------------------------------------------------------
-- Server version	8.4.8

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `notification`
--

DROP TABLE IF EXISTS `notification`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `notification` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `receiver_stu_id` varchar(20) NOT NULL COMMENT '接收人学号',
  `sender_stu_id` varchar(20) DEFAULT NULL COMMENT '发送人学号（可选）',
  `type` varchar(50) NOT NULL COMMENT '通知类型: RATING_RECEIVED-收到评价, TASK_COMPLETED-任务完成等',
  `title` varchar(100) NOT NULL COMMENT '通知标题',
  `content` text NOT NULL COMMENT '通知内容',
  `related_id` bigint DEFAULT NULL COMMENT '关联ID（如任务ID、评价ID等）',
  `is_read` tinyint(1) DEFAULT '0' COMMENT '是否已读: 0-未读, 1-已读',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_receiver` (`receiver_stu_id`),
  KEY `idx_is_read` (`is_read`),
  KEY `idx_created_at` (`created_at`)
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='用户通知表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `notification`
--

/*!40000 ALTER TABLE `notification` DISABLE KEYS */;
/*!40000 ALTER TABLE `notification` ENABLE KEYS */;

--
-- Table structure for table `task`
--

DROP TABLE IF EXISTS `task`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `task` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '任务唯一自增主键ID',
  `title` varchar(128) NOT NULL COMMENT '任务标题',
  `description` text NOT NULL COMMENT '任务详细描述',
  `location` varchar(128) NOT NULL COMMENT '任务地点（如：计算机系馆、教学楼A区）',
  `price` varchar(32) NOT NULL DEFAULT '免费' COMMENT '报酬/价格（如：￥30、一杯咖啡、长期）',
  `is_urgent` tinyint DEFAULT '0' COMMENT '是否加急：0普通，1加急',
  `publisher_stuID` varchar(32) NOT NULL COMMENT '发布人学号，关联 user 表的 stuID',
  `accepter_stuID` varchar(32) DEFAULT NULL COMMENT '接单人学号',
  `completion_status` tinyint DEFAULT '0' COMMENT '完成状态: 0-未接单, 1-已接单, 2-待确认, 3-已完成',
  `category` varchar(64) NOT NULL COMMENT '任务分类（代取快递/打印资料/寻找队友/学术讨论等）',
  `contact_info` varchar(128) DEFAULT NULL COMMENT '独立联系方式（可选，不想公开微信时单独填写）',
  `requirement_detail` text COMMENT '具体要求说明',
  `images` text COMMENT '任务相关图片URL，多张图使用逗号分隔',
  `start_time` datetime DEFAULT NULL COMMENT '互助开始/执行时间',
  `end_time` datetime DEFAULT NULL COMMENT '互助截止时间',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '任务发布创建时间',
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '任务信息更新时间',
  PRIMARY KEY (`id`),
  KEY `fk_task_publisher` (`publisher_stuID`),
  CONSTRAINT `fk_task_publisher` FOREIGN KEY (`publisher_stuID`) REFERENCES `user` (`stuID`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=28 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='校园互助任务大厅表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `task`
--

/*!40000 ALTER TABLE `task` DISABLE KEYS */;
/*!40000 ALTER TABLE `task` ENABLE KEYS */;

--
-- Table structure for table `task_acceptance`
--

DROP TABLE IF EXISTS `task_acceptance`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `task_acceptance` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `task_id` bigint NOT NULL COMMENT '任务ID',
  `accepter_stu_id` varchar(32) NOT NULL COMMENT '接单人学号',
  `status` tinyint NOT NULL DEFAULT '0' COMMENT '状态: 0-已接单, 1-待发布人确认完成, 2-已完成, 3-已取消',
  `accepted_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '接单时间',
  `completed_at` datetime DEFAULT NULL COMMENT '完成时间',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_task_accepter` (`task_id`,`accepter_stu_id`),
  KEY `idx_task_id` (`task_id`),
  KEY `idx_accepter_stu_id` (`accepter_stu_id`),
  KEY `idx_status` (`status`),
  CONSTRAINT `fk_acceptance_task` FOREIGN KEY (`task_id`) REFERENCES `task` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_acceptance_user` FOREIGN KEY (`accepter_stu_id`) REFERENCES `user` (`stuID`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='任务接单记录表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `task_acceptance`
--

/*!40000 ALTER TABLE `task_acceptance` DISABLE KEYS */;
/*!40000 ALTER TABLE `task_acceptance` ENABLE KEYS */;

--
-- Table structure for table `task_rating`
--

DROP TABLE IF EXISTS `task_rating`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `task_rating` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `task_id` bigint NOT NULL,
  `rater_stu_id` varchar(20) NOT NULL,
  `ratee_stu_id` varchar(20) NOT NULL,
  `rater_role` varchar(20) NOT NULL,
  `rating` int NOT NULL,
  `comment` text,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `id` (`id`),
  UNIQUE KEY `task_id` (`task_id`,`rater_stu_id`,`rater_role`),
  UNIQUE KEY `unique_task_rater` (`task_id`,`rater_stu_id`),
  CONSTRAINT `task_rating_chk_1` CHECK (((`rating` >= 1) and (`rating` <= 10)))
) ENGINE=InnoDB AUTO_INCREMENT=16 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `task_rating`
--

/*!40000 ALTER TABLE `task_rating` DISABLE KEYS */;
/*!40000 ALTER TABLE `task_rating` ENABLE KEYS */;

--
-- Table structure for table `user`
--

DROP TABLE IF EXISTS `user`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `user` (
  `id` int NOT NULL AUTO_INCREMENT,
  `stuID` varchar(32) NOT NULL,
  `email` varchar(64) NOT NULL,
  `password` varchar(64) NOT NULL,
  `role` varchar(20) NOT NULL DEFAULT 'user',
  PRIMARY KEY (`id`),
  UNIQUE KEY `stuID` (`stuID`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user`
--

/*!40000 ALTER TABLE `user` DISABLE KEYS */;
/*!40000 ALTER TABLE `user` ENABLE KEYS */;

--
-- Table structure for table `user_profile`
--

DROP TABLE IF EXISTS `user_profile`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_profile` (
  `stu_id` varchar(32) NOT NULL,
  `nickname` varchar(32) NOT NULL,
  `avatar_url` varchar(255) DEFAULT NULL,
  `campus` varchar(16) DEFAULT NULL,
  `department` varchar(64) DEFAULT NULL,
  `bio` varchar(255) DEFAULT NULL,
  `contact_wex` varchar(64) DEFAULT NULL,
  `score` int DEFAULT '0',
  `tasks_completed` int DEFAULT '0',
  PRIMARY KEY (`stu_id`),
  CONSTRAINT `user_profile_ibfk_1` FOREIGN KEY (`stu_id`) REFERENCES `user` (`stuID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_profile`
--

/*!40000 ALTER TABLE `user_profile` DISABLE KEYS */;
/*!40000 ALTER TABLE `user_profile` ENABLE KEYS */;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Seed data is generated relative to the moment this file is loaded.

-- BEGIN GENERATED SEED DATA
-- 以下数据由 scripts/seed/generate-seed.mjs 生成，请勿手工修改。
-- 25 位用户（24 位学生 + 1 位管理员）、50 条任务及配套的接单、评价、通知。
-- 所有时间戳均相对数据库加载时刻生成，部署日期不会影响任务大厅。
-- 本文件在 V7/V8 之前加载，因此 INSERT 中不含 task.version 和 user_profile.composite_score。
SET NAMES utf8mb4;

INSERT INTO `user` (`id`, `stuID`, `email`, `password`, `role`) VALUES
(1,'241250001','241250001@smail.nju.edu.cn','$2a$10$Jh6MbE8u.ejuc.wMG1RsxOC2U73wsmGFoBxklC67eAG/3SmZiuCV.','user'),
(2,'241250002','241250002@smail.nju.edu.cn','$2a$10$Jh6MbE8u.ejuc.wMG1RsxOC2U73wsmGFoBxklC67eAG/3SmZiuCV.','user'),
(3,'241250003','241250003@smail.nju.edu.cn','$2a$10$Jh6MbE8u.ejuc.wMG1RsxOC2U73wsmGFoBxklC67eAG/3SmZiuCV.','user'),
(4,'241250004','241250004@smail.nju.edu.cn','$2a$10$Jh6MbE8u.ejuc.wMG1RsxOC2U73wsmGFoBxklC67eAG/3SmZiuCV.','user'),
(5,'241250005','241250005@smail.nju.edu.cn','$2a$10$Jh6MbE8u.ejuc.wMG1RsxOC2U73wsmGFoBxklC67eAG/3SmZiuCV.','user'),
(6,'241250006','241250006@smail.nju.edu.cn','$2a$10$Jh6MbE8u.ejuc.wMG1RsxOC2U73wsmGFoBxklC67eAG/3SmZiuCV.','user'),
(7,'241250007','241250007@smail.nju.edu.cn','$2a$10$Jh6MbE8u.ejuc.wMG1RsxOC2U73wsmGFoBxklC67eAG/3SmZiuCV.','user'),
(8,'241250008','241250008@smail.nju.edu.cn','$2a$10$Jh6MbE8u.ejuc.wMG1RsxOC2U73wsmGFoBxklC67eAG/3SmZiuCV.','user'),
(9,'241250009','241250009@smail.nju.edu.cn','$2a$10$Jh6MbE8u.ejuc.wMG1RsxOC2U73wsmGFoBxklC67eAG/3SmZiuCV.','user'),
(10,'241250010','241250010@smail.nju.edu.cn','$2a$10$Jh6MbE8u.ejuc.wMG1RsxOC2U73wsmGFoBxklC67eAG/3SmZiuCV.','user'),
(11,'241250011','241250011@smail.nju.edu.cn','$2a$10$Jh6MbE8u.ejuc.wMG1RsxOC2U73wsmGFoBxklC67eAG/3SmZiuCV.','user'),
(12,'241250012','241250012@smail.nju.edu.cn','$2a$10$Jh6MbE8u.ejuc.wMG1RsxOC2U73wsmGFoBxklC67eAG/3SmZiuCV.','user'),
(13,'241250013','241250013@smail.nju.edu.cn','$2a$10$Jh6MbE8u.ejuc.wMG1RsxOC2U73wsmGFoBxklC67eAG/3SmZiuCV.','user'),
(14,'241250014','241250014@smail.nju.edu.cn','$2a$10$Jh6MbE8u.ejuc.wMG1RsxOC2U73wsmGFoBxklC67eAG/3SmZiuCV.','user'),
(15,'241250015','241250015@smail.nju.edu.cn','$2a$10$Jh6MbE8u.ejuc.wMG1RsxOC2U73wsmGFoBxklC67eAG/3SmZiuCV.','user'),
(16,'241250016','241250016@smail.nju.edu.cn','$2a$10$Jh6MbE8u.ejuc.wMG1RsxOC2U73wsmGFoBxklC67eAG/3SmZiuCV.','user'),
(17,'241250017','241250017@smail.nju.edu.cn','$2a$10$Jh6MbE8u.ejuc.wMG1RsxOC2U73wsmGFoBxklC67eAG/3SmZiuCV.','user'),
(18,'241250018','241250018@smail.nju.edu.cn','$2a$10$Jh6MbE8u.ejuc.wMG1RsxOC2U73wsmGFoBxklC67eAG/3SmZiuCV.','user'),
(19,'241250019','241250019@smail.nju.edu.cn','$2a$10$Jh6MbE8u.ejuc.wMG1RsxOC2U73wsmGFoBxklC67eAG/3SmZiuCV.','user'),
(20,'241250020','241250020@smail.nju.edu.cn','$2a$10$Jh6MbE8u.ejuc.wMG1RsxOC2U73wsmGFoBxklC67eAG/3SmZiuCV.','user'),
(21,'241250021','241250021@smail.nju.edu.cn','$2a$10$Jh6MbE8u.ejuc.wMG1RsxOC2U73wsmGFoBxklC67eAG/3SmZiuCV.','user'),
(22,'241250022','241250022@smail.nju.edu.cn','$2a$10$Jh6MbE8u.ejuc.wMG1RsxOC2U73wsmGFoBxklC67eAG/3SmZiuCV.','user'),
(23,'241250023','241250023@smail.nju.edu.cn','$2a$10$Jh6MbE8u.ejuc.wMG1RsxOC2U73wsmGFoBxklC67eAG/3SmZiuCV.','user'),
(24,'241250024','241250024@smail.nju.edu.cn','$2a$10$Jh6MbE8u.ejuc.wMG1RsxOC2U73wsmGFoBxklC67eAG/3SmZiuCV.','user'),
(25,'241250000','241250000@smail.nju.edu.cn','$2a$10$Jh6MbE8u.ejuc.wMG1RsxOC2U73wsmGFoBxklC67eAG/3SmZiuCV.','admin');

INSERT INTO `user_profile` (`stu_id`, `nickname`, `avatar_url`, `campus`, `department`, `bio`, `contact_wex`, `score`, `tasks_completed`) VALUES
('241250001','林知夏',NULL,'仙林校区','软件学院','大二，喜欢帮同学跑腿，也在找一起做项目的队友。',NULL,0,0),
('241250002','陈砚舟',NULL,'鼓楼校区','计算机学院','经常泡在计算机系馆，顺手帮带饭。',NULL,0,0),
('241250003','周清和',NULL,'仙林校区','人工智能学院','研一，做视觉方向，周末常在实验室。',NULL,0,0),
('241250004','苏晚晴',NULL,'鼓楼校区','文学院','喜欢读书和写点东西，偶尔接文案类的小活。',NULL,0,0),
('241250005','顾承宇',NULL,'仙林校区','电子科学与工程学院','会修点小电器，宿舍楼下常年放着工具箱。',NULL,0,0),
('241250006','沈书宁',NULL,'鼓楼校区','商学院','大四找工作中，时间比较灵活，常帮取快递。',NULL,0,0),
('241250007','许嘉禾',NULL,'仙林校区','网络空间安全学院','对网络和系统配置比较熟，欢迎来问。',NULL,0,0),
('241250008','叶向晨',NULL,'浦口校区','化学化工学院','实验室常客，偶尔帮同学带饭和取件。',NULL,0,0),
('241250009','江若彤',NULL,'仙林校区','外国语学院','英语专业，愿意帮忙看看作文和口语。',NULL,0,0),
('241250010','陆景明',NULL,'鼓楼校区','法学院','作息规律，早上常在图书馆三楼靠窗。',NULL,0,0),
('241250011','唐予安',NULL,'仙林校区','数学系','喜欢把题目讲明白，高数和线代都可以问。',NULL,0,0),
('241250012','宋亦舟',NULL,'鼓楼校区','新闻传播学院','会拍点照片和剪视频，社团活动常找我。',NULL,0,0),
('241250013','韩思远',NULL,'仙林校区','软件学院','大三，做过几个课程项目，平时也接跑腿和打印。',NULL,0,0),
('241250014','白露',NULL,'仙林校区','生命科学学院','实验排得满，喜欢在食堂顺路帮人带饭。',NULL,0,0),
('241250015','秦望舒',NULL,'鼓楼校区','历史学院','硕士在读，常在图书馆查资料，时间比较自由。',NULL,0,0),
('241250016','方既明',NULL,'浦口校区','环境学院','有辆小电驴，浦口校区的件基本都能顺路。',NULL,0,0),
('241250017','罗嘉树',NULL,'仙林校区','物理学院','喜欢动手做实验，也帮同学装过几次系统。',NULL,0,0),
('241250018','温以宁',NULL,'鼓楼校区','哲学系','阅读量大，接论文校对和资料整理。',NULL,0,0),
('241250019','程亦航',NULL,'仙林校区','工程管理学院','会做海报和排版，社团的活接得比较多。',NULL,0,0),
('241250020','夏知微',NULL,'浦口校区','地理与海洋科学学院','经常往返浦口和仙林，顺路带东西很方便。',NULL,0,0),
('241250021','邵闻远',NULL,'仙林校区','大气科学学院','早上起得早，习惯帮同学占座和带早餐。',NULL,0,0),
('241250022','贺清越',NULL,'鼓楼校区','建筑与城市规划学院','画图和排版都还行，常接设计类的小任务。',NULL,0,0),
('241250023','严星野',NULL,'仙林校区','天文与空间科学学院','晚上常在天文台，白天在仙林上课。',NULL,0,0),
('241250024','邱雨桐',NULL,'鼓楼校区','医学院','课业紧张，偶尔找人帮忙带饭和取快递。',NULL,0,0),
('241250000','平台管理员',NULL,'仙林校区','软件学院','负责校园互助平台的日常运营与内容审核。',NULL,0,0);

INSERT INTO `task` (`id`, `title`, `description`, `location`, `price`, `is_urgent`, `publisher_stuID`, `accepter_stuID`, `completion_status`, `category`, `contact_info`, `requirement_detail`, `images`, `start_time`, `end_time`, `created_at`, `updated_at`) VALUES
(1,'帮忙从三组团菜鸟驿站取两个快递','两个件，其中一个贴了易碎标签，麻烦轻拿轻放，送到三组团 5 栋楼下。','仙林校区三组团菜鸟驿站','5',1,'241250013',NULL,0,'代取快递','微信：nju_0013','取件码 8-2-3017 和 8-2-3325，晚上八点前都可以。','["/images/campus/nju-gate-emblem.png","/images/campus/nju-campus-courtyard.jpg"]',NULL,DATE_ADD(NOW(), INTERVAL 4311 MINUTE),DATE_SUB(NOW(), INTERVAL 4377 MINUTE),DATE_SUB(NOW(), INTERVAL 4377 MINUTE)),
(2,'去四组团快递柜取一件京东包裹','一个中等大小的纸箱，下课顺路取一下，送到四组团 12 栋门厅。','仙林校区四组团快递柜','6',0,'241250013','241250023',1,'代取快递','微信：nju_0013','柜号是 4 号柜 18 号格，取件码稍后私聊。','["/images/campus/nju-campus-courtyard.jpg"]',DATE_SUB(NOW(), INTERVAL 9086 MINUTE),DATE_ADD(NOW(), INTERVAL 10244 MINUTE),DATE_SUB(NOW(), INTERVAL 10106 MINUTE),DATE_SUB(NOW(), INTERVAL 9086 MINUTE)),
(3,'北园快递收发室代取顺丰文件袋','一份顺丰文件袋，里面是实习三方协议，务必别折。送到南园教学楼一楼门口。','鼓楼校区北园快递收发室','5',1,'241250012','241250011',2,'代取快递','微信：nju_0012','报手机号后四位 2207 领取，下午四点前最好。','["/images/campus/nju-gate-emblem.png","/images/campus/nju-campus-courtyard.jpg"]',DATE_SUB(NOW(), INTERVAL 3203 MINUTE),DATE_ADD(NOW(), INTERVAL 7257 MINUTE),DATE_SUB(NOW(), INTERVAL 4223 MINUTE),DATE_SUB(NOW(), INTERVAL 360 MINUTE)),
(4,'浦口驿站取一箱牛奶','一箱 12 盒的纯牛奶，有点重，麻烦带个小推车或者两个人一起。送到浦口 6 栋楼下。','浦口校区快递驿站','8',0,'241250016','241250008',3,'代取快递','微信：nju_0016','取件码 6612，箱子外包装可能有点压，麻烦检查一下。','["/images/campus/nju-campus-courtyard.jpg"]',DATE_SUB(NOW(), INTERVAL 16806 MINUTE),DATE_SUB(NOW(), INTERVAL 2840 MINUTE),DATE_SUB(NOW(), INTERVAL 17226 MINUTE),DATE_SUB(NOW(), INTERVAL 15486 MINUTE)),
(5,'帮忙取两件拼多多小件','两个小包裹，都不重，一个在 A 区货架，一个在 C 区。送到二组团 7 栋。','仙林校区三组团菜鸟驿站','4',0,'241250013','241250021',4,'代取快递','微信：nju_0013','取件码 2-5-114 和 3-1-908，六点之后我都在宿舍。','["/images/campus/nju-gate-emblem.png","/images/campus/nju-campus-courtyard.jpg"]',DATE_SUB(NOW(), INTERVAL 17395 MINUTE),DATE_SUB(NOW(), INTERVAL 3022 MINUTE),DATE_SUB(NOW(), INTERVAL 17935 MINUTE),DATE_SUB(NOW(), INTERVAL 15175 MINUTE)),
(6,'从一食堂带一份黄焖鸡米饭','一份黄焖鸡米饭，微辣，不要香菜，帮忙带回二组团 9 栋 302。','仙林校区一食堂','7',1,'241250011','241250013',1,'代买代办','微信：nju_0011','用你的校园卡先付，小票拍给我，微信马上转你。','["/images/campus/nju-campus-courtyard.jpg"]',DATE_SUB(NOW(), INTERVAL 3002 MINUTE),DATE_ADD(NOW(), INTERVAL 2785 MINUTE),DATE_SUB(NOW(), INTERVAL 3482 MINUTE),DATE_SUB(NOW(), INTERVAL 3002 MINUTE)),
(7,'帮忙去教育超市买两节 7 号电池','南孚 7 号电池两节，再带一包抽纸，送到计算机系馆 B 区 205。','仙林校区教育超市','5',0,'241250013','241250019',2,'代买代办','微信：nju_0013','总共大概十几块，小票留着我转你。','["/images/campus/nju-gate-emblem.png","/images/campus/nju-campus-courtyard.jpg"]',DATE_SUB(NOW(), INTERVAL 6059 MINUTE),DATE_ADD(NOW(), INTERVAL 12859 MINUTE),DATE_SUB(NOW(), INTERVAL 7199 MINUTE),DATE_SUB(NOW(), INTERVAL 300 MINUTE)),
(8,'代交一份纸质实习材料到院办','一个牛皮纸档案袋，交到费彝民楼 3 楼院办公室李老师桌上，五点前必须到。','鼓楼校区费彝民楼','10',1,'241250024','241250008',3,'代买代办','微信：nju_0024','材料已经封好，袋子上写了我的名字和学号。','["/images/campus/nju-campus-courtyard.jpg"]',DATE_SUB(NOW(), INTERVAL 12416 MINUTE),DATE_SUB(NOW(), INTERVAL 3045 MINUTE),DATE_SUB(NOW(), INTERVAL 12896 MINUTE),DATE_SUB(NOW(), INTERVAL 11216 MINUTE)),
(9,'帮忙在图书馆占个靠窗座位','三楼靠窗、有插座的位置，早上八点前占好，我八点半到。','仙林校区杜厦图书馆','6',1,'241250001','241250013',4,'代买代办','微信：nju_0001','拿一本《算法导论》放在桌上就行，我到了联系你。','["/images/campus/nju-gate-emblem.png","/images/campus/nju-campus-courtyard.jpg"]',DATE_SUB(NOW(), INTERVAL 16751 MINUTE),DATE_SUB(NOW(), INTERVAL 4271 MINUTE),DATE_SUB(NOW(), INTERVAL 17171 MINUTE),DATE_SUB(NOW(), INTERVAL 15671 MINUTE)),
(10,'代买一杯冰美式和一份三明治','瑞幸冰美式不加糖，再要一个火腿三明治，送到方肇周体育馆北门。','仙林校区敬文学生活动中心','9',0,'241250017','241250013',2,'代买代办','微信：nju_0017','我九点半训练结束，正好渴了，谢谢。','["/images/campus/nju-campus-courtyard.jpg"]',DATE_SUB(NOW(), INTERVAL 14160 MINUTE),DATE_ADD(NOW(), INTERVAL 7039 MINUTE),DATE_SUB(NOW(), INTERVAL 14580 MINUTE),DATE_SUB(NOW(), INTERVAL 60 MINUTE)),
(11,'打印 30 页实验报告并装订','黑白双面，左上角订书钉装订，下午三点前放到计算机系馆 A302。','仙林校区图书馆一楼打印店','4',0,'241250009',NULL,0,'打印复印','微信：nju_0009','文件已经发到打印店邮箱，报我的学号后四位即可。','["/images/campus/nju-rock-garden.jpg","/images/campus/nju-xianlin-building.jpg"]',NULL,DATE_ADD(NOW(), INTERVAL 4157 MINUTE),DATE_SUB(NOW(), INTERVAL 1825 MINUTE),DATE_SUB(NOW(), INTERVAL 1825 MINUTE)),
(12,'复印一份 60 页课程讲义','单面复印，按页码顺序装订成册，送到南园教学楼 201 教室讲台。','鼓楼校区南园打印店','6',0,'241250018','241250002',3,'打印复印','微信：nju_0018','原讲义在我桌上，麻烦先联系我拿一下。','["/images/campus/nju-xianlin-building.jpg"]',DATE_SUB(NOW(), INTERVAL 13992 MINUTE),DATE_SUB(NOW(), INTERVAL 4306 MINUTE),DATE_SUB(NOW(), INTERVAL 14412 MINUTE),DATE_SUB(NOW(), INTERVAL 12972 MINUTE)),
(13,'彩打三张 6 寸证件照排版','三张蓝色底证件照排版到一张 6 寸相纸，要清晰，明天上午要用。','仙林校区三组团文印店','8',1,'241250005','241250022',4,'打印复印','微信：nju_0005','照片文件微信发你，麻烦先去店里问下能不能立刻取。','["/images/campus/nju-rock-garden.jpg","/images/campus/nju-xianlin-building.jpg"]',DATE_SUB(NOW(), INTERVAL 8044 MINUTE),DATE_SUB(NOW(), INTERVAL 2724 MINUTE),DATE_SUB(NOW(), INTERVAL 8764 MINUTE),DATE_SUB(NOW(), INTERVAL 6664 MINUTE)),
(14,'帮忙打印并盖章一份在读证明','在读证明模板已填好，打印两份后去研究生院盖章，下午五点前送回。','鼓楼校区行政楼','12',1,'241250006','241250022',1,'打印复印','微信：nju_0006','盖章窗口在行政楼 208，周三下午不办公。','["/images/campus/nju-xianlin-building.jpg"]',DATE_SUB(NOW(), INTERVAL 8337 MINUTE),DATE_ADD(NOW(), INTERVAL 2707 MINUTE),DATE_SUB(NOW(), INTERVAL 8817 MINUTE),DATE_SUB(NOW(), INTERVAL 8337 MINUTE)),
(15,'高数期中前帮忙讲两道极限题','两道夹逼定理的题卡住了，希望有人能讲清楚思路，大概半小时。','仙林校区杜厦图书馆研讨间','30',0,'241250009','241250008',1,'学习互助','微信：nju_0009','周三晚上七点，杜厦图书馆二楼研讨间，我请一杯奶茶。','["/images/campus/nju-rock-garden.jpg","/images/campus/nju-xianlin-building.jpg"]',DATE_SUB(NOW(), INTERVAL 12296 MINUTE),DATE_ADD(NOW(), INTERVAL 11440 MINUTE),DATE_SUB(NOW(), INTERVAL 13376 MINUTE),DATE_SUB(NOW(), INTERVAL 12296 MINUTE)),
(16,'帮忙批改一份英语六级作文','一篇 180 词的六级作文，希望帮忙看看语法和结构，给些修改建议。','鼓楼校区南园教学楼','15',0,'241250018',NULL,0,'学习互助','微信：nju_0018','作文拍照发你，不需要润色成范文，指出问题就行。','["/images/campus/nju-xianlin-building.jpg"]',NULL,DATE_ADD(NOW(), INTERVAL 14552 MINUTE),DATE_SUB(NOW(), INTERVAL 670 MINUTE),DATE_SUB(NOW(), INTERVAL 670 MINUTE)),
(17,'找一位会线性代数的同学答疑','矩阵相似对角化这块没听懂，想找同专业的同学当面讲一遍，一小时左右。','仙林校区教学楼','25',1,'241250003',NULL,0,'学习互助','微信：nju_0003','周六下午有空都行，地点可以约在仙林教学楼二区。','["/images/campus/nju-rock-garden.jpg","/images/campus/nju-xianlin-building.jpg"]',NULL,DATE_ADD(NOW(), INTERVAL 5900 MINUTE),DATE_SUB(NOW(), INTERVAL 6002 MINUTE),DATE_SUB(NOW(), INTERVAL 6002 MINUTE)),
(18,'帮忙整理一份课程复习提纲','把老师最后一节课画的 20 个重点整理成一份一页纸的提纲，周末前给我。','浦口校区教学楼','20',0,'241250016',NULL,0,'学习互助','微信：nju_0016','课件和笔记我打包发你，按章节列清楚就行。','["/images/campus/nju-xianlin-building.jpg"]',NULL,DATE_ADD(NOW(), INTERVAL 4363 MINUTE),DATE_SUB(NOW(), INTERVAL 2810 MINUTE),DATE_SUB(NOW(), INTERVAL 2810 MINUTE)),
(19,'笔记本风扇异响帮忙清灰','联想小新，最近风扇声音很大，想请会拆机的同学帮忙清灰换硅脂。','仙林校区三组团宿舍','25',0,'241250013','241250011',3,'技术求助','微信：nju_0013','工具我可以借到，硅脂我买好了，周五晚上宿舍有空。','["/images/campus/nju-rock-garden.jpg","/images/campus/nju-xianlin-building.jpg"]',DATE_SUB(NOW(), INTERVAL 10634 MINUTE),DATE_SUB(NOW(), INTERVAL 2702 MINUTE),DATE_SUB(NOW(), INTERVAL 11834 MINUTE),DATE_SUB(NOW(), INTERVAL 8954 MINUTE)),
(20,'帮忙配置 Java 和 Maven 开发环境','新电脑装不上 JDK，环境变量也配乱了，想请人远程或者当面弄一下。','鼓楼校区计算机系馆','20',1,'241250024',NULL,0,'技术求助','微信：nju_0024','我用的是 Windows 11，装的是 JDK 21，远程投屏也可以。','["/images/campus/nju-xianlin-building.jpg"]',NULL,DATE_ADD(NOW(), INTERVAL 4471 MINUTE),DATE_SUB(NOW(), INTERVAL 6296 MINUTE),DATE_SUB(NOW(), INTERVAL 6296 MINUTE)),
(21,'宿舍路由器连不上校园网','路由器重置后一直拨号失败，网线插口也确认过了，想请教一下怎么设置。','浦口校区 8 栋','15',1,'241250008',NULL,0,'技术求助','微信：nju_0008','路由器是 TP-Link，学校要求锐捷认证，可能卡在这一步。','["/images/campus/nju-rock-garden.jpg","/images/campus/nju-xianlin-building.jpg"]',NULL,DATE_ADD(NOW(), INTERVAL 11613 MINUTE),DATE_SUB(NOW(), INTERVAL 6082 MINUTE),DATE_SUB(NOW(), INTERVAL 6082 MINUTE)),
(22,'帮忙修复一份打不开的 Excel 表格','一个 12MB 的 xlsx 文件，用 WPS 打开提示文件损坏，里面有实验数据。','仙林校区计算机系馆','18',0,'241250009',NULL,0,'技术求助','微信：nju_0009','文件我发你，能恢复多少算多少，最好今晚。','["/images/campus/nju-xianlin-building.jpg"]',NULL,DATE_ADD(NOW(), INTERVAL 10140 MINUTE),DATE_SUB(NOW(), INTERVAL 118 MINUTE),DATE_SUB(NOW(), INTERVAL 118 MINUTE)),
(23,'找一位队友一起做数据库大作业','课程设计要求做一个图书管理系统，我负责后端，想找一位会前端或者写文档的同学。','仙林校区计算机系馆','10',0,'241250001',NULL,0,'寻找队友','微信：nju_0001','下周三之前组队，周末可以一起在系馆讨论。','["/images/campus/nju-rock-garden.jpg","/images/campus/nju-campus-courtyard.jpg"]',NULL,DATE_ADD(NOW(), INTERVAL 11684 MINUTE),DATE_SUB(NOW(), INTERVAL 260 MINUTE),DATE_SUB(NOW(), INTERVAL 260 MINUTE)),
(24,'组队参加 24 小时黑客松','想组一个四人队报名校园黑客松，目前有后端和产品，还缺一位设计和一位算法。','仙林校区敬文学生活动中心','8',1,'241250003',NULL,0,'寻找队友','微信：nju_0003','比赛在本周末，报名截止周四中午，感兴趣先聊聊。','["/images/campus/nju-campus-courtyard.jpg"]',NULL,DATE_ADD(NOW(), INTERVAL 5881 MINUTE),DATE_SUB(NOW(), INTERVAL 19385 MINUTE),DATE_SUB(NOW(), INTERVAL 19385 MINUTE)),
(25,'找同学一起练英语口语','每周二、四晚上练半小时口语，话题随意，希望是能坚持的搭子。','鼓楼校区北园草坪','5',0,'241250022',NULL,0,'寻找队友','微信：nju_0022','我六级 520，不算大神，主要想练敢开口。','["/images/campus/nju-rock-garden.jpg","/images/campus/nju-campus-courtyard.jpg"]',NULL,DATE_ADD(NOW(), INTERVAL 8544 MINUTE),DATE_SUB(NOW(), INTERVAL 13331 MINUTE),DATE_SUB(NOW(), INTERVAL 13331 MINUTE)),
(26,'一起准备数学建模国赛','找两位队友，一位写作一位编程，我负责建模，目标是完整走一遍真题。','仙林校区杜厦图书馆研讨间','12',0,'241250023','241250011',1,'寻找队友','微信：nju_0023','暑期留校，时间比较充裕，可以先线上碰一次。','["/images/campus/nju-campus-courtyard.jpg"]',DATE_SUB(NOW(), INTERVAL 14206 MINUTE),DATE_ADD(NOW(), INTERVAL 7143 MINUTE),DATE_SUB(NOW(), INTERVAL 14506 MINUTE),DATE_SUB(NOW(), INTERVAL 14206 MINUTE)),
(27,'帮忙把两箱书从宿舍搬到快递点','两箱专业书，大概各 15 公斤，从二组团 9 栋搬到三组团快递点寄走。','仙林校区二组团','15',0,'241250017','241250013',3,'其他事务','微信：nju_0017','有小推车最好，没有的话我一起搬，十分钟就能搞定。','["/images/campus/nju-gate-emblem.png","/images/campus/nju-eaves-autumn.png"]',DATE_SUB(NOW(), INTERVAL 16214 MINUTE),DATE_SUB(NOW(), INTERVAL 1340 MINUTE),DATE_SUB(NOW(), INTERVAL 16454 MINUTE),DATE_SUB(NOW(), INTERVAL 15914 MINUTE)),
(28,'帮忙照看两小时社团摊位','周六下午社团招新，我需要去开个会，想找人帮忙看两小时摊位，发发传单。','仙林校区敬文学生活动中心','20',1,'241250003',NULL,0,'其他事务','微信：nju_0003','摊位在活动中心门口，下午两点到四点，会提前把物料交接好。','["/images/campus/nju-eaves-autumn.png"]',NULL,DATE_ADD(NOW(), INTERVAL 4217 MINUTE),DATE_SUB(NOW(), INTERVAL 4297 MINUTE),DATE_SUB(NOW(), INTERVAL 4297 MINUTE)),
(29,'帮忙拍一组社团活动照片','晚上七点有一场话剧排练，需要拍 20 张左右的活动照，手机相机都行。','鼓楼校区大礼堂','30',0,'241250015',NULL,0,'其他事务','微信：nju_0015','礼堂光线有点暗，最好带个能开夜景模式的手机。','["/images/campus/nju-1919-stone.png","/images/campus/nju-gate-emblem.png"]',NULL,DATE_ADD(NOW(), INTERVAL 8623 MINUTE),DATE_SUB(NOW(), INTERVAL 17823 MINUTE),DATE_SUB(NOW(), INTERVAL 17823 MINUTE)),
(30,'帮忙取一件干洗好的羽绒服','一件黑色长款羽绒服，凭小票取，送到南园 4 栋楼下。','鼓楼校区南园干洗店','6',0,'241250010',NULL,0,'其他事务','微信：nju_0010','小票在门卫阿姨那里，报我名字就行，晚上七点后送。','["/images/campus/nju-gate-emblem.png"]',NULL,DATE_ADD(NOW(), INTERVAL 7259 MINUTE),DATE_SUB(NOW(), INTERVAL 5 MINUTE),DATE_SUB(NOW(), INTERVAL 5 MINUTE)),
(31,'代取一件中通大件纸箱','一个装被子的纸箱，比较占地方，最好骑车来，送到四组团 15 栋。','仙林校区四组团快递柜','10',1,'241250009',NULL,0,'代取快递','微信：nju_0009','取件码 09-3-2210，下午六点前驿站人少。','["/images/campus/nju-gate-emblem.png","/images/campus/nju-campus-courtyard.jpg"]',NULL,DATE_ADD(NOW(), INTERVAL 12946 MINUTE),DATE_SUB(NOW(), INTERVAL 18945 MINUTE),DATE_SUB(NOW(), INTERVAL 18945 MINUTE)),
(32,'帮忙从菜鸟驿站退一个快递','一个要退货的小包裹，帮忙拿到驿站寄回，运费到付，单号拍给我。','仙林校区三组团菜鸟驿站','6',0,'241250003',NULL,0,'代取快递','微信：nju_0003','包裹已经贴好退货面单，直接给工作人员就行。','["/images/campus/nju-campus-courtyard.jpg"]',NULL,DATE_ADD(NOW(), INTERVAL 14465 MINUTE),DATE_SUB(NOW(), INTERVAL 2925 MINUTE),DATE_SUB(NOW(), INTERVAL 2925 MINUTE)),
(33,'顺路带一份鸭血粉丝汤','南园食堂二楼鸭血粉丝汤，不要辣，加一份锅巴，送到南园教学楼 305。','鼓楼校区南园食堂','8',1,'241250022',NULL,0,'代买代办','微信：nju_0022','中午十二点下课，麻烦十一点五十左右到。','["/images/campus/nju-gate-emblem.png","/images/campus/nju-campus-courtyard.jpg"]',NULL,DATE_ADD(NOW(), INTERVAL 12957 MINUTE),DATE_SUB(NOW(), INTERVAL 283 MINUTE),DATE_SUB(NOW(), INTERVAL 283 MINUTE)),
(34,'代买一盒布洛芬和一瓶矿泉水','校医院药房买一盒布洛芬缓释胶囊，再带瓶水，送到三组团 5 栋楼下。','仙林校区校医院','9',1,'241250005','241250010',3,'代买代办','微信：nju_0005','如果药房要登记，就说是给同宿舍同学带的。','["/images/campus/nju-campus-courtyard.jpg"]',DATE_SUB(NOW(), INTERVAL 8384 MINUTE),DATE_SUB(NOW(), INTERVAL 2940 MINUTE),DATE_SUB(NOW(), INTERVAL 8864 MINUTE),DATE_SUB(NOW(), INTERVAL 7484 MINUTE)),
(35,'帮忙打印 12 份社团招新表','黑白单面 12 份，每份两页，左上角订一下，送到敬文学生活动中心 208。','仙林校区三组团文印店','5',0,'241250014','241250007',3,'打印复印','微信：nju_0014','表格文件已经发到文印店，报“社联”就能拿到。','["/images/campus/nju-rock-garden.jpg","/images/campus/nju-xianlin-building.jpg"]',DATE_SUB(NOW(), INTERVAL 12743 MINUTE),DATE_SUB(NOW(), INTERVAL 2931 MINUTE),DATE_SUB(NOW(), INTERVAL 12863 MINUTE),DATE_SUB(NOW(), INTERVAL 12563 MINUTE)),
(36,'彩印一张 A3 课程海报','一张 A3 彩印海报，覆哑膜，周四上午取，用于课题组组会。','鼓楼校区南园打印店','10',0,'241250006','241250014',1,'打印复印','微信：nju_0006','文件是 PDF，颜色偏蓝，麻烦先打一张小样确认。','["/images/campus/nju-xianlin-building.jpg"]',DATE_SUB(NOW(), INTERVAL 2218 MINUTE),DATE_ADD(NOW(), INTERVAL 11476 MINUTE),DATE_SUB(NOW(), INTERVAL 3538 MINUTE),DATE_SUB(NOW(), INTERVAL 2218 MINUTE)),
(37,'请教一道数据结构算法题','一道关于并查集的题，时间复杂度分析不清楚，想请人讲二十分钟。','仙林校区计算机系馆','20',0,'241250017',NULL,0,'学习互助','微信：nju_0017','题目我发你，约在系馆一楼咖啡角，我请咖啡。','["/images/campus/nju-rock-garden.jpg","/images/campus/nju-xianlin-building.jpg"]',NULL,DATE_ADD(NOW(), INTERVAL 14571 MINUTE),DATE_SUB(NOW(), INTERVAL 18768 MINUTE),DATE_SUB(NOW(), INTERVAL 18768 MINUTE)),
(38,'帮忙润色一份英文个人陈述','申请交换用的个人陈述，800 词左右，希望帮忙改语法和表达。','鼓楼校区图书馆','35',0,'241250012','241250006',3,'学习互助','微信：nju_0012','不需要重写内容，保留我的经历和语气。','["/images/campus/nju-xianlin-building.jpg"]',DATE_SUB(NOW(), INTERVAL 18223 MINUTE),DATE_SUB(NOW(), INTERVAL 1405 MINUTE),DATE_SUB(NOW(), INTERVAL 19123 MINUTE),DATE_SUB(NOW(), INTERVAL 17023 MINUTE)),
(39,'帮忙重装系统并备份资料','旧笔记本想重装 Windows，C 盘资料需要先备份到移动硬盘。','浦口校区 6 栋','30',0,'241250016',NULL,0,'技术求助','微信：nju_0016','移动硬盘我准备好了，系统镜像也下载好了。','["/images/campus/nju-rock-garden.jpg","/images/campus/nju-xianlin-building.jpg"]',NULL,DATE_ADD(NOW(), INTERVAL 2992 MINUTE),DATE_SUB(NOW(), INTERVAL 10668 MINUTE),DATE_SUB(NOW(), INTERVAL 10668 MINUTE)),
(40,'帮忙调试一段 Python 爬虫','爬一个公开课表页面，requests 一直返回 403，想请人看看 headers 怎么设。','仙林校区图书馆','22',1,'241250023','241250008',4,'技术求助','微信：nju_0023','代码不长，远程看一下就行，今晚之前最好。','["/images/campus/nju-xianlin-building.jpg"]',DATE_SUB(NOW(), INTERVAL 9263 MINUTE),DATE_SUB(NOW(), INTERVAL 1531 MINUTE),DATE_SUB(NOW(), INTERVAL 10043 MINUTE),DATE_SUB(NOW(), INTERVAL 8123 MINUTE)),
(41,'找一位队友补位英语演讲比赛','三人小组英语演讲，原队友临时有事，想找一位口语不错的同学补位。','鼓楼校区外国语学院','10',1,'241250015','241250006',1,'寻找队友','微信：nju_0015','初赛下周二，稿子已经写好，主要是配合排练两次。','["/images/campus/nju-rock-garden.jpg","/images/campus/nju-campus-courtyard.jpg"]',DATE_SUB(NOW(), INTERVAL 5005 MINUTE),DATE_ADD(NOW(), INTERVAL 8514 MINUTE),DATE_SUB(NOW(), INTERVAL 5785 MINUTE),DATE_SUB(NOW(), INTERVAL 5005 MINUTE)),
(42,'找同学一起晨跑打卡','想找每天早上七点在操场跑三公里的搭子，互相监督打卡。','仙林校区方肇周体育馆','5',0,'241250017','241250024',2,'寻找队友','微信：nju_0017','我配速六分半，慢一点也没关系。','["/images/campus/nju-campus-courtyard.jpg"]',DATE_SUB(NOW(), INTERVAL 10610 MINUTE),DATE_ADD(NOW(), INTERVAL 11512 MINUTE),DATE_SUB(NOW(), INTERVAL 11810 MINUTE),DATE_SUB(NOW(), INTERVAL 300 MINUTE)),
(43,'帮忙把自行车搬到修车铺','自行车后胎爆了，想请人帮忙推到三组团门口的修车铺，走路十分钟。','仙林校区二组团','12',0,'241250009','241250003',3,'其他事务','微信：nju_0009','车能推，就是有点沉，下午三点左右。','["/images/campus/nju-eaves-autumn.png","/images/campus/nju-1919-stone.png"]',DATE_SUB(NOW(), INTERVAL 10704 MINUTE),DATE_SUB(NOW(), INTERVAL 1568 MINUTE),DATE_SUB(NOW(), INTERVAL 11784 MINUTE),DATE_SUB(NOW(), INTERVAL 10464 MINUTE)),
(44,'帮忙排队取校医院体检报告','体检报告下午两点开始发放，帮忙排队取一下，送到计算机系馆 A 区。','仙林校区校医院','7',0,'241250011',NULL,0,'其他事务','微信：nju_0011','带我的学生证照片就行，报告装信封里。','["/images/campus/nju-1919-stone.png"]',NULL,DATE_ADD(NOW(), INTERVAL 2801 MINUTE),DATE_SUB(NOW(), INTERVAL 15837 MINUTE),DATE_SUB(NOW(), INTERVAL 15837 MINUTE)),
(45,'代取一件顺丰冷鲜包裹','一箱冷鲜食品，需要尽快取，怕化掉，收到就送到南园 3 栋。','鼓楼校区北园快递收发室','8',1,'241250012','241250006',4,'代取快递','微信：nju_0012','取件码会短信发我，我转给你，最好一小时内。','["/images/campus/nju-gate-emblem.png","/images/campus/nju-campus-courtyard.jpg"]',DATE_SUB(NOW(), INTERVAL 7333 MINUTE),DATE_SUB(NOW(), INTERVAL 2725 MINUTE),DATE_SUB(NOW(), INTERVAL 7633 MINUTE),DATE_SUB(NOW(), INTERVAL 5953 MINUTE)),
(46,'帮忙整理 30 份问卷数据','把 30 份纸质问卷的选项录入 Excel，按编号排好，周末前给我。','仙林校区图书馆','18',0,'241250009','241250005',3,'学习互助','微信：nju_0009','问卷和电脑我都带到图书馆，两小时差不多。','["/images/campus/nju-xianlin-building.jpg"]',DATE_SUB(NOW(), INTERVAL 8901 MINUTE),DATE_SUB(NOW(), INTERVAL 4267 MINUTE),DATE_SUB(NOW(), INTERVAL 10221 MINUTE),DATE_SUB(NOW(), INTERVAL 8361 MINUTE)),
(47,'帮忙给社团海报排版','一张招新海报，已有文案和图片，需要排得干净一点，A2 尺寸。','鼓楼校区敬文学生活动中心','25',0,'241250018','241250010',4,'其他事务','微信：nju_0018','用 Canva 或者 PS 都行，周三晚上要定稿。','["/images/campus/nju-1919-stone.png","/images/campus/nju-gate-emblem.png"]',DATE_SUB(NOW(), INTERVAL 8987 MINUTE),DATE_SUB(NOW(), INTERVAL 4249 MINUTE),DATE_SUB(NOW(), INTERVAL 10187 MINUTE),DATE_SUB(NOW(), INTERVAL 6887 MINUTE)),
(48,'帮忙带一份水果捞到宿舍','一份中杯水果捞，不要西瓜，多放芒果，送到浦口 8 栋楼下。','浦口校区水果店','10',0,'241250020',NULL,0,'代买代办','微信：nju_0020','晚上九点左右，麻烦了。','["/images/campus/nju-campus-courtyard.jpg"]',NULL,DATE_ADD(NOW(), INTERVAL 3039 MINUTE),DATE_SUB(NOW(), INTERVAL 19185 MINUTE),DATE_SUB(NOW(), INTERVAL 19185 MINUTE)),
(49,'找队友一起做市场调研作业','小组作业需要访谈 10 位同学，想找一位同学一起设计问卷和做访谈。','鼓楼校区商学院','15',0,'241250024',NULL,0,'寻找队友','微信：nju_0024','下周交初稿，可以线上分工。','["/images/campus/nju-rock-garden.jpg","/images/campus/nju-campus-courtyard.jpg"]',NULL,DATE_ADD(NOW(), INTERVAL 13114 MINUTE),DATE_SUB(NOW(), INTERVAL 631 MINUTE),DATE_SUB(NOW(), INTERVAL 631 MINUTE)),
(50,'帮忙把行李箱寄回家','一个 24 寸行李箱，用纸箱打包后寄到苏州，帮忙搬过去并填单。','仙林校区三组团快递点','14',0,'241250014','241250013',1,'其他事务','微信：nju_0014','纸箱我买好了，寄付，运费我出。','["/images/campus/nju-1919-stone.png"]',DATE_SUB(NOW(), INTERVAL 1653 MINUTE),DATE_ADD(NOW(), INTERVAL 11508 MINUTE),DATE_SUB(NOW(), INTERVAL 3093 MINUTE),DATE_SUB(NOW(), INTERVAL 1653 MINUTE));

INSERT INTO `task_acceptance` (`task_id`, `accepter_stu_id`, `status`, `accepted_at`, `completed_at`, `created_at`, `updated_at`) VALUES
(2,'241250023',0,DATE_SUB(NOW(), INTERVAL 9086 MINUTE),NULL,DATE_SUB(NOW(), INTERVAL 9086 MINUTE),DATE_SUB(NOW(), INTERVAL 9086 MINUTE)),
(3,'241250011',1,DATE_SUB(NOW(), INTERVAL 3203 MINUTE),NULL,DATE_SUB(NOW(), INTERVAL 3203 MINUTE),DATE_SUB(NOW(), INTERVAL 360 MINUTE)),
(4,'241250008',2,DATE_SUB(NOW(), INTERVAL 16806 MINUTE),DATE_SUB(NOW(), INTERVAL 15906 MINUTE),DATE_SUB(NOW(), INTERVAL 16806 MINUTE),DATE_SUB(NOW(), INTERVAL 15906 MINUTE)),
(5,'241250021',3,DATE_SUB(NOW(), INTERVAL 17395 MINUTE),DATE_SUB(NOW(), INTERVAL 15955 MINUTE),DATE_SUB(NOW(), INTERVAL 17395 MINUTE),DATE_SUB(NOW(), INTERVAL 15955 MINUTE)),
(6,'241250013',0,DATE_SUB(NOW(), INTERVAL 3002 MINUTE),NULL,DATE_SUB(NOW(), INTERVAL 3002 MINUTE),DATE_SUB(NOW(), INTERVAL 3002 MINUTE)),
(7,'241250019',1,DATE_SUB(NOW(), INTERVAL 6059 MINUTE),NULL,DATE_SUB(NOW(), INTERVAL 6059 MINUTE),DATE_SUB(NOW(), INTERVAL 300 MINUTE)),
(8,'241250008',2,DATE_SUB(NOW(), INTERVAL 12416 MINUTE),DATE_SUB(NOW(), INTERVAL 11456 MINUTE),DATE_SUB(NOW(), INTERVAL 12416 MINUTE),DATE_SUB(NOW(), INTERVAL 11456 MINUTE)),
(9,'241250013',3,DATE_SUB(NOW(), INTERVAL 16751 MINUTE),DATE_SUB(NOW(), INTERVAL 16511 MINUTE),DATE_SUB(NOW(), INTERVAL 16751 MINUTE),DATE_SUB(NOW(), INTERVAL 16511 MINUTE)),
(10,'241250013',1,DATE_SUB(NOW(), INTERVAL 14160 MINUTE),NULL,DATE_SUB(NOW(), INTERVAL 14160 MINUTE),DATE_SUB(NOW(), INTERVAL 60 MINUTE)),
(12,'241250002',2,DATE_SUB(NOW(), INTERVAL 13992 MINUTE),DATE_SUB(NOW(), INTERVAL 13812 MINUTE),DATE_SUB(NOW(), INTERVAL 13992 MINUTE),DATE_SUB(NOW(), INTERVAL 13812 MINUTE)),
(13,'241250022',3,DATE_SUB(NOW(), INTERVAL 8044 MINUTE),DATE_SUB(NOW(), INTERVAL 7624 MINUTE),DATE_SUB(NOW(), INTERVAL 8044 MINUTE),DATE_SUB(NOW(), INTERVAL 7624 MINUTE)),
(14,'241250022',0,DATE_SUB(NOW(), INTERVAL 8337 MINUTE),NULL,DATE_SUB(NOW(), INTERVAL 8337 MINUTE),DATE_SUB(NOW(), INTERVAL 8337 MINUTE)),
(15,'241250008',0,DATE_SUB(NOW(), INTERVAL 12296 MINUTE),NULL,DATE_SUB(NOW(), INTERVAL 12296 MINUTE),DATE_SUB(NOW(), INTERVAL 12296 MINUTE)),
(19,'241250011',2,DATE_SUB(NOW(), INTERVAL 10634 MINUTE),DATE_SUB(NOW(), INTERVAL 9734 MINUTE),DATE_SUB(NOW(), INTERVAL 10634 MINUTE),DATE_SUB(NOW(), INTERVAL 9734 MINUTE)),
(26,'241250011',0,DATE_SUB(NOW(), INTERVAL 14206 MINUTE),NULL,DATE_SUB(NOW(), INTERVAL 14206 MINUTE),DATE_SUB(NOW(), INTERVAL 14206 MINUTE)),
(27,'241250013',2,DATE_SUB(NOW(), INTERVAL 16214 MINUTE),DATE_SUB(NOW(), INTERVAL 15914 MINUTE),DATE_SUB(NOW(), INTERVAL 16214 MINUTE),DATE_SUB(NOW(), INTERVAL 15914 MINUTE)),
(34,'241250010',2,DATE_SUB(NOW(), INTERVAL 8384 MINUTE),DATE_SUB(NOW(), INTERVAL 7484 MINUTE),DATE_SUB(NOW(), INTERVAL 8384 MINUTE),DATE_SUB(NOW(), INTERVAL 7484 MINUTE)),
(35,'241250007',2,DATE_SUB(NOW(), INTERVAL 12743 MINUTE),DATE_SUB(NOW(), INTERVAL 12563 MINUTE),DATE_SUB(NOW(), INTERVAL 12743 MINUTE),DATE_SUB(NOW(), INTERVAL 12563 MINUTE)),
(36,'241250014',0,DATE_SUB(NOW(), INTERVAL 2218 MINUTE),NULL,DATE_SUB(NOW(), INTERVAL 2218 MINUTE),DATE_SUB(NOW(), INTERVAL 2218 MINUTE)),
(38,'241250006',2,DATE_SUB(NOW(), INTERVAL 18223 MINUTE),DATE_SUB(NOW(), INTERVAL 17023 MINUTE),DATE_SUB(NOW(), INTERVAL 18223 MINUTE),DATE_SUB(NOW(), INTERVAL 17023 MINUTE)),
(40,'241250008',3,DATE_SUB(NOW(), INTERVAL 9263 MINUTE),DATE_SUB(NOW(), INTERVAL 8903 MINUTE),DATE_SUB(NOW(), INTERVAL 9263 MINUTE),DATE_SUB(NOW(), INTERVAL 8903 MINUTE)),
(41,'241250006',0,DATE_SUB(NOW(), INTERVAL 5005 MINUTE),NULL,DATE_SUB(NOW(), INTERVAL 5005 MINUTE),DATE_SUB(NOW(), INTERVAL 5005 MINUTE)),
(42,'241250024',1,DATE_SUB(NOW(), INTERVAL 10610 MINUTE),NULL,DATE_SUB(NOW(), INTERVAL 10610 MINUTE),DATE_SUB(NOW(), INTERVAL 300 MINUTE)),
(43,'241250003',2,DATE_SUB(NOW(), INTERVAL 10704 MINUTE),DATE_SUB(NOW(), INTERVAL 10464 MINUTE),DATE_SUB(NOW(), INTERVAL 10704 MINUTE),DATE_SUB(NOW(), INTERVAL 10464 MINUTE)),
(45,'241250006',3,DATE_SUB(NOW(), INTERVAL 7333 MINUTE),DATE_SUB(NOW(), INTERVAL 6373 MINUTE),DATE_SUB(NOW(), INTERVAL 7333 MINUTE),DATE_SUB(NOW(), INTERVAL 6373 MINUTE)),
(46,'241250005',2,DATE_SUB(NOW(), INTERVAL 8901 MINUTE),DATE_SUB(NOW(), INTERVAL 8361 MINUTE),DATE_SUB(NOW(), INTERVAL 8901 MINUTE),DATE_SUB(NOW(), INTERVAL 8361 MINUTE)),
(47,'241250010',3,DATE_SUB(NOW(), INTERVAL 8987 MINUTE),DATE_SUB(NOW(), INTERVAL 7727 MINUTE),DATE_SUB(NOW(), INTERVAL 8987 MINUTE),DATE_SUB(NOW(), INTERVAL 7727 MINUTE)),
(50,'241250013',0,DATE_SUB(NOW(), INTERVAL 1653 MINUTE),NULL,DATE_SUB(NOW(), INTERVAL 1653 MINUTE),DATE_SUB(NOW(), INTERVAL 1653 MINUTE));

INSERT INTO `task_rating` (`task_id`, `rater_stu_id`, `ratee_stu_id`, `rater_role`, `rating`, `comment`, `created_at`) VALUES
(4,'241250016','241250008','publisher',10,'牛奶一盒没少，搬上楼也没洒。',DATE_SUB(NOW(), INTERVAL 15486 MINUTE)),
(5,'241250013','241250021','publisher',6,'包裹取到了，时间卡得比较紧。',DATE_SUB(NOW(), INTERVAL 15655 MINUTE)),
(5,'241250021','241250013','accepter',10,'需求写得很清楚，取件码也提前发我了，很省事。',DATE_SUB(NOW(), INTERVAL 15175 MINUTE)),
(8,'241250024','241250008','publisher',10,'材料按时交到院办，档案袋一点没折。',DATE_SUB(NOW(), INTERVAL 11216 MINUTE)),
(9,'241250001','241250013','publisher',8,'座位留得挺好，就是桌上的书差点被收走。',DATE_SUB(NOW(), INTERVAL 16091 MINUTE)),
(9,'241250013','241250001','accepter',9,'需求说得很清楚，时间地点都提前确认好了。',DATE_SUB(NOW(), INTERVAL 15671 MINUTE)),
(12,'241250018','241250002','publisher',8,'讲义复印清楚了，就是有几页稍微歪了一点。',DATE_SUB(NOW(), INTERVAL 12972 MINUTE)),
(13,'241250005','241250022','publisher',7,'照片能用了，就是清晰度比原图稍差一点。',DATE_SUB(NOW(), INTERVAL 6844 MINUTE)),
(13,'241250022','241250005','accepter',10,'照片要求说得很清楚，素材也提前给了。',DATE_SUB(NOW(), INTERVAL 6664 MINUTE)),
(19,'241250013','241250011','publisher',8,'风扇声音小了不少，就是拆机时划了一道小痕。',DATE_SUB(NOW(), INTERVAL 8954 MINUTE)),
(40,'241250023','241250008','publisher',9,'headers 加对之后一次就跑通了，很利索。',DATE_SUB(NOW(), INTERVAL 8363 MINUTE)),
(40,'241250008','241250023','accepter',10,'问题描述得很清楚，复现步骤也给了，配合很顺。',DATE_SUB(NOW(), INTERVAL 8123 MINUTE)),
(45,'241250012','241250006','publisher',6,'东西送到了，时间卡得比较紧。',DATE_SUB(NOW(), INTERVAL 6073 MINUTE)),
(45,'241250006','241250012','accepter',10,'取件信息给得很全，冷鲜箱位置也好找。',DATE_SUB(NOW(), INTERVAL 5953 MINUTE)),
(47,'241250018','241250010','publisher',4,'定稿前一晚还没交，最后排版也比较乱。',DATE_SUB(NOW(), INTERVAL 7067 MINUTE)),
(47,'241250010','241250018','accepter',9,'需求文档很清楚，素材也给得很齐。',DATE_SUB(NOW(), INTERVAL 6887 MINUTE));

INSERT INTO `notification` (`receiver_stu_id`, `sender_stu_id`, `type`, `title`, `content`, `related_id`, `is_read`, `created_at`) VALUES
('241250012','241250006','TASK_ACCEPTED','你的任务被接单了','241250006 接下了「帮忙润色一份英文个人陈述」，可以和对方联系了。',38,0,DATE_SUB(NOW(), INTERVAL 18220 MINUTE)),
('241250013','241250021','TASK_ACCEPTED','你的任务被接单了','241250021 接下了「帮忙取两件拼多多小件」，可以和对方联系了。',5,1,DATE_SUB(NOW(), INTERVAL 17393 MINUTE)),
('241250012','241250006','TASK_DELIVERED','接单方已标记完成','「帮忙润色一份英文个人陈述」等待你确认完成。',38,1,DATE_SUB(NOW(), INTERVAL 17042 MINUTE)),
('241250006',NULL,'TASK_COMPLETED','任务已确认完成','「帮忙润色一份英文个人陈述」已完成，你获得 110 积分。别忘了互相评价。',38,0,DATE_SUB(NOW(), INTERVAL 17023 MINUTE)),
('241250016','241250008','TASK_ACCEPTED','你的任务被接单了','241250008 接下了「浦口驿站取一箱牛奶」，可以和对方联系了。',4,0,DATE_SUB(NOW(), INTERVAL 16804 MINUTE)),
('241250001','241250013','TASK_ACCEPTED','你的任务被接单了','241250013 接下了「帮忙在图书馆占个靠窗座位」，可以和对方联系了。',9,1,DATE_SUB(NOW(), INTERVAL 16751 MINUTE)),
('241250001','241250013','TASK_DELIVERED','接单方已标记完成','「帮忙在图书馆占个靠窗座位」等待你确认完成。',9,1,DATE_SUB(NOW(), INTERVAL 16520 MINUTE)),
('241250013',NULL,'TASK_COMPLETED','任务已确认完成','「帮忙在图书馆占个靠窗座位」已完成，你获得 131 积分。别忘了互相评价。',9,1,DATE_SUB(NOW(), INTERVAL 16511 MINUTE)),
('241250017','241250013','TASK_ACCEPTED','你的任务被接单了','241250013 接下了「帮忙把两箱书从宿舍搬到快递点」，可以和对方联系了。',27,1,DATE_SUB(NOW(), INTERVAL 16213 MINUTE)),
('241250013','241250001','RATING_RECEIVED','收到新的评价','241250001 给了你评价
评分: 8/10
评价内容: 座位留得挺好，就是桌上的书差点被收走。',9,1,DATE_SUB(NOW(), INTERVAL 16091 MINUTE)),
('241250013','241250021','TASK_DELIVERED','接单方已标记完成','「帮忙取两件拼多多小件」等待你确认完成。',5,1,DATE_SUB(NOW(), INTERVAL 15972 MINUTE)),
('241250021',NULL,'TASK_COMPLETED','任务已确认完成','「帮忙取两件拼多多小件」已完成，你获得 101 积分。别忘了互相评价。',5,1,DATE_SUB(NOW(), INTERVAL 15955 MINUTE)),
('241250017','241250013','TASK_DELIVERED','接单方已标记完成','「帮忙把两箱书从宿舍搬到快递点」等待你确认完成。',27,1,DATE_SUB(NOW(), INTERVAL 15949 MINUTE)),
('241250016','241250008','TASK_DELIVERED','接单方已标记完成','「浦口驿站取一箱牛奶」等待你确认完成。',4,1,DATE_SUB(NOW(), INTERVAL 15926 MINUTE)),
('241250013',NULL,'TASK_COMPLETED','任务已确认完成','「帮忙把两箱书从宿舍搬到快递点」已完成，你获得 104 积分。别忘了互相评价。',27,1,DATE_SUB(NOW(), INTERVAL 15914 MINUTE)),
('241250008',NULL,'TASK_COMPLETED','任务已确认完成','「浦口驿站取一箱牛奶」已完成，你获得 102 积分。别忘了互相评价。',4,0,DATE_SUB(NOW(), INTERVAL 15906 MINUTE)),
('241250001','241250013','RATING_RECEIVED','收到新的评价','241250013 给了你评价
评分: 9/10
评价内容: 需求说得很清楚，时间地点都提前确认好了。',9,1,DATE_SUB(NOW(), INTERVAL 15671 MINUTE)),
('241250021','241250013','RATING_RECEIVED','收到新的评价','241250013 给了你评价
评分: 6/10
评价内容: 包裹取到了，时间卡得比较紧。',5,1,DATE_SUB(NOW(), INTERVAL 15655 MINUTE)),
('241250008','241250016','RATING_RECEIVED','收到新的评价','241250016 给了你评价
评分: 10/10
评价内容: 牛奶一盒没少，搬上楼也没洒。',4,0,DATE_SUB(NOW(), INTERVAL 15486 MINUTE)),
('241250013','241250021','RATING_RECEIVED','收到新的评价','241250021 给了你评价
评分: 10/10
评价内容: 需求写得很清楚，取件码也提前发我了，很省事。',5,1,DATE_SUB(NOW(), INTERVAL 15175 MINUTE)),
('241250023','241250011','TASK_ACCEPTED','你的任务被接单了','241250011 接下了「一起准备数学建模国赛」，可以和对方联系了。',26,0,DATE_SUB(NOW(), INTERVAL 14205 MINUTE)),
('241250017','241250013','TASK_ACCEPTED','你的任务被接单了','241250013 接下了「代买一杯冰美式和一份三明治」，可以和对方联系了。',10,0,DATE_SUB(NOW(), INTERVAL 14157 MINUTE)),
('241250018','241250002','TASK_ACCEPTED','你的任务被接单了','241250002 接下了「复印一份 60 页课程讲义」，可以和对方联系了。',12,0,DATE_SUB(NOW(), INTERVAL 13991 MINUTE)),
('241250018','241250002','TASK_DELIVERED','接单方已标记完成','「复印一份 60 页课程讲义」等待你确认完成。',12,1,DATE_SUB(NOW(), INTERVAL 13831 MINUTE)),
('241250002',NULL,'TASK_COMPLETED','任务已确认完成','「复印一份 60 页课程讲义」已完成，你获得 101 积分。别忘了互相评价。',12,0,DATE_SUB(NOW(), INTERVAL 13812 MINUTE)),
('241250002','241250018','RATING_RECEIVED','收到新的评价','241250018 给了你评价
评分: 8/10
评价内容: 讲义复印清楚了，就是有几页稍微歪了一点。',12,0,DATE_SUB(NOW(), INTERVAL 12972 MINUTE)),
('241250014','241250007','TASK_ACCEPTED','你的任务被接单了','241250007 接下了「帮忙打印 12 份社团招新表」，可以和对方联系了。',35,1,DATE_SUB(NOW(), INTERVAL 12742 MINUTE)),
('241250014','241250007','TASK_DELIVERED','接单方已标记完成','「帮忙打印 12 份社团招新表」等待你确认完成。',35,1,DATE_SUB(NOW(), INTERVAL 12579 MINUTE)),
('241250007',NULL,'TASK_COMPLETED','任务已确认完成','「帮忙打印 12 份社团招新表」已完成，你获得 101 积分。别忘了互相评价。',35,1,DATE_SUB(NOW(), INTERVAL 12563 MINUTE)),
('241250024','241250008','TASK_ACCEPTED','你的任务被接单了','241250008 接下了「代交一份纸质实习材料到院办」，可以和对方联系了。',8,0,DATE_SUB(NOW(), INTERVAL 12414 MINUTE)),
('241250009','241250008','TASK_ACCEPTED','你的任务被接单了','241250008 接下了「高数期中前帮忙讲两道极限题」，可以和对方联系了。',15,1,DATE_SUB(NOW(), INTERVAL 12295 MINUTE)),
('241250024','241250008','TASK_DELIVERED','接单方已标记完成','「代交一份纸质实习材料到院办」等待你确认完成。',8,1,DATE_SUB(NOW(), INTERVAL 11478 MINUTE)),
('241250008',NULL,'TASK_COMPLETED','任务已确认完成','「代交一份纸质实习材料到院办」已完成，你获得 133 积分。别忘了互相评价。',8,0,DATE_SUB(NOW(), INTERVAL 11456 MINUTE)),
('241250008','241250024','RATING_RECEIVED','收到新的评价','241250024 给了你评价
评分: 10/10
评价内容: 材料按时交到院办，档案袋一点没折。',8,0,DATE_SUB(NOW(), INTERVAL 11216 MINUTE)),
('241250009','241250003','TASK_ACCEPTED','你的任务被接单了','241250003 接下了「帮忙把自行车搬到修车铺」，可以和对方联系了。',43,1,DATE_SUB(NOW(), INTERVAL 10704 MINUTE)),
('241250013','241250011','TASK_ACCEPTED','你的任务被接单了','241250011 接下了「笔记本风扇异响帮忙清灰」，可以和对方联系了。',19,1,DATE_SUB(NOW(), INTERVAL 10633 MINUTE)),
('241250017','241250024','TASK_ACCEPTED','你的任务被接单了','241250024 接下了「找同学一起晨跑打卡」，可以和对方联系了。',42,0,DATE_SUB(NOW(), INTERVAL 10608 MINUTE)),
('241250009','241250003','TASK_DELIVERED','接单方已标记完成','「帮忙把自行车搬到修车铺」等待你确认完成。',43,1,DATE_SUB(NOW(), INTERVAL 10480 MINUTE)),
('241250003',NULL,'TASK_COMPLETED','任务已确认完成','「帮忙把自行车搬到修车铺」已完成，你获得 103 积分。别忘了互相评价。',43,1,DATE_SUB(NOW(), INTERVAL 10464 MINUTE)),
('241250013','241250011','TASK_DELIVERED','接单方已标记完成','「笔记本风扇异响帮忙清灰」等待你确认完成。',19,1,DATE_SUB(NOW(), INTERVAL 9768 MINUTE)),
('241250011',NULL,'TASK_COMPLETED','任务已确认完成','「笔记本风扇异响帮忙清灰」已完成，你获得 107 积分。别忘了互相评价。',19,1,DATE_SUB(NOW(), INTERVAL 9734 MINUTE)),
('241250023','241250008','TASK_ACCEPTED','你的任务被接单了','241250008 接下了「帮忙调试一段 Python 爬虫」，可以和对方联系了。',40,0,DATE_SUB(NOW(), INTERVAL 9261 MINUTE)),
('241250013','241250023','TASK_ACCEPTED','你的任务被接单了','241250023 接下了「去四组团快递柜取一件京东包裹」，可以和对方联系了。',2,0,DATE_SUB(NOW(), INTERVAL 9084 MINUTE)),
('241250018','241250010','TASK_ACCEPTED','你的任务被接单了','241250010 接下了「帮忙给社团海报排版」，可以和对方联系了。',47,1,DATE_SUB(NOW(), INTERVAL 8985 MINUTE)),
('241250011','241250013','RATING_RECEIVED','收到新的评价','241250013 给了你评价
评分: 8/10
评价内容: 风扇声音小了不少，就是拆机时划了一道小痕。',19,1,DATE_SUB(NOW(), INTERVAL 8954 MINUTE)),
('241250023','241250008','TASK_DELIVERED','接单方已标记完成','「帮忙调试一段 Python 爬虫」等待你确认完成。',40,1,DATE_SUB(NOW(), INTERVAL 8935 MINUTE)),
('241250008',NULL,'TASK_COMPLETED','任务已确认完成','「帮忙调试一段 Python 爬虫」已完成，你获得 136 积分。别忘了互相评价。',40,0,DATE_SUB(NOW(), INTERVAL 8903 MINUTE)),
('241250009','241250005','TASK_ACCEPTED','你的任务被接单了','241250005 接下了「帮忙整理 30 份问卷数据」，可以和对方联系了。',46,0,DATE_SUB(NOW(), INTERVAL 8898 MINUTE)),
('241250005','241250010','TASK_ACCEPTED','你的任务被接单了','241250010 接下了「代买一盒布洛芬和一瓶矿泉水」，可以和对方联系了。',34,0,DATE_SUB(NOW(), INTERVAL 8384 MINUTE)),
('241250009','241250005','TASK_DELIVERED','接单方已标记完成','「帮忙整理 30 份问卷数据」等待你确认完成。',46,1,DATE_SUB(NOW(), INTERVAL 8373 MINUTE)),
('241250008','241250023','RATING_RECEIVED','收到新的评价','241250023 给了你评价
评分: 9/10
评价内容: headers 加对之后一次就跑通了，很利索。',40,0,DATE_SUB(NOW(), INTERVAL 8363 MINUTE)),
('241250005',NULL,'TASK_COMPLETED','任务已确认完成','「帮忙整理 30 份问卷数据」已完成，你获得 105 积分。别忘了互相评价。',46,0,DATE_SUB(NOW(), INTERVAL 8361 MINUTE)),
('241250006','241250022','TASK_ACCEPTED','你的任务被接单了','241250022 接下了「帮忙打印并盖章一份在读证明」，可以和对方联系了。',14,0,DATE_SUB(NOW(), INTERVAL 8334 MINUTE)),
('241250023','241250008','RATING_RECEIVED','收到新的评价','241250008 给了你评价
评分: 10/10
评价内容: 问题描述得很清楚，复现步骤也给了，配合很顺。',40,0,DATE_SUB(NOW(), INTERVAL 8123 MINUTE)),
('241250005','241250022','TASK_ACCEPTED','你的任务被接单了','241250022 接下了「彩打三张 6 寸证件照排版」，可以和对方联系了。',13,1,DATE_SUB(NOW(), INTERVAL 8044 MINUTE)),
('241250018','241250010','TASK_DELIVERED','接单方已标记完成','「帮忙给社团海报排版」等待你确认完成。',47,1,DATE_SUB(NOW(), INTERVAL 7746 MINUTE)),
('241250010',NULL,'TASK_COMPLETED','任务已确认完成','「帮忙给社团海报排版」已完成，你获得 107 积分。别忘了互相评价。',47,1,DATE_SUB(NOW(), INTERVAL 7727 MINUTE)),
('241250005','241250022','TASK_DELIVERED','接单方已标记完成','「彩打三张 6 寸证件照排版」等待你确认完成。',13,1,DATE_SUB(NOW(), INTERVAL 7664 MINUTE)),
('241250022',NULL,'TASK_COMPLETED','任务已确认完成','「彩打三张 6 寸证件照排版」已完成，你获得 132 积分。别忘了互相评价。',13,1,DATE_SUB(NOW(), INTERVAL 7624 MINUTE)),
('241250005','241250010','TASK_DELIVERED','接单方已标记完成','「代买一盒布洛芬和一瓶矿泉水」等待你确认完成。',34,1,DATE_SUB(NOW(), INTERVAL 7523 MINUTE)),
('241250010',NULL,'TASK_COMPLETED','任务已确认完成','「代买一盒布洛芬和一瓶矿泉水」已完成，你获得 132 积分。别忘了互相评价。',34,0,DATE_SUB(NOW(), INTERVAL 7484 MINUTE)),
('241250012','241250006','TASK_ACCEPTED','你的任务被接单了','241250006 接下了「代取一件顺丰冷鲜包裹」，可以和对方联系了。',45,1,DATE_SUB(NOW(), INTERVAL 7331 MINUTE)),
('241250010','241250018','RATING_RECEIVED','收到新的评价','241250018 给了你评价
评分: 4/10
评价内容: 定稿前一晚还没交，最后排版也比较乱。',47,1,DATE_SUB(NOW(), INTERVAL 7067 MINUTE)),
('241250018','241250010','RATING_RECEIVED','收到新的评价','241250010 给了你评价
评分: 9/10
评价内容: 需求文档很清楚，素材也给得很齐。',47,1,DATE_SUB(NOW(), INTERVAL 6887 MINUTE)),
('241250022','241250005','RATING_RECEIVED','收到新的评价','241250005 给了你评价
评分: 7/10
评价内容: 照片能用了，就是清晰度比原图稍差一点。',13,1,DATE_SUB(NOW(), INTERVAL 6844 MINUTE)),
('241250005','241250022','RATING_RECEIVED','收到新的评价','241250022 给了你评价
评分: 10/10
评价内容: 照片要求说得很清楚，素材也提前给了。',13,1,DATE_SUB(NOW(), INTERVAL 6664 MINUTE)),
('241250012','241250006','TASK_DELIVERED','接单方已标记完成','「代取一件顺丰冷鲜包裹」等待你确认完成。',45,1,DATE_SUB(NOW(), INTERVAL 6391 MINUTE)),
('241250006',NULL,'TASK_COMPLETED','任务已确认完成','「代取一件顺丰冷鲜包裹」已完成，你获得 132 积分。别忘了互相评价。',45,1,DATE_SUB(NOW(), INTERVAL 6373 MINUTE)),
('241250006','241250012','RATING_RECEIVED','收到新的评价','241250012 给了你评价
评分: 6/10
评价内容: 东西送到了，时间卡得比较紧。',45,1,DATE_SUB(NOW(), INTERVAL 6073 MINUTE)),
('241250013','241250019','TASK_ACCEPTED','你的任务被接单了','241250019 接下了「帮忙去教育超市买两节 7 号电池」，可以和对方联系了。',7,1,DATE_SUB(NOW(), INTERVAL 6057 MINUTE)),
('241250012','241250006','RATING_RECEIVED','收到新的评价','241250006 给了你评价
评分: 10/10
评价内容: 取件信息给得很全，冷鲜箱位置也好找。',45,1,DATE_SUB(NOW(), INTERVAL 5953 MINUTE)),
('241250015','241250006','TASK_ACCEPTED','你的任务被接单了','241250006 接下了「找一位队友补位英语演讲比赛」，可以和对方联系了。',41,1,DATE_SUB(NOW(), INTERVAL 5005 MINUTE)),
('241250012','241250011','TASK_ACCEPTED','你的任务被接单了','241250011 接下了「北园快递收发室代取顺丰文件袋」，可以和对方联系了。',3,1,DATE_SUB(NOW(), INTERVAL 3200 MINUTE)),
('241250011','241250013','TASK_ACCEPTED','你的任务被接单了','241250013 接下了「从一食堂带一份黄焖鸡米饭」，可以和对方联系了。',6,0,DATE_SUB(NOW(), INTERVAL 3002 MINUTE)),
('241250006','241250014','TASK_ACCEPTED','你的任务被接单了','241250014 接下了「彩印一张 A3 课程海报」，可以和对方联系了。',36,0,DATE_SUB(NOW(), INTERVAL 2216 MINUTE)),
('241250014','241250013','TASK_ACCEPTED','你的任务被接单了','241250013 接下了「帮忙把行李箱寄回家」，可以和对方联系了。',50,0,DATE_SUB(NOW(), INTERVAL 1652 MINUTE)),
('241250012','241250011','TASK_DELIVERED','接单方已标记完成','「北园快递收发室代取顺丰文件袋」等待你确认完成。',3,0,DATE_SUB(NOW(), INTERVAL 360 MINUTE)),
('241250013','241250019','TASK_DELIVERED','接单方已标记完成','「帮忙去教育超市买两节 7 号电池」等待你确认完成。',7,1,DATE_SUB(NOW(), INTERVAL 300 MINUTE)),
('241250017','241250024','TASK_DELIVERED','接单方已标记完成','「找同学一起晨跑打卡」等待你确认完成。',42,0,DATE_SUB(NOW(), INTERVAL 300 MINUTE)),
('241250017','241250013','TASK_DELIVERED','接单方已标记完成','「代买一杯冰美式和一份三明治」等待你确认完成。',10,1,DATE_SUB(NOW(), INTERVAL 60 MINUTE));

SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT;
SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS;
SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION;
-- END GENERATED SEED DATA
