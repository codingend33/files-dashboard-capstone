-- MySQL dump 10.13  Distrib 8.3.0, for macos14.2 (arm64)
--
-- Host: mysql-zerodash-dev-001.mysql.database.azure.com    Database: zcc_tracker_2
-- ------------------------------------------------------
-- Server version	8.0.41-azure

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
-- Table structure for table `collections`
--

CREATE DATABASE IF NOT EXISTS zcc_tracker;
USE zcc_tracker;

DROP TABLE IF EXISTS `collections`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `collections` (
  `collection_file_id` char(36) NOT NULL,
  `file_id` char(36) NOT NULL,
  PRIMARY KEY (`collection_file_id`,`file_id`),
  KEY `fk_collections_datafiles_idx` (`file_id`),
  CONSTRAINT `fk_collections_collection_id` FOREIGN KEY (`collection_file_id`) REFERENCES `datafiles` (`file_id`),
  CONSTRAINT `fk_collections_datafiles` FOREIGN KEY (`file_id`) REFERENCES `datafiles` (`file_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `collections`
--

LOCK TABLES `collections` WRITE;
/*!40000 ALTER TABLE `collections` DISABLE KEYS */;
/*!40000 ALTER TABLE `collections` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `datafiles`
--

DROP TABLE IF EXISTS `datafiles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `datafiles` (
  `file_id` char(36) NOT NULL COMMENT 'Controlled by trigger to install UUID before insert',
  `filename` varchar(500) DEFAULT NULL,
  `filetype` varchar(255) NOT NULL,
  `md5` varchar(32) DEFAULT NULL,
  `filesize` bigint unsigned DEFAULT NULL,
  `patient_id` varchar(255) DEFAULT NULL,
  `sample_id` varchar(150) DEFAULT NULL,
  `ref_genome` enum('hs38','hg19lite','hs37d5','hg19','hg38','GRCh37','GRCh38fullphix','GRCh38lite','GRCh37illumina') DEFAULT NULL,
  `sample_type` enum('tumour','normal','donor','unknown') DEFAULT NULL,
  `platform` varchar(255) DEFAULT NULL,
  `lane` int DEFAULT NULL,
  `flowcell_id` varchar(45) DEFAULT NULL,
  `is_hidden` tinyint(1) DEFAULT '0',
  `public_sample_id` varchar(25) DEFAULT NULL,
  `public_patient_id` varchar(25) DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`file_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `datafiles`
--

LOCK TABLES `datafiles` WRITE;
/*!40000 ALTER TABLE `datafiles` DISABLE KEYS */;
INSERT INTO `datafiles` VALUES ('00c3c052-ed0c-4a53-8975-342d10b99210','OTX2-AS1-XLKHU2JN_T_GX8S06A2_R-rnaseq.png','png','8ba856a410ad439d99d0298d884f9e36',167156,NULL,'XLKHU2JN_T_GX8S06A2_R','hs38','tumour','netapp',NULL,NULL,0,NULL,NULL,'2025-05-27 04:31:45'),('00f498c5-352c-4cf6-ab71-d5eefba40d9a','HDAC1-XLKHU2JN_T_GX8S06A2_R-rnaseq.png','png','537ea9c7b286278e015bdb51cc08bb15',201490,'zccs7u2m43Vr','XLKHU2JN_T_1BSEK44X_W','hs38','tumour','netapp',NULL,NULL,0,NULL,'zccs1026','2025-05-19 15:22:22'),('0314338e-a07f-4ffd-b1db-c568f72b2a1b','XLKHU2JN_T_1BSEK44X_W.deconstructsigs.FitProfile_00.png','png','c4bda5ef0364773eb562aabf61f5c782',621648,'zccs7u2m43Vr','XLKHU2JN_T_1BSEK44X_W','hs38','tumour','netapp',NULL,NULL,0,NULL,NULL,'2025-05-25 02:42:18'),('0478e35d-781f-461a-a199-f8ed578f779e','XLKHU2JN_T_1BSEK44X_W_gte0.8_vaf_distribution.png','png','98d4eb352357e3b639fe290856235d76',89124,'zccs7u2m43Vr','XLKHU2JN_T_1BSEK44X_W','hs38','tumour','netapp',NULL,NULL,0,NULL,NULL,'2025-05-25 02:42:12'),('05d15bd0-8dd2-4acd-918e-50d3bbc7355a','XLKHU2JN_T_DS0V0X7C_M.PALB2_anno.png','png','41dd39b50e3440b4bfde9652743fa254',78290,'zccs7u2m43Vr','XLKHU2JN_T_1BSEK44X_W','hs38','tumour','netapp',NULL,NULL,0,'zccs1026-463166-TW','zccs7u2m43Vr','2025-05-26 00:06:07'),('080280ed-4e7f-4e73-8bdb-2e148afbe6ea','CCNB1IP1-XLKHU2JN_T_GX8S06A2_R-rnaseq.png','png','1825e5c5888d6950deb5d21aba71450d',186530,'zccs7u2m43Vr','XLKHU2JN_T_1BSEK44X_W','hs38','tumour','netapp',NULL,NULL,0,NULL,'zccs1026','2025-05-19 15:22:21'),('09e99c8f-92d0-4c85-90d3-429624c83984','PVT1-XLKHU2JN_T_GX8S06A2_R-rnaseq.png','png','30ad0a4ed8815d602bad9fb7b3fdc2ff',96580,'zccs7u2m43Vr','XLKHU2JN_T_1BSEK44X_W','hs38','tumour','netapp',NULL,NULL,0,NULL,'zccs1026','2025-05-19 15:22:25'),('274a4bec-e4c3-4f7d-808f-56103e97f047','OTX2-AS1-XLKHU2JN_T_GX8S06A2_R-rnaseq.png','png','fcb62bc7194bd1203bf4fc2a50cb80c4',142302,'zccs7u2m43Vr','XLKHU2JN_T_1BSEK44X_W','hs38','tumour','netapp',NULL,NULL,0,NULL,'zccs1026','2025-05-19 15:22:20'),('2a13dcca-5898-41c9-8331-493bf50c8318','XLKHU2JN_T_DS0V0X7C_M.IKZF1_anno.png','png','c7f6bdf7d277859d382f5b47181540f8',81876,'zccs7u2m43Vr','XLKHU2JN_T_1BSEK44X_W','hs38','tumour','netapp',NULL,NULL,0,'zccs1026-463166-TW','zccs7u2m43Vr','2025-05-26 00:06:03'),('2f50a2c8-79ba-4879-a6f2-2fe16ffa582e','VEGFA-XLKHU2JN_T_GX8S06A2_R-rnaseq.png','png','281f7c0b2b11af3ab09d3843cd326131',137254,NULL,'XLKHU2JN_T_GX8S06A2_R','hs38','tumour','netapp',NULL,NULL,0,NULL,NULL,'2025-05-27 04:38:06'),('32ac13f0-11b8-43b5-b9ec-a53a46bccd92','PDGFRB-XLKHU2JN_T_GX8S06A2_R-rnaseq.png','png','a5bb275b66242b251068e5d78d892433',188851,NULL,'XLKHU2JN_T_GX8S06A2_R','hs38','tumour','netapp',NULL,NULL,0,NULL,NULL,'2025-05-27 04:26:02'),('39836253-5984-4ec4-9d81-e1b94f0e1f69','CSF3R-XLKHU2JN_T_GX8S06A2_R-rnaseq.png','png','b55acaccf83038b46e3a4c5fa3a58012',197948,NULL,'XLKHU2JN_T_GX8S06A2_R','hs38','tumour','netapp',NULL,NULL,0,NULL,NULL,'2025-05-27 04:24:30'),('3bd62183-ab8e-4183-90e2-456f21cf85fc','XLKHU2JN_T_1BSEK44X_W.copynumber.png','png','c3a1effc31bcfdd6cc1799b8fe36ed5d',55089,'zccs7u2m43Vr','XLKHU2JN_T_1BSEK44X_W','hs38','tumour','netapp',NULL,NULL,0,NULL,'zccs1026','2025-05-23 17:43:39'),('3fbf7c6d-8846-4de2-9a1b-932de47eeeda','XLKHU2JN_T_GX8S06A2_R_RIGProfile.png','png','fa0cd8ab13b03cbd896108bd63315141',154126,'zccs7u2m43Vr','XLKHU2JN_T_1BSEK44X_W','hs38','tumour','netapp',NULL,NULL,0,NULL,'zccs1026','2025-05-19 15:22:25'),('4d7ea528-f90b-46ec-9969-120127bb5e9f','NOTCH3-XLKHU2JN_T_GX8S06A2_R-rnaseq.png','png','cca3b4a76bfad8efdffaafa0174d6c58',216603,NULL,'XLKHU2JN_T_GX8S06A2_R','hs38','tumour','netapp',NULL,NULL,0,NULL,NULL,'2025-05-27 22:00:19'),('50d21125-af76-433f-86c3-be7eb08c6452','XLKHU2JN_T_DS0V0X7C_M.RB1_anno.png','png','ffd224b1afaa847ab1a022478a023ead',80513,'zccs7u2m43Vr','XLKHU2JN_T_1BSEK44X_W','hs38','tumour','netapp',NULL,NULL,0,'zccs1026-463166-TW','zccs7u2m43Vr','2025-05-26 00:06:02'),('54a99041-5993-422a-abf5-06e84be204e3','209081300045_R03C01.gene.png','png','c38f5266dfdb7cc59ded641284c75114',151917,'zccs7u2m43Vr','XLKHU2JN_T_1BSEK44X_W','hs38','tumour','netapp',NULL,NULL,0,NULL,NULL,'2025-05-26 00:07:54'),('56995e1f-4293-4c76-b2d9-76fe1fc59d2c','DDX31-XLKHU2JN_T_GX8S06A2_R-rnaseq.png','png','931c7d4885fcfdcc1a488bd6afb2ed73',160207,'zccs7u2m43Vr','XLKHU2JN_T_1BSEK44X_W','hs38','tumour','netapp',NULL,NULL,0,NULL,'zccs1026','2025-05-19 15:22:19'),('5855502a-9522-45b2-a8c1-37108b441770','XLKHU2JN_T_1BSEK44X_W.clusters-19-20.sv5.009.png','png','441018525208457705bf09a8ee3c1093',396914,NULL,'XLKHU2JN_T_1BSEK44X_W','hs38','tumour','netapp',NULL,NULL,0,NULL,NULL,'2025-05-27 04:12:16'),('672414db-00e0-49b4-af12-0e8366f6ff86','XLKHU2JN_T_1BSEK44X_W.cluster-44.DEL.sv1.003.png','png','441018525208457705bf09a8ee3c1093',305611,NULL,'XLKHU2JN_T_1BSEK44X_W','hs38','tumour','netapp',NULL,NULL,0,NULL,NULL,'2025-05-27 04:11:02'),('67abdde7-0fde-46b8-9b54-2059d01eeeb7','TGFB1-XLKHU2JN_T_GX8S06A2_R-rnaseq.png','png','5858fb10be72258b671b553aaf09d82f',252849,NULL,'XLKHU2JN_T_GX8S06A2_R','hs38','tumour','netapp',NULL,NULL,0,NULL,NULL,'2025-05-27 22:00:56'),('6d630e86-e807-440c-8be7-b4dcaae1afa9','XLKHU2JN_T_1BSEK44X_W.genome_view.png','png','937ad93117ed1c02d7bde7282e30712e',195543,'zccs7u2m43Vr','XLKHU2JN_T_1BSEK44X_W','hs38','tumour','netapp',NULL,NULL,0,NULL,'zccs7u2m43Vr','2025-05-25 02:42:05'),('727b2b4f-0ebd-4575-b2cf-55a11ac86bcb','XLKHU2JN_T_1BSEK44X_W.deconstructsigs.ProfileHeatmap_00.png','png','d7dc2a6688b52dbcb60e50a6f4599343',1258326,'zccs7u2m43Vr','XLKHU2JN_T_1BSEK44X_W','hs38','tumour','netapp',NULL,NULL,0,NULL,NULL,'2025-05-25 02:42:19'),('73502767-3421-4855-af22-dc4a9337840a','XLKHU2JN_T_1BSEK44X_W.cluster-11.RECIP_INV.sv2.005.png','png','441018525208457705bf09a8ee3c1093',381495,NULL,'XLKHU2JN_T_1BSEK44X_W','hs38','tumour','netapp',NULL,NULL,0,NULL,NULL,'2025-05-27 04:20:37'),('78b3fe73-5184-431d-940e-b83b2ffcb3c6','XLKHU2JN_T_1BSEK44X_W_multiqc_report.html','html','a5560dbfd01dc9b52de22bc2e4776cf4',1313988,'zccs7u2m43Vr','XLKHU2JN_T_1BSEK44X_W','hs38','tumour','netapp',NULL,NULL,0,NULL,'zccs1026','2025-05-23 17:48:01'),('7ab94e51-2833-4733-ab7e-55a0f344121a','XLKHU2JN_T_1BSEK44X_W.segment.png','png','e943cbcfdf89ea4d82af71fbb1b484dd',79258,'zccs7u2m43Vr','XLKHU2JN_T_1BSEK44X_W','hs38','tumour','netapp',NULL,NULL,0,NULL,'zccs1026','2025-05-23 17:43:47'),('7b44a1b8-977a-4352-a192-95252ce154b9','XLKHU2JN_T_DS0V0X7C_M.MSH2_anno.png','png','fd15f2116b9a2d98cd1dbbb3b447cca3',77623,'zccs7u2m43Vr','XLKHU2JN_T_1BSEK44X_W','hs38','tumour','netapp',NULL,NULL,0,'zccs1026-463166-TW','zccs7u2m43Vr','2025-05-26 00:06:05'),('7cf8275d-e9dc-4bf8-a1e4-5d7e08b2ca1d','TBR1-XLKHU2JN_T_GX8S06A2_R-rnaseq.png','png','05b82e722c8399cfa24045bb11d82104',128180,'zccs7u2m43Vr','XLKHU2JN_T_1BSEK44X_W','hs38','tumour','netapp',NULL,NULL,0,NULL,'zccs1026','2025-05-19 15:22:19'),('7fe9c6a7-2161-477b-9e81-55b51b81dcd3','XLKHU2JN_T_DS0V0X7C_M.MSH6_anno.png','png','b3254cdfab0713ad9fef722387d02116',79084,'zccs7u2m43Vr','XLKHU2JN_T_1BSEK44X_W','hs38','tumour','netapp',NULL,NULL,0,'zccs1026-463166-TW','zccs7u2m43Vr','2025-05-26 00:06:04'),('814d7f7c-0d72-44f1-8328-d8c398805b25','XLKHU2JN_T_DS0V0X7C_M.RAD51C_anno.png','png','60dbf1f0d096eae09177ade85e757ceb',80559,'zccs7u2m43Vr','XLKHU2JN_T_1BSEK44X_W','hs38','tumour','netapp',NULL,NULL,0,'zccs1026-463166-TW','zccs7u2m43Vr','2025-05-26 00:06:11'),('82ec5c51-3118-43f9-82c2-540de7d49a66','XLKHU2JN_T_1BSEK44X_W.deconstructsigs.ProfileMatching_00.png','png','657b88e3a83a34edbb44c6ea20b0bc33',488014,'zccs7u2m43Vr','XLKHU2JN_T_1BSEK44X_W','hs38','tumour','netapp',NULL,NULL,0,NULL,NULL,'2025-05-25 02:42:19'),('8f7970bc-5d89-42b2-b657-d1bacbfa11e6','XLKHU2JN_T_DS0V0X7C_M.BRCA1_anno.png','png','70d1e0134291fbdcbb1c2b1a42ed14b4',85137,'zccs7u2m43Vr','XLKHU2JN_T_1BSEK44X_W','hs38','tumour','netapp',NULL,NULL,0,'zccs1026-463166-TW','zccs7u2m43Vr','2025-05-26 00:05:58'),('91779fd4-bc01-485e-b801-5d074d3a4c04','XLKHU2JN_T_1BSEK44X_W.purity.range.png','png','58ce618d89c33d759c179355f81dca88',68664,'zccs7u2m43Vr','XLKHU2JN_T_1BSEK44X_W','hs38','tumour','netapp',NULL,NULL,0,NULL,'zccs1026','2025-05-23 17:43:44'),('994565d1-9e52-4b9f-b8e8-4c3b171157cb','XLKHU2JN_T_DS0V0X7C_M.KCNQ1_anno.png','png','e2aa9f1f92f19457df834cdb45b5124a',86314,'zccs7u2m43Vr','XLKHU2JN_T_1BSEK44X_W','hs38','tumour','netapp',NULL,NULL,0,'zccs1026-463166-TW','zccs7u2m43Vr','2025-05-26 00:06:09'),('9a48a70b-07b5-4828-9f96-641e36f29859','CDKN2A-XLKHU2JN_T_GX8S06A2_R-rnaseq.png','png','95c1efbe8f8fdd81d75816384cc90f48',202827,NULL,'XLKHU2JN_T_GX8S06A2_R','hs38','tumour','netapp',NULL,NULL,0,NULL,NULL,'2025-05-27 04:25:40'),('a2eb16b6-e977-426d-8b44-917435abfa6b','CARS1-XLKHU2JN_T_GX8S06A2_R-rnaseq.png','png','f6df256a6429b45d23082f7af8def59f',225575,'zccs7u2m43Vr','XLKHU2JN_T_1BSEK44X_W','hs38','tumour','netapp',NULL,NULL,0,NULL,'zccs1026','2025-05-19 15:22:24'),('ab7cfee8-414d-45a9-936f-4f8d7c36d20a','XLKHU2JN_T_DS0V0X7C_M.BRCA2_anno.png','png','15eca0c5ba81c515db78c4abbb0e68ba',82150,'zccs7u2m43Vr','XLKHU2JN_T_1BSEK44X_W','hs38','tumour','netapp',NULL,NULL,0,'zccs1026-463166-TW','zccs7u2m43Vr','2025-05-26 00:05:59'),('aebf7037-ef0c-4bb9-b809-945b87fe05ea','XLKHU2JN_T_1BSEK44X_W.somatic.png','png','3f520a39d67d45a05ae9cb0994d503e5',53713,'zccs7u2m43Vr','XLKHU2JN_T_1BSEK44X_W','hs38','tumour','netapp',NULL,NULL,0,NULL,'zccs1026','2025-05-23 17:43:50'),('b28c9f8c-4241-4d5e-90fa-0413e79162c1','OTX2-XLKHU2JN_T_GX8S06A2_R-rnaseq.png','png','b5dfe34b08f15901a4a7698a83aaf97c',166202,'zccs7u2m43Vr','XLKHU2JN_T_1BSEK44X_W','hs38','tumour','netapp',NULL,NULL,0,NULL,'zccs1026','2025-05-19 15:22:20'),('b29e4a32-9cfd-49dd-b132-12a1eeb179d9','XLKHU2JN_T_1BSEK44X_W_lt0.5_vaf_distribution.png','png','8388d2e3dd5e9b1b972ab2467ba52e34',77808,'zccs7u2m43Vr','XLKHU2JN_T_1BSEK44X_W','hs38','tumour','netapp',NULL,NULL,0,NULL,NULL,'2025-05-25 02:42:08'),('b535a27b-0344-404b-9f52-61effb90280d','XLKHU2JN_T_DS0V0X7C_M.EZHIP_anno.png','png','31b9bfe2602a2575b790eb7c6d8556af',81314,'zccs7u2m43Vr','XLKHU2JN_T_1BSEK44X_W','hs38','tumour','netapp',NULL,NULL,0,'zccs1026-463166-TW','zccs7u2m43Vr','2025-05-26 00:05:56'),('b5ff1326-a6ec-4e29-9937-3b8a0dde068e','OTX2-XLKHU2JN_T_GX8S06A2_R-rnaseq.png','png','46741717591cc821bc0895b689d61f6c',198137,NULL,'XLKHU2JN_T_GX8S06A2_R','hs38','tumour','netapp',NULL,NULL,0,NULL,NULL,'2025-05-27 04:36:28'),('b82a4323-d583-41b1-b6e4-a0a5a2917e9c','XLKHU2JN_T_1BSEK44X_W.somatic.clonality.png','png','ff765428f195d3f60226c21064b5b22e',151209,'zccs7u2m43Vr','XLKHU2JN_T_1BSEK44X_W','hs38','tumour','netapp',NULL,NULL,0,NULL,'zccs1026','2025-05-23 17:43:48'),('b9ccbf3e-430b-4192-8ba6-7175e7c109d1','CDK6-XLKHU2JN_T_GX8S06A2_R-rnaseq.png','png','ae6e4df10b9f50f54599f8a858b44170',231727,NULL,'XLKHU2JN_T_GX8S06A2_R','hs38','tumour','netapp',NULL,NULL,0,NULL,NULL,'2025-05-27 04:25:13'),('c00ae9a4-0e95-4c40-9b00-73f59e19aba4','ATIC-XLKHU2JN_T_GX8S06A2_R-rnaseq.png','png','7b55d3c09307b1ce24de9dc2ec6900ba',180618,'zccs7u2m43Vr','XLKHU2JN_T_1BSEK44X_W','hs38','tumour','netapp',NULL,NULL,0,NULL,'zccs1026','2025-05-19 15:22:23'),('c291271c-2751-45af-82c9-ce47e16851f0','SNCAIP-XLKHU2JN_T_GX8S06A2_R-rnaseq.png','png','969eb5c2ca74dc3a1fac57e4ff9df0db',179171,NULL,'XLKHU2JN_T_GX8S06A2_R','hs38','tumour','netapp',NULL,NULL,0,NULL,NULL,'2025-05-27 04:06:35'),('c6627bc4-0a45-41fb-99b6-28d2d1efcf7e','XLKHU2JN_T_DS0V0X7C_M.MGMT_anno.png','png','6b7dbf4e2ed56eeb9577f0253728193f',110523,'zccs7u2m43Vr','XLKHU2JN_T_1BSEK44X_W','hs38','tumour','netapp',NULL,NULL,0,'zccs1026-463166-TW','zccs7u2m43Vr','2025-05-26 00:06:00'),('c70d8bbb-83ad-466d-b0f8-bafe210bb1bc','PRDM6-XLKHU2JN_T_GX8S06A2_R-rnaseq.png','png','4a42a92765b395421d4cc4e9d8306957',155401,NULL,'XLKHU2JN_T_GX8S06A2_R','hs38','tumour','netapp',NULL,NULL,0,NULL,NULL,'2025-05-28 03:47:28'),('cf76c2a0-ea13-47bd-8378-7e7e177e032c','XLKHU2JN_T_1BSEK44X_W.map.png','png','bc7bc2f937ff3fa38c23483f799c3f27',49075,'zccs7u2m43Vr','XLKHU2JN_T_1BSEK44X_W','hs38','tumour','netapp',NULL,NULL,0,NULL,'zccs1026','2025-05-23 17:43:42'),('d5579397-6c73-4d1b-888e-050f49eb45c6','FLCN-XLKHU2JN_T_GX8S06A2_R-rnaseq.png','png','e3d4eaab95e2244e466296463d1b22f0',164262,'zccs7u2m43Vr','XLKHU2JN_T_1BSEK44X_W','hs38','tumour','netapp',NULL,NULL,0,NULL,'zccs1026','2025-05-19 15:22:23'),('dc52cfbe-f15a-44cb-819f-8dbbfdbcac55','XLKHU2JN_T_DS0V0X7C_M.IGF2_anno.png','png','e4b3b108454dfd15aee669da8fa77ace',85556,'zccs7u2m43Vr','XLKHU2JN_T_1BSEK44X_W','hs38','tumour','netapp',NULL,NULL,0,'zccs1026-463166-TW','zccs7u2m43Vr','2025-05-26 00:06:10'),('dee119c9-3022-4d0c-a71a-89e8af37bdc1','XLKHU2JN_T_1BSEK44X_W.input.png','png','d3f502455b25d93fa2e3aff99cf5c516',499854,'zccs7u2m43Vr','XLKHU2JN_T_1BSEK44X_W','hs38','tumour','netapp',NULL,NULL,0,NULL,'zccs1026','2025-05-23 17:43:40'),('dfae94de-8415-471a-9a81-e8dbfc9fba7d','SMAD3-XLKHU2JN_T_GX8S06A2_R-rnaseq.png','png','e16fd5da2c5dbbda91b039bf708425d0',160048,'zccs7u2m43Vr','XLKHU2JN_T_1BSEK44X_W','hs38','tumour','netapp',NULL,NULL,0,NULL,'zccs1026','2025-05-19 15:22:21'),('e5d3af2b-172e-447e-9ff6-95573cdf6f2a','XLKHU2JN_T_1BSEK44X_W.cluster-12.SGL_PAIR_INS.sv2.003.png','png','441018525208457705bf09a8ee3c1093',319708,NULL,'XLKHU2JN_T_1BSEK44X_W','hs38','tumour','netapp',NULL,NULL,0,NULL,NULL,'2025-05-27 21:53:58'),('e6428b89-854c-462e-8b78-9e7422c9575e','XLKHU2JN_T_DS0V0X7C_M.BCL2L1_anno.png','png','fabcc05241ef538b028ea9637963e067',80777,'zccs7u2m43Vr','XLKHU2JN_T_1BSEK44X_W','hs38','tumour','netapp',NULL,NULL,0,'zccs1026-463166-TW','zccs7u2m43Vr','2025-05-26 00:06:08'),('ecc5b585-5d60-4583-a162-25fdcf1b5614','209081300045_R03C01_mgmt.png','png','146b379d5334a8655acffdda828aa1b7',29580,'zccs7u2m43Vr','XLKHU2JN_T_1BSEK44X_W','hs38','tumour','netapp',NULL,NULL,0,'zccs1026-463166-TW','zccs1026','2025-05-26 00:07:54'),('edc191ea-2c2d-4bfd-b87f-cd6e5fe1aa97','ARAF-XLKHU2JN_T_GX8S06A2_R-rnaseq.png','png','36b3efcaf88a3d731118c2ed834c1c07',228702,'zccs7u2m43Vr','XLKHU2JN_T_1BSEK44X_W','hs38','tumour','netapp',NULL,NULL,0,NULL,'zccs1026','2025-05-19 15:22:24'),('f258c1ee-5075-4a7d-a9f6-1ae5c92a3a4d','XLKHU2JN_T_1BSEK44X_W.somatic.rainfall.png','png','cf54569cb1b1f631d97a6445f8fafa8f',496552,'zccs7u2m43Vr','XLKHU2JN_T_1BSEK44X_W','hs38','tumour','netapp',NULL,NULL,0,NULL,'zccs1026','2025-05-23 17:43:52'),('fcd52d8f-e22f-4b43-8a91-c791c8d81f5e','XLKHU2JN_T_1BSEK44X_W.clusters-19-20.sv5.009.png','png','441018525208457705bf09a8ee3c1093',394273,NULL,'XLKHU2JN_T_1BSEK44X_W','hs38','tumour','netapp',NULL,NULL,0,NULL,NULL,'2025-05-27 04:16:01'),('fe63185e-06ac-49af-aa25-6c94f2fc3c4e','FGF1-XLKHU2JN_T_GX8S06A2_R-rnaseq.png','png','0e2c9ff56bf6d8de04f2bb52265fed71',138174,NULL,'XLKHU2JN_T_GX8S06A2_R','hs38','tumour','netapp',NULL,NULL,0,NULL,NULL,'2025-05-27 04:31:11'),('ff528e81-ef0c-4573-b954-33c62c82c12b','ENG-XLKHU2JN_T_GX8S06A2_R-rnaseq.png','png','a10667a7ba5ea4fb44ac4dfad438ea91',216539,NULL,'XLKHU2JN_T_GX8S06A2_R','hs38','tumour','netapp',NULL,NULL,0,NULL,NULL,'2025-05-27 21:59:37'),('ff6fd976-2152-4644-b5d1-29534d70ad2b','XLKHU2JN_T_1BSEK44X_W.circos.png','png','4d11be19a9d846df39287a289993d308',1149402,'zccs7u2m43Vr','XLKHU2JN_T_1BSEK44X_W','hs38','tumour','netapp',NULL,NULL,0,NULL,'zccs1026','2025-05-23 17:43:37');
/*!40000 ALTER TABLE `datafiles` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `dnanexus`
--

DROP TABLE IF EXISTS `dnanexus`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `dnanexus` (
  `file_id` char(36) NOT NULL,
  `dxproject` varchar(45) DEFAULT NULL,
  `dxfolder` varchar(64) DEFAULT NULL,
  `region` varchar(45) DEFAULT NULL,
  `dxproject_id` varchar(64) NOT NULL,
  `dxfile_id` varchar(64) NOT NULL,
  PRIMARY KEY (`dxfile_id`,`dxproject_id`,`file_id`),
  KEY `fk_dnanexus_datafiles1` (`file_id`),
  CONSTRAINT `fk_dnanexus_datafiles1` FOREIGN KEY (`file_id`) REFERENCES `datafiles` (`file_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `dnanexus`
--

LOCK TABLES `dnanexus` WRITE;
/*!40000 ALTER TABLE `dnanexus` DISABLE KEYS */;
/*!40000 ALTER TABLE `dnanexus` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `knex_migrations`
--

DROP TABLE IF EXISTS `knex_migrations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `knex_migrations` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(255) DEFAULT NULL,
  `batch` int DEFAULT NULL,
  `migration_time` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=34 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `knex_migrations`
--

LOCK TABLES `knex_migrations` WRITE;
/*!40000 ALTER TABLE `knex_migrations` DISABLE KEYS */;
/*!40000 ALTER TABLE `knex_migrations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `knex_migrations_lock`
--

DROP TABLE IF EXISTS `knex_migrations_lock`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `knex_migrations_lock` (
  `index` int unsigned NOT NULL AUTO_INCREMENT,
  `is_locked` int DEFAULT NULL,
  PRIMARY KEY (`index`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `knex_migrations_lock`
--

LOCK TABLES `knex_migrations_lock` WRITE;
/*!40000 ALTER TABLE `knex_migrations_lock` DISABLE KEYS */;
/*!40000 ALTER TABLE `knex_migrations_lock` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `ncimdss`
--

DROP TABLE IF EXISTS `ncimdss`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ncimdss` (
  `file_id` char(36) NOT NULL,
  `account` varchar(45) DEFAULT NULL,
  `filepath` varchar(64) NOT NULL,
  PRIMARY KEY (`filepath`,`file_id`),
  UNIQUE KEY `filepath_UNIQUE` (`filepath`),
  KEY `fk_ncimdss_datafiles1` (`file_id`),
  CONSTRAINT `fk_ncimdss_datafiles1` FOREIGN KEY (`file_id`) REFERENCES `datafiles` (`file_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ncimdss`
--

LOCK TABLES `ncimdss` WRITE;
/*!40000 ALTER TABLE `ncimdss` DISABLE KEYS */;
/*!40000 ALTER TABLE `ncimdss` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `netapp`
--

DROP TABLE IF EXISTS `netapp`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `netapp` (
  `file_id` char(36) NOT NULL,
  `key` varchar(255) NOT NULL,
  `etag` varchar(64) DEFAULT NULL,
  `account_id` varchar(45) DEFAULT NULL,
  `accountname` varchar(45) DEFAULT NULL,
  `bucket` varchar(45) NOT NULL,
  PRIMARY KEY (`file_id`),
  UNIQUE KEY `netapp_key_bucket_unique` (`key`,`bucket`),
  KEY `fk_netapp_datafiles1` (`file_id`),
  CONSTRAINT `fk_netapp_datafiles1` FOREIGN KEY (`file_id`) REFERENCES `datafiles` (`file_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `netapp`
--

LOCK TABLES `netapp` WRITE;
/*!40000 ALTER TABLE `netapp` DISABLE KEYS */;
INSERT INTO `netapp` VALUES ('00c3c052-ed0c-4a53-8975-342d10b99210','9900-T18A-ALMOND/rna/XLKHU2JN_T_GX8S06A2_R/hs38/rsem/v1.3.3/OTX2-AS1-XLKHU2JN_T_GX8S06A2_R-rnaseq.png','8ba856a410ad439d99d0298d884f9e36','14378533873317339022','CompBio','ccicbscratch'),('00f498c5-352c-4cf6-ab71-d5eefba40d9a','9900-T18A-ALMOND/rna/XLKHU2JN_T_GX8S06A2_R/hs38/rsem/v1.3.3/HDAC1-XLKHU2JN_T_GX8S06A2_R-rnaseq.png','537ea9c7b286278e015bdb51cc08bb15','14378533873317339022','CompBio','ccicbscratch'),('0314338e-a07f-4ffd-b1db-c568f72b2a1b','9900-T18A-ALMOND/wgs/XLKHU2JN_T_1BSEK44X_W/hs38/deconstructsigs/v1_9_0/plot/XLKHU2JN_T_1BSEK44X_W.deconstructsigs.FitProfile_00.png','c4bda5ef0364773eb562aabf61f5c782','14378533873317339022','CompBio','ccicbscratch'),('0478e35d-781f-461a-a199-f8ed578f779e','9900-T18A-ALMOND/wgs/XLKHU2JN_T_1BSEK44X_W/hs38/purple/v4_0/plot/XLKHU2JN_T_1BSEK44X_W_gte0.8_vaf_distribution.png','98d4eb352357e3b639fe290856235d76','14378533873317339022','CompBio','ccicbscratch'),('05d15bd0-8dd2-4acd-918e-50d3bbc7355a','9900-T18A-ALMOND/meth/XLKHU2JN_T_DS0V0X7C_M/plots/XLKHU2JN_T_DS0V0X7C_M.PALB2_anno.png','41dd39b50e3440b4bfde9652743fa254','14378533873317339022','CompBio','ccicbscratch'),('080280ed-4e7f-4e73-8bdb-2e148afbe6ea','9900-T18A-ALMOND/rna/XLKHU2JN_T_GX8S06A2_R/hs38/rsem/v1.3.3/CCNB1IP1-XLKHU2JN_T_GX8S06A2_R-rnaseq.png','1825e5c5888d6950deb5d21aba71450d','14378533873317339022','CompBio','ccicbscratch'),('09e99c8f-92d0-4c85-90d3-429624c83984','9900-T18A-ALMOND/rna/XLKHU2JN_T_GX8S06A2_R/hs38/rsem/v1.3.3/PVT1-XLKHU2JN_T_GX8S06A2_R-rnaseq.png','30ad0a4ed8815d602bad9fb7b3fdc2ff','14378533873317339022','CompBio','ccicbscratch'),('2a13dcca-5898-41c9-8331-493bf50c8318','9900-T18A-ALMOND/meth/XLKHU2JN_T_DS0V0X7C_M/plots/XLKHU2JN_T_DS0V0X7C_M.IKZF1_anno.png','c7f6bdf7d277859d382f5b47181540f8','14378533873317339022','CompBio','ccicbscratch'),('2f50a2c8-79ba-4879-a6f2-2fe16ffa582e','9900-T18A-ALMOND/rna/XLKHU2JN_T_GX8S06A2_R/hs38/rsem/v1.3.3/VEGFA-XLKHU2JN_T_GX8S06A2_R-rnaseq.png','281f7c0b2b11af3ab09d3843cd326131','14378533873317339022','CompBio','ccicbscratch'),('32ac13f0-11b8-43b5-b9ec-a53a46bccd92','9900-T18A-ALMOND/rna/XLKHU2JN_T_GX8S06A2_R/hs38/rsem/v1.3.3/PDGFRB-XLKHU2JN_T_GX8S06A2_R-rnaseq.png','a5bb275b66242b251068e5d78d892433','14378533873317339022','CompBio','ccicbscratch'),('39836253-5984-4ec4-9d81-e1b94f0e1f69','9900-T18A-ALMOND/rna/XLKHU2JN_T_GX8S06A2_R/hs38/rsem/v1.3.3/CSF3R-XLKHU2JN_T_GX8S06A2_R-rnaseq.png','b55acaccf83038b46e3a4c5fa3a58012','14378533873317339022','CompBio','ccicbscratch'),('3bd62183-ab8e-4183-90e2-456f21cf85fc','9900-T18A-ALMOND/wgs/XLKHU2JN_T_1BSEK44X_W/hs38/purple/v4_0/plot/XLKHU2JN_T_1BSEK44X_W.copynumber.png','c3a1effc31bcfdd6cc1799b8fe36ed5d','14378533873317339022','CompBio','ccicbscratch'),('3fbf7c6d-8846-4de2-9a1b-932de47eeeda','9900-T18A-ALMOND/rna/XLKHU2JN_T_GX8S06A2_R/hs38/rsem/v1.3.3/XLKHU2JN_T_GX8S06A2_R_RIGProfile.png','fa0cd8ab13b03cbd896108bd63315141','14378533873317339022','CompBio','ccicbscratch'),('4d7ea528-f90b-46ec-9969-120127bb5e9f','9900-T18A-ALMOND/rna/XLKHU2JN_T_GX8S06A2_R/hs38/rsem/v1.3.3/NOTCH3-XLKHU2JN_T_GX8S06A2_R-rnaseq.png','cca3b4a76bfad8efdffaafa0174d6c58','14378533873317339022','CompBio','ccicbscratch'),('50d21125-af76-433f-86c3-be7eb08c6452','9900-T18A-ALMOND/meth/XLKHU2JN_T_DS0V0X7C_M/plots/XLKHU2JN_T_DS0V0X7C_M.RB1_anno.png','ffd224b1afaa847ab1a022478a023ead','14378533873317339022','CompBio','ccicbscratch'),('54a99041-5993-422a-abf5-06e84be204e3','9900-T18A-ALMOND/meth/XLKHU2JN_T_DS0V0X7C_M/plots/209081300045_R03C01.gene.png','c38f5266dfdb7cc59ded641284c75114','14378533873317339022','CompBio','ccicbscratch'),('56995e1f-4293-4c76-b2d9-76fe1fc59d2c','9900-T18A-ALMOND/rna/XLKHU2JN_T_GX8S06A2_R/hs38/rsem/v1.3.3/DDX31-XLKHU2JN_T_GX8S06A2_R-rnaseq.png','931c7d4885fcfdcc1a488bd6afb2ed73','14378533873317339022','CompBio','ccicbscratch'),('5855502a-9522-45b2-a8c1-37108b441770','9900-T18A-ALMOND/plot/XLKHU2JN_T_1BSEK44X_W/linx/XLKHU2JN_T_1BSEK44X_W.clusters19_20.SNCAIP.png','fb011a82bf4d9faaf983fd0526ad8d80','14378533873317339022','CompBio','ccicbscratch'),('672414db-00e0-49b4-af12-0e8366f6ff86','9900-T18A-ALMOND/plot/XLKHU2JN_T_1BSEK44X_W/linx/XLKHU2JN_T_1BSEK44X_W.clusters44.FLI1.png','059c9830a92bc56b7ef6a6de7be9af7a','14378533873317339022','CompBio','ccicbscratch'),('67abdde7-0fde-46b8-9b54-2059d01eeeb7','9900-T18A-ALMOND/rna/XLKHU2JN_T_GX8S06A2_R/hs38/rsem/v1.3.3/TGFB1-XLKHU2JN_T_GX8S06A2_R-rnaseq.png','5858fb10be72258b671b553aaf09d82f','14378533873317339022','CompBio','ccicbscratch'),('6d630e86-e807-440c-8be7-b4dcaae1afa9','9900-T18A-ALMOND/wgs/XLKHU2JN_T_1BSEK44X_W/hs38/cnvlinearplot/v1_0/plot/XLKHU2JN_T_1BSEK44X_W.genome_view.png','937ad93117ed1c02d7bde7282e30712e','14378533873317339022','CompBio','ccicbscratch'),('727b2b4f-0ebd-4575-b2cf-55a11ac86bcb','9900-T18A-ALMOND/wgs/XLKHU2JN_T_1BSEK44X_W/hs38/deconstructsigs/v1_9_0/plot/XLKHU2JN_T_1BSEK44X_W.deconstructsigs.ProfileHeatmap_00.png','d7dc2a6688b52dbcb60e50a6f4599343','14378533873317339022','CompBio','ccicbscratch'),('73502767-3421-4855-af22-dc4a9337840a','9900-T18A-ALMOND/plot/XLKHU2JN_T_1BSEK44X_W/linx/XLKHU2JN_T_1BSEK44X_W.clusters11.DIPK1B,RALGDS.png','5ebd64531dcd992c01ee9c1c3f87a99b','14378533873317339022','CompBio','ccicbscratch'),('78b3fe73-5184-431d-940e-b83b2ffcb3c6','9900-T18A-ALMOND/qc/XLKHU2JN_T_1BSEK44X_W/hs38/multiqc/1_10_1/XLKHU2JN_T_1BSEK44X_W_multiqc_report.html','a5560dbfd01dc9b52de22bc2e4776cf4','14378533873317339022','CompBio','ccicbscratch'),('7ab94e51-2833-4733-ab7e-55a0f344121a','9900-T18A-ALMOND/wgs/XLKHU2JN_T_1BSEK44X_W/hs38/purple/v4_0/plot/XLKHU2JN_T_1BSEK44X_W.segment.png','e943cbcfdf89ea4d82af71fbb1b484dd','14378533873317339022','CompBio','ccicbscratch'),('7b44a1b8-977a-4352-a192-95252ce154b9','9900-T18A-ALMOND/meth/XLKHU2JN_T_DS0V0X7C_M/plots/XLKHU2JN_T_DS0V0X7C_M.MSH2_anno.png','fd15f2116b9a2d98cd1dbbb3b447cca3','14378533873317339022','CompBio','ccicbscratch'),('7cf8275d-e9dc-4bf8-a1e4-5d7e08b2ca1d','9900-T18A-ALMOND/rna/XLKHU2JN_T_GX8S06A2_R/hs38/rsem/v1.3.3/TBR1-XLKHU2JN_T_GX8S06A2_R-rnaseq.png','05b82e722c8399cfa24045bb11d82104','14378533873317339022','CompBio','ccicbscratch'),('7fe9c6a7-2161-477b-9e81-55b51b81dcd3','9900-T18A-ALMOND/meth/XLKHU2JN_T_DS0V0X7C_M/plots/XLKHU2JN_T_DS0V0X7C_M.MSH6_anno.png','b3254cdfab0713ad9fef722387d02116','14378533873317339022','CompBio','ccicbscratch'),('814d7f7c-0d72-44f1-8328-d8c398805b25','9900-T18A-ALMOND/meth/XLKHU2JN_T_DS0V0X7C_M/plots/XLKHU2JN_T_DS0V0X7C_M.RAD51C_anno.png','60dbf1f0d096eae09177ade85e757ceb','14378533873317339022','CompBio','ccicbscratch'),('82ec5c51-3118-43f9-82c2-540de7d49a66','9900-T18A-ALMOND/wgs/XLKHU2JN_T_1BSEK44X_W/hs38/deconstructsigs/v1_9_0/plot/XLKHU2JN_T_1BSEK44X_W.deconstructsigs.ProfileMatching_00.png','657b88e3a83a34edbb44c6ea20b0bc33','14378533873317339022','CompBio','ccicbscratch'),('8f7970bc-5d89-42b2-b657-d1bacbfa11e6','9900-T18A-ALMOND/meth/XLKHU2JN_T_DS0V0X7C_M/plots/XLKHU2JN_T_DS0V0X7C_M.BRCA1_anno.png','70d1e0134291fbdcbb1c2b1a42ed14b4','14378533873317339022','CompBio','ccicbscratch'),('91779fd4-bc01-485e-b801-5d074d3a4c04','9900-T18A-ALMOND/wgs/XLKHU2JN_T_1BSEK44X_W/hs38/purple/v4_0/plot/XLKHU2JN_T_1BSEK44X_W.purity.range.png','58ce618d89c33d759c179355f81dca88','14378533873317339022','CompBio','ccicbscratch'),('994565d1-9e52-4b9f-b8e8-4c3b171157cb','9900-T18A-ALMOND/meth/XLKHU2JN_T_DS0V0X7C_M/plots/XLKHU2JN_T_DS0V0X7C_M.KCNQ1_anno.png','e2aa9f1f92f19457df834cdb45b5124a','14378533873317339022','CompBio','ccicbscratch'),('9a48a70b-07b5-4828-9f96-641e36f29859','9900-T18A-ALMOND/rna/XLKHU2JN_T_GX8S06A2_R/hs38/rsem/v1.3.3/CDKN2A-XLKHU2JN_T_GX8S06A2_R-rnaseq.png','95c1efbe8f8fdd81d75816384cc90f48','14378533873317339022','CompBio','ccicbscratch'),('a2eb16b6-e977-426d-8b44-917435abfa6b','9900-T18A-ALMOND/rna/XLKHU2JN_T_GX8S06A2_R/hs38/rsem/v1.3.3/CARS1-XLKHU2JN_T_GX8S06A2_R-rnaseq.png','f6df256a6429b45d23082f7af8def59f','14378533873317339022','CompBio','ccicbscratch'),('ab7cfee8-414d-45a9-936f-4f8d7c36d20a','9900-T18A-ALMOND/meth/XLKHU2JN_T_DS0V0X7C_M/plots/XLKHU2JN_T_DS0V0X7C_M.BRCA2_anno.png','15eca0c5ba81c515db78c4abbb0e68ba','14378533873317339022','CompBio','ccicbscratch'),('aebf7037-ef0c-4bb9-b809-945b87fe05ea','9900-T18A-ALMOND/wgs/XLKHU2JN_T_1BSEK44X_W/hs38/purple/v4_0/plot/XLKHU2JN_T_1BSEK44X_W.somatic.png','3f520a39d67d45a05ae9cb0994d503e5','14378533873317339022','CompBio','ccicbscratch'),('b28c9f8c-4241-4d5e-90fa-0413e79162c1','9900-T18A-ALMOND/rna/XLKHU2JN_T_GX8S06A2_R/hs38/rsem/v1.3.3/OTX2-XLKHU2JN_T_GX8S06A2_R-rnaseq.png','b5dfe34b08f15901a4a7698a83aaf97c','14378533873317339022','CompBio','ccicbscratch'),('b29e4a32-9cfd-49dd-b132-12a1eeb179d9','9900-T18A-ALMOND/wgs/XLKHU2JN_T_1BSEK44X_W/hs38/purple/v4_0/plot/XLKHU2JN_T_1BSEK44X_W_lt0.5_vaf_distribution.png','8388d2e3dd5e9b1b972ab2467ba52e34','14378533873317339022','CompBio','ccicbscratch'),('b535a27b-0344-404b-9f52-61effb90280d','9900-T18A-ALMOND/meth/XLKHU2JN_T_DS0V0X7C_M/plots/XLKHU2JN_T_DS0V0X7C_M.EZHIP_anno.png','31b9bfe2602a2575b790eb7c6d8556af','14378533873317339022','CompBio','ccicbscratch'),('b82a4323-d583-41b1-b6e4-a0a5a2917e9c','9900-T18A-ALMOND/wgs/XLKHU2JN_T_1BSEK44X_W/hs38/purple/v4_0/plot/XLKHU2JN_T_1BSEK44X_W.somatic.clonality.png','ff765428f195d3f60226c21064b5b22e','14378533873317339022','CompBio','ccicbscratch'),('b9ccbf3e-430b-4192-8ba6-7175e7c109d1','9900-T18A-ALMOND/rna/XLKHU2JN_T_GX8S06A2_R/hs38/rsem/v1.3.3/CDK6-XLKHU2JN_T_GX8S06A2_R-rnaseq.png','ae6e4df10b9f50f54599f8a858b44170','14378533873317339022','CompBio','ccicbscratch'),('c00ae9a4-0e95-4c40-9b00-73f59e19aba4','9900-T18A-ALMOND/rna/XLKHU2JN_T_GX8S06A2_R/hs38/rsem/v1.3.3/ATIC-XLKHU2JN_T_GX8S06A2_R-rnaseq.png','7b55d3c09307b1ce24de9dc2ec6900ba','14378533873317339022','CompBio','ccicbscratch'),('c291271c-2751-45af-82c9-ce47e16851f0','9900-T18A-ALMOND/rna/XLKHU2JN_T_GX8S06A2_R/hs38/rsem/v1.3.3/SNCAIP-XLKHU2JN_T_GX8S06A2_R-rnaseq.png','969eb5c2ca74dc3a1fac57e4ff9df0db','14378533873317339022','CompBio','ccicbscratch'),('c6627bc4-0a45-41fb-99b6-28d2d1efcf7e','9900-T18A-ALMOND/meth/XLKHU2JN_T_DS0V0X7C_M/plots/XLKHU2JN_T_DS0V0X7C_M.MGMT_anno.png','6b7dbf4e2ed56eeb9577f0253728193f','14378533873317339022','CompBio','ccicbscratch'),('c70d8bbb-83ad-466d-b0f8-bafe210bb1bc','9900-T18A-ALMOND/rna/XLKHU2JN_T_GX8S06A2_R/hs38/rsem/v1.3.3/PRDM6-XLKHU2JN_T_GX8S06A2_R-rnaseq.png','4a42a92765b395421d4cc4e9d8306957','14378533873317339022','CompBio','ccicbscratch'),('cf76c2a0-ea13-47bd-8378-7e7e177e032c','9900-T18A-ALMOND/wgs/XLKHU2JN_T_1BSEK44X_W/hs38/purple/v4_0/plot/XLKHU2JN_T_1BSEK44X_W.map.png','bc7bc2f937ff3fa38c23483f799c3f27','14378533873317339022','CompBio','ccicbscratch'),('d5579397-6c73-4d1b-888e-050f49eb45c6','9900-T18A-ALMOND/rna/XLKHU2JN_T_GX8S06A2_R/hs38/rsem/v1.3.3/FLCN-XLKHU2JN_T_GX8S06A2_R-rnaseq.png','e3d4eaab95e2244e466296463d1b22f0','14378533873317339022','CompBio','ccicbscratch'),('dc52cfbe-f15a-44cb-819f-8dbbfdbcac55','9900-T18A-ALMOND/meth/XLKHU2JN_T_DS0V0X7C_M/plots/XLKHU2JN_T_DS0V0X7C_M.IGF2_anno.png','e4b3b108454dfd15aee669da8fa77ace','14378533873317339022','CompBio','ccicbscratch'),('dee119c9-3022-4d0c-a71a-89e8af37bdc1','9900-T18A-ALMOND/wgs/XLKHU2JN_T_1BSEK44X_W/hs38/purple/v4_0/plot/XLKHU2JN_T_1BSEK44X_W.input.png','d3f502455b25d93fa2e3aff99cf5c516','14378533873317339022','CompBio','ccicbscratch'),('dfae94de-8415-471a-9a81-e8dbfc9fba7d','9900-T18A-ALMOND/rna/XLKHU2JN_T_GX8S06A2_R/hs38/rsem/v1.3.3/SMAD3-XLKHU2JN_T_GX8S06A2_R-rnaseq.png','e16fd5da2c5dbbda91b039bf708425d0','14378533873317339022','CompBio','ccicbscratch'),('e5d3af2b-172e-447e-9ff6-95573cdf6f2a','9900-T18A-ALMOND/plot/XLKHU2JN_T_1BSEK44X_W/linx/XLKHU2JN_T_1BSEK44X_W.clusters12.CDK6.png','399113a52e4a9fc6e6a1fff1051a63a5','14378533873317339022','CompBio','ccicbscratch'),('e6428b89-854c-462e-8b78-9e7422c9575e','9900-T18A-ALMOND/meth/XLKHU2JN_T_DS0V0X7C_M/plots/XLKHU2JN_T_DS0V0X7C_M.BCL2L1_anno.png','fabcc05241ef538b028ea9637963e067','14378533873317339022','CompBio','ccicbscratch'),('ecc5b585-5d60-4583-a162-25fdcf1b5614','9900-T18A-ALMOND/meth/XLKHU2JN_T_DS0V0X7C_M/plots/209081300045_R03C01_mgmt.png','146b379d5334a8655acffdda828aa1b7','14378533873317339022','CompBio','ccicbscratch'),('edc191ea-2c2d-4bfd-b87f-cd6e5fe1aa97','9900-T18A-ALMOND/rna/XLKHU2JN_T_GX8S06A2_R/hs38/rsem/v1.3.3/ARAF-XLKHU2JN_T_GX8S06A2_R-rnaseq.png','36b3efcaf88a3d731118c2ed834c1c07','14378533873317339022','CompBio','ccicbscratch'),('f258c1ee-5075-4a7d-a9f6-1ae5c92a3a4d','9900-T18A-ALMOND/wgs/XLKHU2JN_T_1BSEK44X_W/hs38/purple/v4_0/plot/XLKHU2JN_T_1BSEK44X_W.somatic.rainfall.png','cf54569cb1b1f631d97a6445f8fafa8f','14378533873317339022','CompBio','ccicbscratch'),('fcd52d8f-e22f-4b43-8a91-c791c8d81f5e','9900-T18A-ALMOND/plot/XLKHU2JN_T_1BSEK44X_W/linx/XLKHU2JN_T_1BSEK44X_W.clusters19_20.ARGFXP1,SNCAIP.png','c85c3cf096297c715acdca5b88b47655','14378533873317339022','CompBio','ccicbscratch'),('fe63185e-06ac-49af-aa25-6c94f2fc3c4e','9900-T18A-ALMOND/rna/XLKHU2JN_T_GX8S06A2_R/hs38/rsem/v1.3.3/FGF1-XLKHU2JN_T_GX8S06A2_R-rnaseq.png','0e2c9ff56bf6d8de04f2bb52265fed71','14378533873317339022','CompBio','ccicbscratch'),('ff528e81-ef0c-4573-b954-33c62c82c12b','9900-T18A-ALMOND/rna/XLKHU2JN_T_GX8S06A2_R/hs38/rsem/v1.3.3/ENG-XLKHU2JN_T_GX8S06A2_R-rnaseq.png','a10667a7ba5ea4fb44ac4dfad438ea91','14378533873317339022','CompBio','ccicbscratch'),('ff6fd976-2152-4644-b5d1-29534d70ad2b','9900-T18A-ALMOND/wgs/XLKHU2JN_T_1BSEK44X_W/hs38/purple/v4_0/plot/XLKHU2JN_T_1BSEK44X_W.circos.png','4d11be19a9d846df39287a289993d308','14378533873317339022','CompBio','ccicbscratch');
/*!40000 ALTER TABLE `netapp` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `secondary_files`
--

DROP TABLE IF EXISTS `secondary_files`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `secondary_files` (
  `primary_file_id` char(36) NOT NULL,
  `secondary_file_id` char(36) NOT NULL,
  PRIMARY KEY (`primary_file_id`,`secondary_file_id`),
  KEY `fk_secondary_file_id_idx` (`secondary_file_id`),
  CONSTRAINT `fk_primary_file_id` FOREIGN KEY (`primary_file_id`) REFERENCES `datafiles` (`file_id`),
  CONSTRAINT `fk_secondary_file_id` FOREIGN KEY (`secondary_file_id`) REFERENCES `datafiles` (`file_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `secondary_files`
--

LOCK TABLES `secondary_files` WRITE;
/*!40000 ALTER TABLE `secondary_files` DISABLE KEYS */;
/*!40000 ALTER TABLE `secondary_files` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `zcc_zd_bam`
--

DROP TABLE IF EXISTS `zcc_zd_bam`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `zcc_zd_bam` (
  `file_id` varchar(255) NOT NULL,
  `method` enum('rna','wgs') DEFAULT NULL,
  `assembly` tinyint(1) DEFAULT NULL,
  PRIMARY KEY (`file_id`),
  CONSTRAINT `zcc_zd_bam_file_id_foreign` FOREIGN KEY (`file_id`) REFERENCES `datafiles` (`file_id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `zcc_zd_bam`
--

LOCK TABLES `zcc_zd_bam` WRITE;
/*!40000 ALTER TABLE `zcc_zd_bam` DISABLE KEYS */;
/*!40000 ALTER TABLE `zcc_zd_bam` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `zcc_zd_circos`
--

DROP TABLE IF EXISTS `zcc_zd_circos`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `zcc_zd_circos` (
  `file_id` char(36) NOT NULL,
  `type` enum('circos','raw_circos') NOT NULL,
  PRIMARY KEY (`file_id`),
  CONSTRAINT `zcc_zd_circos_file_id_foreign` FOREIGN KEY (`file_id`) REFERENCES `datafiles` (`file_id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `zcc_zd_circos`
--

LOCK TABLES `zcc_zd_circos` WRITE;
/*!40000 ALTER TABLE `zcc_zd_circos` DISABLE KEYS */;
INSERT INTO `zcc_zd_circos` VALUES ('dee119c9-3022-4d0c-a71a-89e8af37bdc1','raw_circos'),('ff6fd976-2152-4644-b5d1-29534d70ad2b','circos');
/*!40000 ALTER TABLE `zcc_zd_circos` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `zcc_zd_fusion`
--

DROP TABLE IF EXISTS `zcc_zd_fusion`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `zcc_zd_fusion` (
  `file_id` char(36) NOT NULL,
  `rnaseq_id` varchar(150) DEFAULT NULL,
  `start_gene` varchar(45) DEFAULT NULL,
  `end_gene` varchar(45) DEFAULT NULL,
  `chr_bkpt1` varchar(15) DEFAULT NULL,
  `pos_bkpt1` int unsigned DEFAULT NULL,
  `chr_bkpt2` varchar(15) DEFAULT NULL,
  `pos_bkpt2` int unsigned DEFAULT NULL,
  PRIMARY KEY (`file_id`),
  CONSTRAINT `zcc_zd_fusion_file_id_foreign` FOREIGN KEY (`file_id`) REFERENCES `datafiles` (`file_id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `zcc_zd_fusion`
--

LOCK TABLES `zcc_zd_fusion` WRITE;
/*!40000 ALTER TABLE `zcc_zd_fusion` DISABLE KEYS */;
/*!40000 ALTER TABLE `zcc_zd_fusion` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `zcc_zd_hts`
--

DROP TABLE IF EXISTS `zcc_zd_hts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `zcc_zd_hts` (
  `file_id` char(36) NOT NULL,
  `hts_id` varchar(255) DEFAULT NULL,
  `drug_id` varchar(255) DEFAULT NULL,
  `type` enum('AUC','IC50','IC50Curve','LN50','LC50','CELLS_END','CELLS_START','SUNRISE','LOGR_BAF','COPY_NUMBER') DEFAULT NULL,
  PRIMARY KEY (`file_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `zcc_zd_hts`
--

LOCK TABLES `zcc_zd_hts` WRITE;
/*!40000 ALTER TABLE `zcc_zd_hts` DISABLE KEYS */;
/*!40000 ALTER TABLE `zcc_zd_hts` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `zcc_zd_linx`
--

DROP TABLE IF EXISTS `zcc_zd_linx`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `zcc_zd_linx` (
  `file_id` char(36) NOT NULL,
  `chr` enum('1','2','3','4','5','6','7','8','9','10','11','12','13','14','15','16','17','18','19','20','21','22','M','X','Y') DEFAULT NULL,
  `cluster_id` varchar(45) DEFAULT NULL,
  `genes` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`file_id`),
  CONSTRAINT `zcc_zd_linx_file_id_foreign` FOREIGN KEY (`file_id`) REFERENCES `datafiles` (`file_id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `zcc_zd_linx`
--

LOCK TABLES `zcc_zd_linx` WRITE;
/*!40000 ALTER TABLE `zcc_zd_linx` DISABLE KEYS */;
INSERT INTO `zcc_zd_linx` VALUES ('5855502a-9522-45b2-a8c1-37108b441770',NULL,'19,20','SNCAIP'),('672414db-00e0-49b4-af12-0e8366f6ff86',NULL,'44','FLI1'),('73502767-3421-4855-af22-dc4a9337840a',NULL,'11','DIPK1B,RALGDS'),('e5d3af2b-172e-447e-9ff6-95573cdf6f2a',NULL,'12','CDK6'),('fcd52d8f-e22f-4b43-8a91-c791c8d81f5e',NULL,'19,20','ARGFXP1,SNCAIP');
/*!40000 ALTER TABLE `zcc_zd_linx` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `zcc_zd_methylation`
--

DROP TABLE IF EXISTS `zcc_zd_methylation`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `zcc_zd_methylation` (
  `file_id` char(36) NOT NULL,
  `type` enum('wgs','epic','mgmt') NOT NULL,
  PRIMARY KEY (`file_id`),
  CONSTRAINT `zcc_zd_methylation_file_id_foreign` FOREIGN KEY (`file_id`) REFERENCES `datafiles` (`file_id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `zcc_zd_methylation`
--

LOCK TABLES `zcc_zd_methylation` WRITE;
/*!40000 ALTER TABLE `zcc_zd_methylation` DISABLE KEYS */;
INSERT INTO `zcc_zd_methylation` VALUES ('54a99041-5993-422a-abf5-06e84be204e3','epic'),('6d630e86-e807-440c-8be7-b4dcaae1afa9','wgs'),('ecc5b585-5d60-4583-a162-25fdcf1b5614','mgmt');
/*!40000 ALTER TABLE `zcc_zd_methylation` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `zcc_zd_methylation_genes`
--

DROP TABLE IF EXISTS `zcc_zd_methylation_genes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `zcc_zd_methylation_genes` (
  `file_id` char(36) NOT NULL,
  `meth_sample_id` varchar(150) DEFAULT NULL,
  `gene` varchar(45) DEFAULT NULL,
  PRIMARY KEY (`file_id`),
  CONSTRAINT `zcc_zd_methylation_genes_file_id_foreign` FOREIGN KEY (`file_id`) REFERENCES `datafiles` (`file_id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `zcc_zd_methylation_genes`
--

LOCK TABLES `zcc_zd_methylation_genes` WRITE;
/*!40000 ALTER TABLE `zcc_zd_methylation_genes` DISABLE KEYS */;
INSERT INTO `zcc_zd_methylation_genes` VALUES ('05d15bd0-8dd2-4acd-918e-50d3bbc7355a','04-0001_463170_T_M','PALB2'),('2a13dcca-5898-41c9-8331-493bf50c8318','04-0001_463170_T_M','IKZF1'),('50d21125-af76-433f-86c3-be7eb08c6452','04-0001_463170_T_M','RB1'),('7b44a1b8-977a-4352-a192-95252ce154b9','04-0001_463170_T_M','MSH2'),('7fe9c6a7-2161-477b-9e81-55b51b81dcd3','04-0001_463170_T_M','MSH6'),('814d7f7c-0d72-44f1-8328-d8c398805b25','04-0001_463170_T_M','RAD51C'),('8f7970bc-5d89-42b2-b657-d1bacbfa11e6','04-0001_463170_T_M','BRCA1'),('994565d1-9e52-4b9f-b8e8-4c3b171157cb','04-0001_463170_T_M','KCNQ1'),('ab7cfee8-414d-45a9-936f-4f8d7c36d20a','04-0001_463170_T_M','BRCA2'),('b535a27b-0344-404b-9f52-61effb90280d','04-0001_463170_T_M','EZHIP'),('c6627bc4-0a45-41fb-99b6-28d2d1efcf7e','04-0001_463170_T_M','MGMT'),('dc52cfbe-f15a-44cb-819f-8dbbfdbcac55','04-0001_463170_T_M','IGF2'),('e6428b89-854c-462e-8b78-9e7422c9575e','04-0001_463170_T_M','BCL2L1');
/*!40000 ALTER TABLE `zcc_zd_methylation_genes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `zcc_zd_mutsig`
--

DROP TABLE IF EXISTS `zcc_zd_mutsig`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `zcc_zd_mutsig` (
  `file_id` char(36) NOT NULL,
  `type` enum('fit','matching','matrix') NOT NULL,
  PRIMARY KEY (`file_id`),
  CONSTRAINT `zcc_zd_mutsig_file_id_foreign` FOREIGN KEY (`file_id`) REFERENCES `datafiles` (`file_id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `zcc_zd_mutsig`
--

LOCK TABLES `zcc_zd_mutsig` WRITE;
/*!40000 ALTER TABLE `zcc_zd_mutsig` DISABLE KEYS */;
INSERT INTO `zcc_zd_mutsig` VALUES ('0314338e-a07f-4ffd-b1db-c568f72b2a1b','fit'),('727b2b4f-0ebd-4575-b2cf-55a11ac86bcb','matrix'),('82ec5c51-3118-43f9-82c2-540de7d49a66','matching');
/*!40000 ALTER TABLE `zcc_zd_mutsig` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `zcc_zd_qc`
--

DROP TABLE IF EXISTS `zcc_zd_qc`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `zcc_zd_qc` (
  `file_id` char(36) NOT NULL,
  `type` enum('vaf_subclonal_dist','rig_profile','cnv_profile','vaf_clonal_dist','purple_minor_allele_ploidy','purple_clonality_model','purple_fitted_segment','purple_kataegis_clusters','purple_somatic_variant_ploidy','purple_copy_number','purple_purity_range','report') DEFAULT NULL,
  PRIMARY KEY (`file_id`),
  CONSTRAINT `zcc_zd_qc_file_id_foreign` FOREIGN KEY (`file_id`) REFERENCES `datafiles` (`file_id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `zcc_zd_qc`
--

LOCK TABLES `zcc_zd_qc` WRITE;
/*!40000 ALTER TABLE `zcc_zd_qc` DISABLE KEYS */;
INSERT INTO `zcc_zd_qc` VALUES ('0478e35d-781f-461a-a199-f8ed578f779e','vaf_subclonal_dist'),('3bd62183-ab8e-4183-90e2-456f21cf85fc','purple_copy_number'),('3fbf7c6d-8846-4de2-9a1b-932de47eeeda','rig_profile'),('6d630e86-e807-440c-8be7-b4dcaae1afa9','cnv_profile'),('78b3fe73-5184-431d-940e-b83b2ffcb3c6','report'),('7ab94e51-2833-4733-ab7e-55a0f344121a','purple_fitted_segment'),('91779fd4-bc01-485e-b801-5d074d3a4c04','purple_purity_range'),('aebf7037-ef0c-4bb9-b809-945b87fe05ea','purple_somatic_variant_ploidy'),('b29e4a32-9cfd-49dd-b132-12a1eeb179d9','vaf_clonal_dist'),('b82a4323-d583-41b1-b6e4-a0a5a2917e9c','purple_clonality_model'),('cf76c2a0-ea13-47bd-8378-7e7e177e032c','purple_minor_allele_ploidy'),('f258c1ee-5075-4a7d-a9f6-1ae5c92a3a4d','purple_kataegis_clusters');
/*!40000 ALTER TABLE `zcc_zd_qc` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `zcc_zd_reports`
--

DROP TABLE IF EXISTS `zcc_zd_reports`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `zcc_zd_reports` (
  `file_id` char(36) NOT NULL,
  `report_type` varchar(50) NOT NULL,
  `version` varchar(255) NOT NULL,
  PRIMARY KEY (`file_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `zcc_zd_reports`
--

LOCK TABLES `zcc_zd_reports` WRITE;
/*!40000 ALTER TABLE `zcc_zd_reports` DISABLE KEYS */;
/*!40000 ALTER TABLE `zcc_zd_reports` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `zcc_zd_rna_classifier`
--

DROP TABLE IF EXISTS `zcc_zd_rna_classifier`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `zcc_zd_rna_classifier` (
  `file_id` char(36) NOT NULL,
  `rnaseq_id` varchar(150) DEFAULT NULL,
  `classifier` enum('ALLSorts','TALLSorts') DEFAULT NULL,
  PRIMARY KEY (`file_id`),
  CONSTRAINT `zcc_zd_rna_classifier_file_id_foreign` FOREIGN KEY (`file_id`) REFERENCES `datafiles` (`file_id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `zcc_zd_rna_classifier`
--

LOCK TABLES `zcc_zd_rna_classifier` WRITE;
/*!40000 ALTER TABLE `zcc_zd_rna_classifier` DISABLE KEYS */;
/*!40000 ALTER TABLE `zcc_zd_rna_classifier` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `zcc_zd_rna_seq`
--

DROP TABLE IF EXISTS `zcc_zd_rna_seq`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `zcc_zd_rna_seq` (
  `file_id` char(36) NOT NULL,
  `rnaseq_id` varchar(150) DEFAULT NULL,
  `gene` varchar(45) DEFAULT NULL,
  PRIMARY KEY (`file_id`),
  CONSTRAINT `zcc_zd_rna_seq_file_id_foreign` FOREIGN KEY (`file_id`) REFERENCES `datafiles` (`file_id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `zcc_zd_rna_seq`
--

LOCK TABLES `zcc_zd_rna_seq` WRITE;
/*!40000 ALTER TABLE `zcc_zd_rna_seq` DISABLE KEYS */;
INSERT INTO `zcc_zd_rna_seq` VALUES ('00c3c052-ed0c-4a53-8975-342d10b99210','04-0001-463174-T-R','OTX2-AS1'),('00f498c5-352c-4cf6-ab71-d5eefba40d9a','04-0001-463174-T-R','HDAC1'),('080280ed-4e7f-4e73-8bdb-2e148afbe6ea','04-0001-463174-T-R','CCNB1IP1'),('09e99c8f-92d0-4c85-90d3-429624c83984','04-0001-463174-T-R','PVT1'),('274a4bec-e4c3-4f7d-808f-56103e97f047','04-0001-463174-T-R','OTX2-AS1'),('2f50a2c8-79ba-4879-a6f2-2fe16ffa582e','04-0001-463174-T-R','VEGFA'),('32ac13f0-11b8-43b5-b9ec-a53a46bccd92','04-0001-463174-T-R','PDGFRB'),('39836253-5984-4ec4-9d81-e1b94f0e1f69','04-0001-463174-T-R','CSF3R'),('4d7ea528-f90b-46ec-9969-120127bb5e9f','04-0001-463174-T-R','NOTCH3'),('56995e1f-4293-4c76-b2d9-76fe1fc59d2c','04-0001-463174-T-R','DDX31'),('67abdde7-0fde-46b8-9b54-2059d01eeeb7','04-0001-463174-T-R','TGFB1'),('7cf8275d-e9dc-4bf8-a1e4-5d7e08b2ca1d','04-0001-463174-T-R','TBR1'),('9a48a70b-07b5-4828-9f96-641e36f29859','04-0001-463174-T-R','CDKN2A'),('a2eb16b6-e977-426d-8b44-917435abfa6b','04-0001-463174-T-R','CARS1'),('b28c9f8c-4241-4d5e-90fa-0413e79162c1','04-0001-463174-T-R','OTX2'),('b5ff1326-a6ec-4e29-9937-3b8a0dde068e','04-0001-463174-T-R','OTX2'),('b9ccbf3e-430b-4192-8ba6-7175e7c109d1','04-0001-463174-T-R','CDK6'),('c00ae9a4-0e95-4c40-9b00-73f59e19aba4','04-0001-463174-T-R','ATIC'),('c291271c-2751-45af-82c9-ce47e16851f0','04-0001-463174-T-R','SNCAIP'),('c70d8bbb-83ad-466d-b0f8-bafe210bb1bc','04-0001-463174-T-R','PRDM6'),('d5579397-6c73-4d1b-888e-050f49eb45c6','04-0001-463174-T-R','FLCN'),('dfae94de-8415-471a-9a81-e8dbfc9fba7d','04-0001-463174-T-R','SMAD3'),('edc191ea-2c2d-4bfd-b87f-cd6e5fe1aa97','04-0001-463174-T-R','ARAF'),('fe63185e-06ac-49af-aa25-6c94f2fc3c4e','04-0001-463174-T-R','FGF1'),('ff528e81-ef0c-4573-b954-33c62c82c12b','04-0001-463174-T-R','ENG');
/*!40000 ALTER TABLE `zcc_zd_rna_seq` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `zcc_zd_signatures`
--

DROP TABLE IF EXISTS `zcc_zd_signatures`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `zcc_zd_signatures` (
  `file_id` char(36) NOT NULL,
  `filename` varchar(255) NOT NULL,
  `md5` varchar(32) NOT NULL,
  `user` varchar(255) NOT NULL,
  `key` varchar(255) NOT NULL,
  `bucket` varchar(255) NOT NULL,
  `etag` varchar(255) NOT NULL,
  PRIMARY KEY (`file_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `zcc_zd_signatures`
--

LOCK TABLES `zcc_zd_signatures` WRITE;
/*!40000 ALTER TABLE `zcc_zd_signatures` DISABLE KEYS */;
/*!40000 ALTER TABLE `zcc_zd_signatures` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `zcc_zd_tsv`
--

DROP TABLE IF EXISTS `zcc_zd_tsv`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `zcc_zd_tsv` (
  `file_id` char(36) NOT NULL,
  `variant_type` enum('SNV','CNV','RNA_SEQ','CYTOGENETICS','SV','GERMLINE_CNV','GERMLINE_SNV','METHYLATION','MUTATIONAL_SIG','HTS') NOT NULL,
  `type` enum('index','main') DEFAULT 'main',
  `filtered` tinyint(1) DEFAULT NULL,
  PRIMARY KEY (`file_id`),
  CONSTRAINT `zcc_zd_tsv_file_id_foreign` FOREIGN KEY (`file_id`) REFERENCES `datafiles` (`file_id`) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `zcc_zd_tsv`
--

LOCK TABLES `zcc_zd_tsv` WRITE;
/*!40000 ALTER TABLE `zcc_zd_tsv` DISABLE KEYS */;
/*!40000 ALTER TABLE `zcc_zd_tsv` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2025-06-16 14:51:46
