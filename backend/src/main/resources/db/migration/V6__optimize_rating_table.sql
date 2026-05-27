-- 修改 task_rating 表结构，确保评价记录完全独立
-- 删除旧的唯一约束（如果存在）
ALTER TABLE task_rating DROP INDEX IF EXISTS unique_task_rating;

-- 添加新的唯一约束：每个任务的每个评价人只能评价一次
ALTER TABLE task_rating 
ADD CONSTRAINT unique_task_rater UNIQUE (task_id, rater_stu_id);

-- 添加索引优化查询性能
CREATE INDEX idx_ratee ON task_rating(ratee_stu_id);
CREATE INDEX idx_rating_type ON task_rating(rater_role);
