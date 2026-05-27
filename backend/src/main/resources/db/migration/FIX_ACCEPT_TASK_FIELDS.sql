-- ============================================
-- 修复接单功能 - 添加缺失的数据库字段
-- ============================================
-- 问题：task表缺少 accepter_stu_id 和 completion_status 字段
-- 原因：数据库迁移脚本未执行
-- ============================================

USE campus_helper;

-- 步骤1: 检查task表当前结构
DESCRIBE task;

-- 步骤2: 为task表添加缺失的字段
-- 如果字段已存在会报错，可以忽略或先删除字段再添加

-- 添加接单人学号字段
ALTER TABLE task 
ADD COLUMN IF NOT EXISTS accepter_stu_id VARCHAR(20) DEFAULT NULL COMMENT '接单人学号' AFTER publisher_stuID;

-- 添加任务完成状态字段
ALTER TABLE task 
ADD COLUMN IF NOT EXISTS completion_status TINYINT DEFAULT 0 COMMENT '完成状态: 0-未接单, 1-已接单, 2-待确认, 3-已完成' AFTER accepter_stu_id;

-- 步骤3: 验证字段是否添加成功
DESCRIBE task;

-- 步骤4: 检查字段数据
SELECT 
    id,
    title,
    publisher_stuID,
    accepter_stu_id,
    completion_status
FROM task
LIMIT 5;

-- 步骤5: 修复现有数据（将所有NULL值设置为0）
UPDATE task 
SET completion_status = 0 
WHERE completion_status IS NULL;

-- 步骤6: 最终验证
SELECT 
    completion_status,
    COUNT(*) as count
FROM task
GROUP BY completion_status;

-- ============================================
-- 执行完成后，重启后端服务即可正常使用接单功能
-- ============================================
