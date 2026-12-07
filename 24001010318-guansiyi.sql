-- MySQL dump 10.13  Distrib 8.0.30, for Win64 (x86_64)
--
-- Host: 127.0.0.1    Database: guan_music
-- ------------------------------------------------------
-- Server version	8.0.30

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
-- Current Database: `guan_music`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `guan_music` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `guan_music`;

--
-- Table structure for table `guan_album`
--

DROP TABLE IF EXISTS `guan_album`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `guan_album` (
  `guan_id` bigint NOT NULL COMMENT '专辑ID',
  `guan_artist_id` bigint NOT NULL COMMENT '所属歌手',
  `guan_name` varchar(200) NOT NULL COMMENT '专辑名',
  `guan_cover` varchar(200) DEFAULT '' COMMENT '封面',
  `guan_publish_date` date DEFAULT NULL COMMENT '发行日期',
  `guan_intro` text COMMENT '简介',
  `guan_created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`guan_id`),
  KEY `fk_guan_album_artist` (`guan_artist_id`),
  CONSTRAINT `fk_guan_album_artist` FOREIGN KEY (`guan_artist_id`) REFERENCES `guan_artist` (`guan_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='专辑表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `guan_album`
--

LOCK TABLES `guan_album` WRITE;
/*!40000 ALTER TABLE `guan_album` DISABLE KEYS */;
INSERT INTO `guan_album` VALUES (30454,9941,'许飞','/images/covers/album-30454.jpg','2012-06-24','许飞 专辑','2026-12-03 14:57:17'),(2386118,12283,'Laideronnette','/images/covers/album-2386118.jpg','2012-12-11','Laideronnette 专辑','2026-12-03 14:57:17'),(3266177,16906,'secret base ～君がくれたもの～','/images/covers/album-3266177.jpg','2011-04-26','secret base ～君がくれたもの～ 专辑','2026-12-03 14:57:17'),(34532352,38797,'Lukas Graham','/images/covers/album-34532352.jpg','2016-03-31','Lukas Graham 专辑','2026-12-03 14:57:17'),(35375487,9941,'恰许同学年少','/images/covers/album-35375487.jpg','2008-04-03','恰许同学年少 专辑','2026-12-03 14:57:17'),(37575103,159300,'Lemon','/images/covers/album-37575103.jpg','2018-03-13','Lemon 专辑','2026-12-03 14:57:17'),(78301494,12323265,'しあわせなおとな','/images/covers/album-78301494.jpg','2024-01-01','しあわせなおとな 专辑','2026-12-03 14:57:17'),(174773005,817168,'The Land Is Inhospitable and So Are We','/images/covers/album-174773005.jpg','2023-09-14','The Land Is Inhospitable and So Are We 专辑','2026-12-03 14:57:17'),(199142860,34204446,'电子空山','/images/covers/album-199142860.jpg','2024-01-01','电子空山 专辑','2026-12-03 14:57:17'),(252228999,47602429,'又又是随便写写','/images/covers/album-252228999.jpg','2024-01-01','又又是随便写写 专辑','2026-12-03 14:57:17'),(357176420,121658881,'魔鬼花园_(归零)(人在江湖心随风动 )','/images/covers/album-357176420.jpg','2024-01-01','魔鬼花园_(归零)(人在江湖心随风动 ) 专辑','2026-12-03 14:57:17'),(406935459,9941,'综艺《后会友期》主题曲','/images/covers/album-406935459.jpg','2026-11-04','综艺《后会友期》主题曲 专辑','2026-12-03 14:57:17');
/*!40000 ALTER TABLE `guan_album` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `guan_artist`
--

DROP TABLE IF EXISTS `guan_artist`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `guan_artist` (
  `guan_id` bigint NOT NULL COMMENT '歌手ID',
  `guan_name` varchar(100) NOT NULL COMMENT '歌手名',
  `guan_avatar` varchar(200) DEFAULT '' COMMENT '头像',
  `guan_region` varchar(20) DEFAULT '华语' COMMENT '地区',
  `guan_intro` text COMMENT '简介',
  `guan_created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`guan_id`),
  KEY `idx_guan_artist_name` (`guan_name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='歌手表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `guan_artist`
--

LOCK TABLES `guan_artist` WRITE;
/*!40000 ALTER TABLE `guan_artist` DISABLE KEYS */;
INSERT INTO `guan_artist` VALUES (9941,'许飞','/images/avatars/artist-9941.jpg','华语','许飞，网易云音乐热门音乐人。','2026-12-03 14:57:17'),(12283,'Matryoshka','/images/avatars/artist-12283.jpg','日本','Matryoshka 的音乐作品','2026-12-03 14:57:17'),(16906,'茅野愛衣','/images/avatars/artist-16906.jpg','日本','茅野愛衣，网易云音乐热门音乐人。','2026-12-03 14:57:17'),(38797,'Lukas Graham','/images/avatars/artist-38797.jpg','欧美','Lukas Graham 的音乐作品','2026-12-03 14:57:17'),(159300,'米津玄師','/images/avatars/artist-159300.jpg','日本','米津玄師，网易云音乐热门音乐人。','2026-12-03 14:57:17'),(817168,'Mitski','/images/avatars/artist-817168.jpg','欧美','Mitski 的音乐作品','2026-12-03 14:57:17'),(12323265,'神山羊','/images/avatars/artist-12323265.jpg','日本','神山羊，网易云音乐热门音乐人。','2026-12-03 14:57:17'),(34204446,'Bethybai','/images/avatars/artist-34204446.jpg','欧美','Bethybai 的音乐作品','2026-12-03 14:57:17'),(47602429,'魔鬼花园（李安健）','/images/avatars/artist-47602429.jpg','华语','魔鬼花园（李安健） 的音乐作品','2026-12-03 14:57:17'),(121658881,'DJ阿布布','/images/avatars/artist-121658881.jpg','华语','DJ阿布布 的音乐作品','2026-12-03 14:57:17');
/*!40000 ALTER TABLE `guan_artist` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `guan_favorite`
--

DROP TABLE IF EXISTS `guan_favorite`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `guan_favorite` (
  `guan_id` int NOT NULL AUTO_INCREMENT,
  `guan_user_id` int NOT NULL COMMENT '用户',
  `guan_target_type` enum('song','playlist') NOT NULL COMMENT '收藏类型',
  `guan_target_id` bigint NOT NULL COMMENT '收藏对象ID',
  `guan_created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`guan_id`),
  UNIQUE KEY `uk_guan_fav` (`guan_user_id`,`guan_target_type`,`guan_target_id`),
  CONSTRAINT `fk_guan_fav_user` FOREIGN KEY (`guan_user_id`) REFERENCES `guan_user` (`guan_id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='收藏表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `guan_favorite`
--

LOCK TABLES `guan_favorite` WRITE;
/*!40000 ALTER TABLE `guan_favorite` DISABLE KEYS */;
INSERT INTO `guan_favorite` VALUES (1,2,'playlist',18428485896,'2026-12-03 14:57:17'),(2,3,'song',3455592377,'2026-12-03 14:57:17'),(3,4,'playlist',18359211192,'2026-12-03 14:57:17'),(4,5,'song',26093064,'2026-12-03 14:57:17'),(5,6,'playlist',18559002730,'2026-12-03 14:57:17'),(6,7,'song',472435756,'2026-12-03 14:57:17'),(7,8,'playlist',18374591158,'2026-12-03 14:57:17'),(8,9,'song',306675,'2026-12-03 14:57:17');
/*!40000 ALTER TABLE `guan_favorite` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `guan_play_history`
--

DROP TABLE IF EXISTS `guan_play_history`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `guan_play_history` (
  `guan_id` int NOT NULL AUTO_INCREMENT,
  `guan_user_id` int NOT NULL COMMENT '用户',
  `guan_song_id` bigint NOT NULL COMMENT '歌曲',
  `guan_played_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '播放时间',
  PRIMARY KEY (`guan_id`),
  KEY `fk_guan_history_user` (`guan_user_id`),
  KEY `fk_guan_history_song` (`guan_song_id`),
  CONSTRAINT `fk_guan_history_song` FOREIGN KEY (`guan_song_id`) REFERENCES `guan_song` (`guan_id`) ON DELETE CASCADE,
  CONSTRAINT `fk_guan_history_user` FOREIGN KEY (`guan_user_id`) REFERENCES `guan_user` (`guan_id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='播放历史表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `guan_play_history`
--

LOCK TABLES `guan_play_history` WRITE;
/*!40000 ALTER TABLE `guan_play_history` DISABLE KEYS */;
INSERT INTO `guan_play_history` VALUES (1,2,3455592377,'2026-12-03 13:57:17'),(2,3,26093064,'2026-12-03 12:57:17'),(3,4,472435756,'2026-12-03 11:57:17'),(4,5,306675,'2026-12-03 10:57:17'),(5,6,3337194911,'2026-12-03 09:57:17'),(6,7,536622304,'2026-12-03 08:57:17'),(7,8,2082156813,'2026-12-03 07:57:17'),(8,9,405599119,'2026-12-03 06:57:17');
/*!40000 ALTER TABLE `guan_play_history` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `guan_playlist`
--

DROP TABLE IF EXISTS `guan_playlist`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `guan_playlist` (
  `guan_id` bigint NOT NULL COMMENT '歌单ID',
  `guan_title` varchar(200) NOT NULL COMMENT '歌单名',
  `guan_cover` varchar(200) DEFAULT '' COMMENT '封面',
  `guan_description` text COMMENT '简介',
  `guan_category` varchar(30) DEFAULT '精选' COMMENT '分类',
  `guan_creator_id` int NOT NULL COMMENT '创建者',
  `guan_play_count` int NOT NULL DEFAULT '0' COMMENT '播放量',
  `guan_created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`guan_id`),
  KEY `idx_guan_playlist_title` (`guan_title`),
  KEY `idx_guan_playlist_category` (`guan_category`),
  KEY `fk_guan_playlist_user` (`guan_creator_id`),
  CONSTRAINT `fk_guan_playlist_user` FOREIGN KEY (`guan_creator_id`) REFERENCES `guan_user` (`guan_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='歌单表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `guan_playlist`
--

LOCK TABLES `guan_playlist` WRITE;
/*!40000 ALTER TABLE `guan_playlist` DISABLE KEYS */;
INSERT INTO `guan_playlist` VALUES (18359211192,'欧美emo独享｜破碎感深夜伤感旋律','/images/covers/playlist-18359211192.jpg','【持续更新】欢迎投稿，这款深夜伤感旋律歌单，以破碎的情感为主题，将深夜伤感氛围推向极致。适合独处时聆听，无论是回望过去还是展望未来，都能在悠扬的旋律中找到共鸣。音乐风格多元，既有温暖治愈的温柔之音，也有唤醒内心深处哀愁的力量。这不仅仅是一份歌单，更像是一段灵魂之旅。','欧美',3,48323,'2026-12-03 14:57:17'),(18374591158,'【中式美学】大梦一场，醒来归零','/images/covers/playlist-18374591158.jpg','恍惊起而长嗟，惟觉时之枕席，失向来之烟霞。世间行乐亦如此……','轻音乐',5,221884,'2026-12-03 14:57:17'),(18384003099,'午后纯音｜风吹树响是生命的歌','/images/covers/playlist-18384003099.jpg','就好像在欧洲的一个绿意盎然的小镇醒来。下楼去散步，感受初春的冷风和清晨的阳光一起拂过脸庞的感觉。一切是那么惬意清闲。小时候在老家看古早日漫的感觉也是这样的，自由自在、轻松愉快','轻音乐',7,29050,'2026-12-03 14:57:17'),(18428485896,'扩次元日语潮流神曲 点开就停不下来','/images/covers/playlist-18428485896.jpg','本歌单精选那些诞生于网络、流淌着数字时代血液的日系歌曲。跳出主流框架，汇集另类摇滚、卧室独立流行、J-POP、Vocaloid以及横跨多部人气动画 OP 与 ED。收录歌手如神仙打架，有超主流米津玄师、King Gnu、神山羊、natori，可爱超萌动漫女声茅野爱衣、七音阿卡莉等等\n\n没有虚浮的旋律，满是数字时代鲜活的人声和年轻、敏感而跳动的真实心跳，抓耳节奏自带氛围感。适合循环播放，每一首都是能反复回味的宝藏日系神曲，建议秒收藏，无限循环，感受快乐！','日语',2,104183,'2026-12-03 14:57:17'),(18480969427,'秋日逃离 | 藏在街头的 Lo-fi 咖啡馆','/images/covers/playlist-18480969427.jpg','粉色的特调，粗粝的黑柏油\n爵士说唱的温度，恰在于这种反差\n\n一半街头烟火，一半咖啡慵懒\n适合独自散步、发呆、看落叶的午后\n\n\n\n\n 秋风落叶，音符微醺\n','说唱',6,26908,'2026-12-03 14:57:17'),(18516805934,'无尽夏｜一场明亮而恍惚的幻梦','/images/covers/playlist-18516805934.jpg','暑气贴在窗沿，风扇咔哒咔哒地转，把午后摇得更慢。\n阳光穿过树叶，碎成满地晃动的光斑。\n玻璃杯外壁缀满水珠，凉意顺着指缝溜走。\n西瓜最中间一勺，甜得有点走神。\n蝉鸣一阵接一阵，蛙声在傍晚接管池塘。\n书本摊开，又合上。笔尖悬停，少年心事长长。\n冰汽水开盖那一声，雷雨在远处翻了个身。\n栀子花、小猫、蚊香、晚风，都懒懒的。\n夏天很长，长得像一次走神。','轻音乐',9,19793,'2026-12-03 14:57:17'),(18553058060,'嘴上不在意，心里却画地为牢｜秋冬系慢歌','/images/covers/playlist-18553058060.jpg','后来我们各自有了新的生活，也渐渐习惯了没有彼此的日子，如果想念有量子纠缠，你也会想起我吗？\n\ncr：wanderlust','华语',8,227928,'2026-12-03 14:57:17'),(18559002730,'小狗妹你到底还藏了多少好歌！许飞生日快乐','/images/covers/playlist-18559002730.jpg','2006年夏天，我们认识了抱着吉他的许飞。二十年过去，比起最初的舞台和标签，更值得被听见的，是她作为女创作歌手不断积累的作品。\n\n许飞的音乐以民谣的质朴为底色，也有流行旋律的动人和感染力。她的旋律舒展、耐听，编曲中的留白和略带沙哑的声线，让情绪有了自然展开的空间。她擅长处理那些具体而细微的感受，不靠浓烈的表达，也能让一首歌留在听者心里。\n\n从《那年夏天》《淡淡的歌》《我要的飞翔》到《明年依然好时节》，有些歌早已陪伴过我们的成长，有些还等着被更多人发现。顺着这些作品继续听下去，会发现她对旋律的把握、对文字的理解，以及在不同题材中始终保有的细腻与真诚。\n\n这些年，许飞写了很多好歌。这份歌单想把熟悉的、错过的、值得反复听的作品放在一起，也让我们更完整地认识她的创作。比一时的热度更长久的，是这些歌本身，以及她一直写下去、唱下去的认真。','华语',4,112294,'2026-12-03 14:57:17');
/*!40000 ALTER TABLE `guan_playlist` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `guan_playlist_song`
--

DROP TABLE IF EXISTS `guan_playlist_song`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `guan_playlist_song` (
  `guan_playlist_id` bigint NOT NULL COMMENT '歌单ID',
  `guan_song_id` bigint NOT NULL COMMENT '歌曲ID',
  `guan_sort_order` int NOT NULL DEFAULT '1' COMMENT '排序',
  PRIMARY KEY (`guan_playlist_id`,`guan_song_id`),
  KEY `fk_guan_ps_song` (`guan_song_id`),
  CONSTRAINT `fk_guan_ps_playlist` FOREIGN KEY (`guan_playlist_id`) REFERENCES `guan_playlist` (`guan_id`) ON DELETE CASCADE,
  CONSTRAINT `fk_guan_ps_song` FOREIGN KEY (`guan_song_id`) REFERENCES `guan_song` (`guan_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='歌单歌曲关联表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `guan_playlist_song`
--

LOCK TABLES `guan_playlist_song` WRITE;
/*!40000 ALTER TABLE `guan_playlist_song` DISABLE KEYS */;
INSERT INTO `guan_playlist_song` VALUES (18359211192,26093064,3),(18359211192,405599119,1),(18359211192,2082156813,2),(18374591158,2629771656,2),(18374591158,3335945786,3),(18374591158,3337194911,1),(18428485896,33911781,1),(18428485896,536622304,3),(18428485896,1356248072,2),(18553058060,306675,1),(18559002730,306675,1),(18559002730,472435756,2),(18559002730,3455592377,3);
/*!40000 ALTER TABLE `guan_playlist_song` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `guan_song`
--

DROP TABLE IF EXISTS `guan_song`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `guan_song` (
  `guan_id` bigint NOT NULL COMMENT '歌曲ID',
  `guan_title` varchar(200) NOT NULL COMMENT '歌曲名',
  `guan_artist_id` bigint NOT NULL COMMENT '歌手',
  `guan_album_id` bigint NOT NULL COMMENT '专辑',
  `guan_cover` varchar(200) DEFAULT '' COMMENT '封面',
  `guan_audio_url` varchar(200) DEFAULT '/audio/sample.mp3' COMMENT '音频地址',
  `guan_duration` int NOT NULL DEFAULT '0' COMMENT '时长(毫秒)',
  `guan_play_count` int NOT NULL DEFAULT '0' COMMENT '播放量',
  `guan_release_date` date DEFAULT NULL COMMENT '发行日期',
  `guan_created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`guan_id`),
  KEY `idx_guan_song_title` (`guan_title`),
  KEY `fk_guan_song_artist` (`guan_artist_id`),
  KEY `fk_guan_song_album` (`guan_album_id`),
  CONSTRAINT `fk_guan_song_album` FOREIGN KEY (`guan_album_id`) REFERENCES `guan_album` (`guan_id`),
  CONSTRAINT `fk_guan_song_artist` FOREIGN KEY (`guan_artist_id`) REFERENCES `guan_artist` (`guan_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='歌曲表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `guan_song`
--

LOCK TABLES `guan_song` WRITE;
/*!40000 ALTER TABLE `guan_song` DISABLE KEYS */;
INSERT INTO `guan_song` VALUES (306675,'明年依然好时节（纵然我的相思）',9941,30454,'/images/covers/album-30454.jpg','/audio/sample.mp3',161093,3308534,'2012-06-24','2026-12-03 14:57:17'),(26093064,'Sacred Play Secret Place',12283,2386118,'/images/covers/album-2386118.jpg','/audio/sample.mp3',317547,3780421,'2012-12-11','2026-12-03 14:57:17'),(33911781,'secret base ~君がくれたもの~ (10 years after Ver.)',16906,3266177,'/images/covers/album-3266177.jpg','/audio/sample.mp3',355218,4908717,'2011-04-26','2026-12-03 14:57:17'),(405599119,'7 Years',38797,34532352,'/images/covers/album-34532352.jpg','/audio/sample.mp3',237300,257542,'2016-03-31','2026-12-03 14:57:17'),(472435756,'淡淡的歌',9941,35375487,'/images/covers/album-35375487.jpg','/audio/sample.mp3',222960,1904042,'2008-04-03','2026-12-03 14:57:17'),(536622304,'Lemon',159300,37575103,'/images/covers/album-37575103.jpg','/audio/sample.mp3',256000,4710682,'2018-03-13','2026-12-03 14:57:17'),(1356248072,'YELLOW',12323265,78301494,'/images/covers/album-78301494.jpg','/audio/sample.mp3',178782,5648632,'2024-01-01','2026-12-03 14:57:17'),(2082156813,'My Love Mine All Mine',817168,174773005,'/images/covers/album-174773005.jpg','/audio/sample.mp3',137773,6046205,'2023-09-14','2026-12-03 14:57:17'),(2629771656,'空山•野马',34204446,199142860,'/images/covers/album-199142860.jpg','/audio/sample.mp3',212903,1531237,'2024-01-01','2026-12-03 14:57:17'),(3335945786,'归零2 (臻享纯音乐)',121658881,357176420,'/images/covers/album-357176420.jpg','/audio/sample.mp3',83548,4783282,'2024-01-01','2026-12-03 14:57:17'),(3337194911,'归零（原创旧版）',47602429,252228999,'/images/covers/album-252228999.jpg','/audio/sample.mp3',126923,883275,'2024-01-01','2026-12-03 14:57:17'),(3455592377,'后会友期 (综艺《后会友期》片尾曲)',9941,406935459,'/images/covers/album-406935459.jpg','/audio/sample.mp3',217473,5908955,'2026-11-04','2026-12-03 14:57:17');
/*!40000 ALTER TABLE `guan_song` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `guan_user`
--

DROP TABLE IF EXISTS `guan_user`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `guan_user` (
  `guan_id` int NOT NULL AUTO_INCREMENT COMMENT '用户主键',
  `guan_username` varchar(50) NOT NULL COMMENT '登录用户名',
  `guan_password_hash` varchar(100) NOT NULL COMMENT 'bcrypt 密码哈希',
  `guan_nickname` varchar(50) NOT NULL COMMENT '昵称',
  `guan_avatar` varchar(200) DEFAULT '' COMMENT '头像地址',
  `guan_email` varchar(100) DEFAULT '' COMMENT '邮箱',
  `guan_role` enum('user','admin') NOT NULL DEFAULT 'user' COMMENT '角色',
  `guan_created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`guan_id`),
  UNIQUE KEY `guan_username` (`guan_username`)
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='用户表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `guan_user`
--

LOCK TABLES `guan_user` WRITE;
/*!40000 ALTER TABLE `guan_user` DISABLE KEYS */;
INSERT INTO `guan_user` VALUES (1,'admin','$2b$10$7mBfP4WVK/PcBtZujPNKtO47kqiH.JqKExDFUR25ABS2xV756RXLa','云音乐管理员','/images/avatars/user-1.svg','admin@guan.music','admin','2026-12-03 14:57:17'),(2,'guan_listener01','$2b$10$xBaeuegkJen8dYiwq6BSyOmcuQkNAnyedl3nSxeT5VgemeGdesFpS','云村小明','/images/avatars/user-2.svg','listener01@guan.music','user','2026-12-03 14:57:17'),(3,'guan_listener02','$2b$10$qIMr.2BuSLnzARinnXY9MOlc6yXj7tToIwo34GOdRii8w76c5CitG','音乐收藏家','/images/avatars/user-3.svg','listener02@guan.music','user','2026-12-03 14:57:17'),(4,'guan_listener03','$2b$10$FbeeadHfLZ3XOkkTSoO32uWXTu1BvI7WQ/YkzDsRLIasEF3UZy2K2','深夜听歌的人','/images/avatars/user-4.svg','listener03@guan.music','user','2026-12-03 14:57:17'),(5,'guan_listener04','$2b$10$ukrIswJkyM2ETOzGXfPHSuieRNLLM.R49P2k.L3Ii56O3DX/pJ7dG','民谣爱好者','/images/avatars/user-5.svg','listener04@guan.music','user','2026-12-03 14:57:17'),(6,'guan_listener05','$2b$10$gkyy1TmIneaBppseg.H5lOLtGhJwYbx9VG4CLn0wQ09.5doylrIVe','电子乐迷','/images/avatars/user-6.svg','listener05@guan.music','user','2026-12-03 14:57:17'),(7,'guan_listener06','$2b$10$zfWwsrcYH3vfhf2uWvGpquaN4bvmEFDdn.eXb4IRUlfXAXJq./73.','追星少女','/images/avatars/user-7.svg','listener06@guan.music','user','2026-12-03 14:57:17'),(8,'guan_listener07','$2b$10$VxGmS4B7tlDhTi/JOtPG8u1JfOAtojgW7jhLszIJuu87zP2uvq9ie','治愈系听众','/images/avatars/user-8.svg','listener07@guan.music','user','2026-12-03 14:57:17'),(9,'guan_listener08','$2b$10$nev9Km0SmENwxORzy1qHY.ZSpSClCpTTsbxfCETP0p5Iv9vK/bwEq','通勤听歌党','/images/avatars/user-1.svg','listener08@guan.music','user','2026-12-03 14:57:17');
/*!40000 ALTER TABLE `guan_user` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-07 14:35:40
