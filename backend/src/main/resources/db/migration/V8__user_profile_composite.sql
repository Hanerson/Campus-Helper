-- V8: generated composite score for leaderboard ordering
ALTER TABLE user_profile
    ADD COLUMN composite_score DECIMAL(10,2)
        GENERATED ALWAYS AS (score / 10.0 * 0.3 + tasks_completed) STORED
        COMMENT '综合得分 = 积分/10*0.3 + 完成单数';

CREATE INDEX idx_profile_composite ON user_profile (composite_score DESC);
CREATE INDEX idx_profile_score ON user_profile (score DESC);
CREATE INDEX idx_profile_tasks ON user_profile (tasks_completed DESC);
