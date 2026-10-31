-- V7: optimistic lock column + query indexes
ALTER TABLE task ADD COLUMN version INT NOT NULL DEFAULT 0 COMMENT '乐观锁版本号';

CREATE INDEX idx_task_available ON task (completion_status, end_time, created_at);
CREATE INDEX idx_task_category  ON task (category, completion_status, created_at);
CREATE INDEX idx_task_urgent    ON task (is_urgent, completion_status, created_at);
CREATE INDEX idx_task_accepter  ON task (accepter_stuID, completion_status);
