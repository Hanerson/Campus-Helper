CREATE TABLE points_ledger (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    stu_id VARCHAR(32) NOT NULL,
    task_id BIGINT NOT NULL,
    reason VARCHAR(32) NOT NULL COMMENT 'TASK_COMPLETED / RATING_ACCEPTER / RATING_PUBLISHER',
    amount INT NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uk_points_ledger (task_id, stu_id, reason),
    KEY idx_points_stu (stu_id, created_at),
    CONSTRAINT fk_points_user FOREIGN KEY (stu_id) REFERENCES user (stuID) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
