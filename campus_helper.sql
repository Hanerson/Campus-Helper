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

LOCK TABLES `notification` WRITE;
/*!40000 ALTER TABLE `notification` DISABLE KEYS */;
INSERT INTO `notification` VALUES (1,'241250013','888001','RATING_RECEIVED','收到新的评价','您收到了来自 888001 的评价，评分: 10/10',1,1,'2026-05-27 07:26:58'),(2,'888001','241250013','RATING_RECEIVED','收到新的评价','您收到了来自 241250013 的评价，评分: 10/10',1,1,'2026-05-27 07:27:38'),(3,'888001','241250013','RATING_RECEIVED','收到新的评价','您收到了来自 241250013 的评价\n评分: 10/10\n评价内容: 这孩子挺不错',2,1,'2026-05-27 07:42:38'),(4,'241250013','888001','RATING_RECEIVED','收到新的评价','您收到了来自 888001 的评价\n评分: 5/10\n评价内容: 特夯一孩子',2,1,'2026-05-27 07:42:56'),(5,'241250013','888006','RATING_RECEIVED','收到新的评价','您收到了来自 888006 的评价\n评分: 10/10\n评价内容: 无',8,1,'2026-05-27 08:03:47'),(6,'241250013','888007','RATING_RECEIVED','收到新的评价','您收到了来自 888007 的评价\n评分: 10/10\n评价内容: 无',9,1,'2026-05-27 08:04:13'),(7,'888007','241250013','RATING_RECEIVED','收到新的评价','您收到了来自 241250013 的评价\n评分: 10/10\n评价内容: 无',9,0,'2026-05-27 08:04:34'),(8,'888006','241250013','RATING_RECEIVED','收到新的评价','您收到了来自 241250013 的评价\n评分: 10/10\n评价内容: 无',8,0,'2026-05-27 08:04:37'),(9,'888007','241250013','RATING_RECEIVED','收到新的评价','您收到了来自 241250013 的评价\n评分: 1/10\n评价内容: 无',12,1,'2026-05-27 08:09:03'),(10,'241250013','888007','RATING_RECEIVED','收到新的评价','您收到了来自 888007 的评价\n评分: 10/10\n评价内容: 无',12,0,'2026-05-27 08:09:11');
/*!40000 ALTER TABLE `notification` ENABLE KEYS */;
UNLOCK TABLES;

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

