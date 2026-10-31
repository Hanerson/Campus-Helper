INSERT INTO user (stuID, email, password, role)
SELECT '241250000', '241250000@smail.nju.edu.cn',
       '$2a$10$Jh6MbE8u.ejuc.wMG1RsxOC2U73wsmGFoBxklC67eAG/3SmZiuCV.', 'admin'
WHERE NOT EXISTS (SELECT 1 FROM user WHERE stuID = '241250000');

INSERT INTO user_profile (stu_id, nickname, campus, department, bio, score, tasks_completed)
SELECT '241250000', '平台管理员', '仙林校区', '软件学院', '负责校园互助平台的日常运营', 0, 0
WHERE NOT EXISTS (SELECT 1 FROM user_profile WHERE stu_id = '241250000');
