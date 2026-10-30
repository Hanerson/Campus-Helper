UPDATE task SET category = '代取快递' WHERE category IN ('代跑腿', '代取件');
UPDATE task SET category = '代买代办' WHERE category IN ('代办', '代买', '占座', '代签到');
UPDATE task SET category = '打印复印' WHERE category IN ('代打印', '打印', '打印资料');
UPDATE task SET category = '学习互助' WHERE category IN ('学习辅助', '数据处理', '学术讨论');
UPDATE task SET category = '技术求助' WHERE category IN ('技术求助', '技术支持');
UPDATE task SET category = '寻找队友' WHERE category IN ('组队', '活动');
UPDATE task SET category = '其他事务' WHERE category IN ('其他', '搬运');