LOCK TABLES `task` WRITE;
/*!40000 ALTER TABLE `task` DISABLE KEYS */;
INSERT INTO `task` VALUES (1,'代取快递','帮忙去北门快递柜取快递','鼓楼校区北门','￥5',0,'888001','241250013',4,'代跑腿','13800000001','下午6点前取',NULL,'2026-05-26 22:33:20','2026-05-27 22:33:20','2026-05-26 22:33:20','2026-05-27 15:26:58'),(2,'代还图书馆书','帮忙去图书馆还3本书','仙林校区图书馆','免费',1,'888001','241250013',4,'代办','13800000001','本周内还',NULL,'2026-05-26 22:33:20','2026-05-29 22:33:20','2026-05-26 22:33:20','2026-05-27 15:42:56'),(3,'代占自习室座位','帮忙占一个靠窗位置','鼓楼校区自习室','￥10',0,'888002','',0,'占座','13800000002','早上8点前',NULL,'2026-05-26 22:33:20','2026-05-27 22:33:20','2026-05-26 22:33:20','2026-05-27 15:15:40'),(4,'电脑故障求助','电脑连不上网，求帮忙','仙林校区宿舍','￥20',1,'888003','',0,'技术求助','13800000003','会网络调试',NULL,'2026-05-26 22:33:20','2026-05-28 22:33:20','2026-05-26 22:33:20','2026-05-27 15:15:40'),(5,'代打印资料','帮忙打印20页文档','鼓楼校区打印店','￥3',0,'888004',NULL,0,'代打印',NULL,'黑白打印',NULL,'2026-05-26 22:33:20','2026-05-27 22:33:20','2026-05-26 22:33:20','2026-05-26 22:33:20'),(6,'课程笔记代抄','抄写高数笔记5页','仙林校区教室','￥15',0,'888005',NULL,0,'学习辅助','13800000005','字迹工整',NULL,'2026-05-26 22:33:20','2026-05-28 22:33:20','2026-05-26 22:33:20','2026-05-26 22:33:20'),(8,'搬行李求助','帮忙搬行李到3楼','仙林校区宿舍','￥8',1,'888006','241250013',4,'搬运','13800000006','力气大',NULL,'2026-05-26 22:33:20','2026-05-27 22:33:20','2026-05-26 22:33:20','2026-05-27 16:03:47'),(9,'代签到','帮忙课堂签到','鼓楼校区教学楼','￥5',0,'888007','241250013',4,'代签到','13800000007','9点前',NULL,'2026-05-26 22:33:20','2026-05-27 22:33:20','2026-05-26 22:33:20','2026-05-27 16:04:13'),(10,'数据录入帮忙','帮忙录入表格数据','仙林校区自习室','￥12',0,'888008',NULL,0,'数据处理',NULL,'细心认真',NULL,'2026-05-26 22:33:20','2026-05-28 22:33:20','2026-05-26 22:33:20','2026-05-26 22:33:20'),(12,'任务发布测试','说明说明说明说明说明说明说明说明说明说明说明说明说明说明说明说明说明说明说明说明说明说明说明说明说明说明说明说明说明说明说明说明说明说明说明说明说明说明说明说明说明说明说明说明说明说明说明说明说明说明说明说明说明说明说明说明','仙林校区大门左边第三个下水道','￥19800',1,'241250013','888007',4,'其他事务','18899880088','需要一些东西需要一些东西需要一些东西需要一些东西需要一些东西需要一些东西需要一些东西需要一些东西需要一些东西需要一些东西需要一些东西需要一些东西需要一些东西需要一些东西需要一些东西需要一些东西需要一些东西需要一些东西需要一些东西需要一些东西需要一些东西需要一些东西需要一些东西需要一些东西需要一些东西需要一些东西需要一些东西需要一些东西需要一些东西需要一些东西需要一些东西需要一些东西需要一些东西需要一些东西需要一些东西需要一些东西需要一些东西需要一些东西需要一些东西需要一些东西','[\"https://campus-helper-oss.oss-cn-shanghai.aliyuncs.com/9bd10a90-48dc-4074-b1bb-6720bdee368d.png\",\"https://campus-helper-oss.oss-cn-shanghai.aliyuncs.com/10359e04-6fcb-4cc2-9012-149546f348b3.png\"]','2026-05-28 16:07:00','2026-05-31 16:07:00','2026-05-27 16:08:11','2026-05-27 16:09:03'),(13,'代取京东快递','帮忙去北门快递柜取一个京东包裹','鼓楼校区北门','￥6',0,'888001',NULL,0,'代跑腿','13800000001','下班后取即可',NULL,'2026-05-27 16:17:12','2026-05-28 16:17:12','2026-05-27 16:17:12','2026-05-27 16:17:12'),(14,'帮忙带饭','帮忙从食堂带一份午餐回宿舍','仙林校区食堂','￥8',0,'888002',NULL,0,'代买','13800000002','一荤一素，不要辣',NULL,'2026-05-27 16:17:12','2026-05-27 22:17:12','2026-05-27 16:17:12','2026-05-27 16:17:12'),(15,'代交申请表','帮忙把申请表交到教务处','鼓楼校区行政楼','￥10',1,'888003',NULL,0,'代办','13800000003','截止今天下午',NULL,'2026-05-27 16:17:12','2026-05-28 16:17:12','2026-05-27 16:17:12','2026-05-27 16:17:12'),(16,'代寄快递','帮忙去快递站寄一个文件','仙林校区快递站','￥12',0,'888004',NULL,0,'代跑腿','13800000004','文件已装好',NULL,'2026-05-27 16:17:12','2026-05-29 16:17:12','2026-05-27 16:17:12','2026-05-27 16:17:12'),(17,'帮忙占座','帮忙在图书馆占一个座位','仙林校区图书馆','免费',0,'888005',NULL,0,'占座','13800000005','早上8点前',NULL,'2026-05-27 16:17:12','2026-05-28 16:17:12','2026-05-27 16:17:12','2026-05-27 16:17:12'),(18,'电脑软件安装','帮忙安装编程软件','鼓楼校区宿舍','￥15',1,'888006',NULL,0,'技术求助','13800000006','会配置环境',NULL,'2026-05-27 16:17:12','2026-05-29 16:17:12','2026-05-27 16:17:12','2026-05-27 16:17:12'),(19,'代买文具','帮忙买笔记本和笔','仙林校区超市','￥5',0,'888007',NULL,0,'代买','13800000007','黑色水笔2支',NULL,'2026-05-27 16:17:12','2026-05-28 16:17:12','2026-05-27 16:17:12','2026-05-27 16:17:12'),(20,'帮忙搬书','帮忙把一箱书搬到教室','鼓楼校区教学楼','￥9',0,'888008',NULL,0,'搬运','13800000008','书有点重',NULL,'2026-05-27 16:17:12','2026-05-28 16:17:12','2026-05-27 16:17:12','2026-05-27 16:17:12'),(21,'课程资料代打印','帮忙打印课件资料','仙林校区打印店','￥4',0,'888001',NULL,0,'代打印',NULL,'黑白双面',NULL,'2026-05-27 16:17:12','2026-05-28 16:17:12','2026-05-27 16:17:12','2026-05-27 16:17:12'),(22,'代还伞','帮忙把伞还给同学','鼓楼校区宿舍区','免费',0,'888002',NULL,0,'代办','13800000002','送到楼下即可',NULL,'2026-05-27 16:17:12','2026-05-28 16:17:12','2026-05-27 16:17:12','2026-05-27 16:17:12'),(23,'代取外卖','帮忙取外卖送到三楼','仙林校区宿舍','￥3',0,'888003',NULL,0,'代跑腿',NULL,'尽快',NULL,'2026-05-27 16:17:12','2026-05-27 18:17:12','2026-05-27 16:17:12','2026-05-27 16:17:12'),(24,'帮忙拍照','帮忙在活动现场拍照','鼓楼校区大礼堂','免费',1,'888004',NULL,0,'其他','13800000004','拍5张即可',NULL,'2026-05-27 16:17:12','2026-05-28 16:17:12','2026-05-27 16:17:12','2026-05-27 16:17:12'),(25,'代交作业','帮忙把纸质作业交给老师','仙林校区教学楼','￥7',0,'888005',NULL,0,'代办','13800000005','上课前交',NULL,'2026-05-27 16:17:12','2026-05-28 16:17:12','2026-05-27 16:17:12','2026-05-27 16:17:12'),(26,'代买水果','帮忙买苹果和香蕉','鼓楼校区水果店','￥15',0,'888006',NULL,0,'代买','13800000006','新鲜一点',NULL,'2026-05-27 16:17:12','2026-05-27 20:17:12','2026-05-27 16:17:12','2026-05-27 16:17:12'),(27,'帮忙整理文件','帮忙整理纸质文档','仙林校区自习室','￥10',0,'888007',NULL,0,'数据处理',NULL,'细心即可',NULL,'2026-05-27 16:17:12','2026-05-29 16:17:12','2026-05-27 16:17:12','2026-05-27 16:17:12');
/*!40000 ALTER TABLE `task` ENABLE KEYS */;
UNLOCK TABLES;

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

