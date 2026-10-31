-- V12: 根据种子任务补齐积分流水，并回算用户资料分数。
-- 积分规则必须与 com.campushelper.domain.task.ScorePolicy 保持一致。
-- 只写入 dump 中真实存在的用户，避免旧数据库升级时触发 points_ledger 的用户外键。
INSERT INTO points_ledger (stu_id, task_id, reason, amount, created_at)
SELECT v.stu_id, v.task_id, v.reason, v.amount, v.created_at
FROM (
  SELECT '241250008' AS stu_id, 4 AS task_id, 'RATING_ACCEPTER' AS reason, 20 AS amount, DATE_SUB(NOW(), INTERVAL 15486 MINUTE) AS created_at
  UNION ALL
  SELECT '241250008' AS stu_id, 4 AS task_id, 'TASK_COMPLETED' AS reason, 102 AS amount, DATE_SUB(NOW(), INTERVAL 15906 MINUTE) AS created_at
  UNION ALL
  SELECT '241250021' AS stu_id, 5 AS task_id, 'RATING_ACCEPTER' AS reason, 2 AS amount, DATE_SUB(NOW(), INTERVAL 15655 MINUTE) AS created_at
  UNION ALL
  SELECT '241250013' AS stu_id, 5 AS task_id, 'RATING_PUBLISHER' AS reason, 30 AS amount, DATE_SUB(NOW(), INTERVAL 15175 MINUTE) AS created_at
  UNION ALL
  SELECT '241250021' AS stu_id, 5 AS task_id, 'TASK_COMPLETED' AS reason, 101 AS amount, DATE_SUB(NOW(), INTERVAL 15955 MINUTE) AS created_at
  UNION ALL
  SELECT '241250008' AS stu_id, 8 AS task_id, 'RATING_ACCEPTER' AS reason, 40 AS amount, DATE_SUB(NOW(), INTERVAL 11216 MINUTE) AS created_at
  UNION ALL
  SELECT '241250008' AS stu_id, 8 AS task_id, 'TASK_COMPLETED' AS reason, 133 AS amount, DATE_SUB(NOW(), INTERVAL 11456 MINUTE) AS created_at
  UNION ALL
  SELECT '241250013' AS stu_id, 9 AS task_id, 'RATING_ACCEPTER' AS reason, 18 AS amount, DATE_SUB(NOW(), INTERVAL 16091 MINUTE) AS created_at
  UNION ALL
  SELECT '241250001' AS stu_id, 9 AS task_id, 'RATING_PUBLISHER' AS reason, 30 AS amount, DATE_SUB(NOW(), INTERVAL 15671 MINUTE) AS created_at
  UNION ALL
  SELECT '241250013' AS stu_id, 9 AS task_id, 'TASK_COMPLETED' AS reason, 131 AS amount, DATE_SUB(NOW(), INTERVAL 16511 MINUTE) AS created_at
  UNION ALL
  SELECT '241250002' AS stu_id, 12 AS task_id, 'RATING_ACCEPTER' AS reason, 9 AS amount, DATE_SUB(NOW(), INTERVAL 12972 MINUTE) AS created_at
  UNION ALL
  SELECT '241250002' AS stu_id, 12 AS task_id, 'TASK_COMPLETED' AS reason, 101 AS amount, DATE_SUB(NOW(), INTERVAL 13812 MINUTE) AS created_at
  UNION ALL
  SELECT '241250022' AS stu_id, 13 AS task_id, 'RATING_ACCEPTER' AS reason, 14 AS amount, DATE_SUB(NOW(), INTERVAL 6844 MINUTE) AS created_at
  UNION ALL
  SELECT '241250005' AS stu_id, 13 AS task_id, 'RATING_PUBLISHER' AS reason, 30 AS amount, DATE_SUB(NOW(), INTERVAL 6664 MINUTE) AS created_at
  UNION ALL
  SELECT '241250022' AS stu_id, 13 AS task_id, 'TASK_COMPLETED' AS reason, 132 AS amount, DATE_SUB(NOW(), INTERVAL 7624 MINUTE) AS created_at
  UNION ALL
  SELECT '241250011' AS stu_id, 19 AS task_id, 'RATING_ACCEPTER' AS reason, 37 AS amount, DATE_SUB(NOW(), INTERVAL 8954 MINUTE) AS created_at
  UNION ALL
  SELECT '241250011' AS stu_id, 19 AS task_id, 'TASK_COMPLETED' AS reason, 107 AS amount, DATE_SUB(NOW(), INTERVAL 9734 MINUTE) AS created_at
  UNION ALL
  SELECT '241250013' AS stu_id, 27 AS task_id, 'TASK_COMPLETED' AS reason, 104 AS amount, DATE_SUB(NOW(), INTERVAL 15914 MINUTE) AS created_at
  UNION ALL
  SELECT '241250010' AS stu_id, 34 AS task_id, 'TASK_COMPLETED' AS reason, 132 AS amount, DATE_SUB(NOW(), INTERVAL 7484 MINUTE) AS created_at
  UNION ALL
  SELECT '241250007' AS stu_id, 35 AS task_id, 'TASK_COMPLETED' AS reason, 101 AS amount, DATE_SUB(NOW(), INTERVAL 12563 MINUTE) AS created_at
  UNION ALL
  SELECT '241250006' AS stu_id, 38 AS task_id, 'TASK_COMPLETED' AS reason, 110 AS amount, DATE_SUB(NOW(), INTERVAL 17023 MINUTE) AS created_at
  UNION ALL
  SELECT '241250008' AS stu_id, 40 AS task_id, 'RATING_ACCEPTER' AS reason, 56 AS amount, DATE_SUB(NOW(), INTERVAL 8363 MINUTE) AS created_at
  UNION ALL
  SELECT '241250023' AS stu_id, 40 AS task_id, 'RATING_PUBLISHER' AS reason, 30 AS amount, DATE_SUB(NOW(), INTERVAL 8123 MINUTE) AS created_at
  UNION ALL
  SELECT '241250008' AS stu_id, 40 AS task_id, 'TASK_COMPLETED' AS reason, 136 AS amount, DATE_SUB(NOW(), INTERVAL 8903 MINUTE) AS created_at
  UNION ALL
  SELECT '241250003' AS stu_id, 43 AS task_id, 'TASK_COMPLETED' AS reason, 103 AS amount, DATE_SUB(NOW(), INTERVAL 10464 MINUTE) AS created_at
  UNION ALL
  SELECT '241250006' AS stu_id, 45 AS task_id, 'RATING_ACCEPTER' AS reason, 7 AS amount, DATE_SUB(NOW(), INTERVAL 6073 MINUTE) AS created_at
  UNION ALL
  SELECT '241250012' AS stu_id, 45 AS task_id, 'RATING_PUBLISHER' AS reason, 30 AS amount, DATE_SUB(NOW(), INTERVAL 5953 MINUTE) AS created_at
  UNION ALL
  SELECT '241250006' AS stu_id, 45 AS task_id, 'TASK_COMPLETED' AS reason, 132 AS amount, DATE_SUB(NOW(), INTERVAL 6373 MINUTE) AS created_at
  UNION ALL
  SELECT '241250005' AS stu_id, 46 AS task_id, 'TASK_COMPLETED' AS reason, 105 AS amount, DATE_SUB(NOW(), INTERVAL 8361 MINUTE) AS created_at
  UNION ALL
  SELECT '241250010' AS stu_id, 47 AS task_id, 'RATING_ACCEPTER' AS reason, -13 AS amount, DATE_SUB(NOW(), INTERVAL 7067 MINUTE) AS created_at
  UNION ALL
  SELECT '241250018' AS stu_id, 47 AS task_id, 'RATING_PUBLISHER' AS reason, 30 AS amount, DATE_SUB(NOW(), INTERVAL 6887 MINUTE) AS created_at
  UNION ALL
  SELECT '241250010' AS stu_id, 47 AS task_id, 'TASK_COMPLETED' AS reason, 107 AS amount, DATE_SUB(NOW(), INTERVAL 7727 MINUTE) AS created_at
) v
WHERE EXISTS (SELECT 1 FROM user u WHERE u.stuID = v.stu_id);

UPDATE user_profile p
JOIN (
    SELECT stu_id,
           SUM(amount) AS total,
           SUM(reason = 'TASK_COMPLETED') AS done
    FROM points_ledger
    GROUP BY stu_id
) l ON l.stu_id = p.stu_id
SET p.score = GREATEST(l.total, 0),
    p.tasks_completed = l.done;