LOCK TABLES `task_acceptance` WRITE;
/*!40000 ALTER TABLE `task_acceptance` DISABLE KEYS */;
INSERT INTO `task_acceptance` VALUES (5,1,'241250013',3,'2026-05-27 15:18:03','2026-05-27 15:26:42','2026-05-27 15:18:03','2026-05-27 15:26:58'),(6,2,'241250013',3,'2026-05-27 15:35:38','2026-05-27 15:42:19','2026-05-27 15:35:38','2026-05-27 15:42:56'),(7,9,'241250013',3,'2026-05-27 15:58:11','2026-05-27 16:04:04','2026-05-27 15:58:10','2026-05-27 16:04:13'),(8,8,'241250013',3,'2026-05-27 16:02:05','2026-05-27 16:03:41','2026-05-27 16:02:04','2026-05-27 16:03:47'),(9,12,'888007',3,'2026-05-27 16:08:37','2026-05-27 16:08:58','2026-05-27 16:08:37','2026-05-27 16:09:03');
/*!40000 ALTER TABLE `task_acceptance` ENABLE KEYS */;
UNLOCK TABLES;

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

LOCK TABLES `task_rating` WRITE;
/*!40000 ALTER TABLE `task_rating` DISABLE KEYS */;
INSERT INTO `task_rating` VALUES (6,1,'888001','241250013','publisher',10,'贼nb一孩子','2026-05-27 07:26:58'),(7,1,'241250013','888001','accepter',10,'贼nb一孩子','2026-05-27 07:27:38'),(8,2,'241250013','888001','accepter',10,'这孩子挺不错','2026-05-27 07:42:38'),(9,2,'888001','241250013','publisher',5,'特夯一孩子','2026-05-27 07:42:56'),(10,8,'888006','241250013','publisher',10,'','2026-05-27 08:03:47'),(11,9,'888007','241250013','publisher',10,'','2026-05-27 08:04:13'),(12,9,'241250013','888007','accepter',10,'','2026-05-27 08:04:34'),(13,8,'241250013','888006','accepter',10,'','2026-05-27 08:04:37'),(14,12,'241250013','888007','publisher',1,'','2026-05-27 08:09:03'),(15,12,'888007','241250013','accepter',10,'','2026-05-27 08:09:11');
/*!40000 ALTER TABLE `task_rating` ENABLE KEYS */;
UNLOCK TABLES;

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

LOCK TABLES `user` WRITE;
/*!40000 ALTER TABLE `user` DISABLE KEYS */;
INSERT INTO `user` VALUES (1,'241250013','241250013@smail.nju.edu.cn','$2a$10$qwEJDf0P5BTh2VV9hJilO.H3xWTV0Sx7ykvCIlbStTvYkNPDJs4A2','user'),(2,'888001','888001@test.com','$2a$10$zbD9Q7mUlXnNYQeM6vrYveHCBMbaWLr2GHpjVJ3yg0HBMZG.SkR0S','user'),(3,'888002','888002@test.com','$2a$10$zbD9Q7mUlXnNYQeM6vrYveHCBMbaWLr2GHpjVJ3yg0HBMZG.SkR0S','user'),(4,'888003','888003@test.com','$2a$10$zbD9Q7mUlXnNYQeM6vrYveHCBMbaWLr2GHpjVJ3yg0HBMZG.SkR0S','user'),(5,'888004','888004@test.com','$2a$10$zbD9Q7mUlXnNYQeM6vrYveHCBMbaWLr2GHpjVJ3yg0HBMZG.SkR0S','user'),(6,'888005','888005@test.com','$2a$10$zbD9Q7mUlXnNYQeM6vrYveHCBMbaWLr2GHpjVJ3yg0HBMZG.SkR0S','user'),(7,'888006','888006@test.com','$2a$10$zbD9Q7mUlXnNYQeM6vrYveHCBMbaWLr2GHpjVJ3yg0HBMZG.SkR0S','user'),(8,'888007','888007@test.com','$2a$10$zbD9Q7mUlXnNYQeM6vrYveHCBMbaWLr2GHpjVJ3yg0HBMZG.SkR0S','user'),(9,'888008','888008@test.com','$2a$10$zbD9Q7mUlXnNYQeM6vrYveHCBMbaWLr2GHpjVJ3yg0HBMZG.SkR0S','user');
/*!40000 ALTER TABLE `user` ENABLE KEYS */;
UNLOCK TABLES;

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

LOCK TABLES `user_profile` WRITE;
/*!40000 ALTER TABLE `user_profile` DISABLE KEYS */;
INSERT INTO `user_profile` VALUES ('241250013','Hanerson','https://campus-helper-oss.oss-cn-shanghai.aliyuncs.com/12291092-06dc-4019-9d39-f701a17dfa12.png','鼓楼校区','NJU_SE','这是一段长文本这是一段长文本这是一段长文本这是一段长文本这是一段长文本这是一段长文本这是一段长文本','15505279688',716,5),('888001','测试用户1',NULL,'鼓楼校区','软件学院','测试账号','13800000001',120,0),('888002','测试用户2',NULL,'仙林校区','计算机学院','测试账号','13800000002',0,0),('888003','测试用户3',NULL,'鼓楼校区','人工智能学院','测试账号','13800000003',30,0),('888004','测试用户4',NULL,NULL,NULL,NULL,NULL,0,0),('888005','测试用户5',NULL,'仙林校区','网络空间安全学院','测试账号','13800000005',0,0),('888006','测试用户6',NULL,'鼓楼校区','软件学院','测试账号','13800000006',30,0),('888007','测试用户7',NULL,'仙林校区','大数据学院','测试账号','13800000007',-33512,1),('888008','测试用户8',NULL,NULL,'软件学院','测试账号',NULL,0,0);
/*!40000 ALTER TABLE `user_profile` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-05-27 16:29:03
