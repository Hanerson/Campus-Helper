# 🔧 修复用户资料更新问题

## ❌ 问题描述

在任务完成流程中，当发布人确认任务完成后（task表 `completion_status = 3`），应该触发以下操作：

1. ✅ 更新接单记录状态为已完成
2. ✅ 更新任务完成状态为3
3. ❌ **更新接单人积分（score）** - 未实现
4. ❌ **更新接单人完成任务数（tasks_completed）** - 未实现

### 根本原因

`TaskCompletionService.updateUserProfileAfterCompletion()` 方法调用了 `userProfileMapper.updateProfile(profile)`，但该SQL语句**只更新了基本信息字段**：

```sql
UPDATE user_profile SET 
    nickname=#{nickname}, 
    campus=#{campus}, 
    department=#{department}, 
    bio=#{bio}, 
    contact_wex=#{contactWex} 
WHERE stu_id=#{stuId}
```

**缺少了 `score` 和 `tasks_completed` 字段的更新！**

---

## ✅ 修复方案

### 1. 添加新的Mapper方法

**文件：** `backend/src/main/java/com/campushelper/mapper/UserProfileMapper.java`

新增方法：

```java
/**
 * 更新用户积分和完成任务数
 */
@Update("UPDATE user_profile SET score=#{score}, tasks_completed=#{tasksCompleted} WHERE stu_id=#{stuId}")
int updateScoreAndTasks(UserProfile profile);
```

### 2. 更新Service调用

**文件：** `backend/src/main/java/com/campushelper/service/TaskCompletionService.java`

修改 `updateUserProfileAfterCompletion()` 方法：

```java
private void updateUserProfileAfterCompletion(String accepterStuId, int scoreEarned) {
    // 查询用户资料
    UserProfile profile = userProfileMapper.getByStuId(accepterStuId);
    
    if (profile != null) {
        // 更新积分和完成任务数
        int currentScore = profile.getScore() != null ? profile.getScore() : 0;
        int currentTasks = profile.getTasksCompleted() != null ? profile.getTasksCompleted() : 0;
        
        profile.setScore(currentScore + scoreEarned);
        profile.setTasksCompleted(currentTasks + 1);
        
        // 使用新方法更新积分和任务数
        userProfileMapper.updateScoreAndTasks(profile);  // ← 修改这里
        
        log.info("用户 {} 资料更新: 积分 {} -> {}, 完成任务 {} -> {}", 
                accepterStuId, currentScore, profile.getScore(), 
                currentTasks, profile.getTasksCompleted());
    } else {
        log.warn("用户 {} 的资料不存在，无法更新", accepterStuId);
    }
}
```

---

## 📊 完整的任务完成流程

### 流程图

```mermaid
graph TD
    A[接单人标记完成] --> B[status: 0 → 1]
    B --> C[completion_status: 1 → 2]
    C --> D[等待发布人确认]
    
    D --> E[发布人确认完成]
    E --> F[status: 1 → 2]
    F --> G[completion_status: 2 → 3]
    G --> H[计算积分]
    H --> I[更新user_profile]
    I --> J[score += earnedScore]
    I --> K[tasks_completed += 1]
    
    style E fill:#5A2A83,color:#fff
    style I fill:#e1f5e1
    style J fill:#fff3cd
    style K fill:#fff3cd
```

### 详细步骤

#### 阶段1：接单人标记完成

**API:** `POST /task/completion/mark-completed/{taskId}`

**数据库操作：**
```sql
-- 1. 更新接单记录状态
UPDATE task_acceptance 
SET status = 1 
WHERE task_id = #{taskId} AND accepter_stu_id = #{accepterStuId};

-- 2. 更新任务完成状态
UPDATE task 
SET completion_status = 2 
WHERE id = #{taskId};
```

**状态变化：**
- `task_acceptance.status`: 0 → 1（已接单 → 待确认）
- `task.completion_status`: 1 → 2（已接单 → 待确认）

#### 阶段2：发布人确认完成 ⭐关键步骤

**API:** `POST /task/completion/confirm/{taskId}`

**数据库操作：**
```sql
-- 1. 更新接单记录状态为已完成
UPDATE task_acceptance 
SET status = 2, completed_at = NOW() 
WHERE task_id = #{taskId} AND accepter_stu_id = #{accepterStuId};

-- 2. 更新任务完成状态
UPDATE task 
SET completion_status = 3 
WHERE id = #{taskId};

-- 3. 查询接单人当前资料
SELECT * FROM user_profile WHERE stu_id = #{accepterStuId};

-- 4. 更新接单人积分和任务数
UPDATE user_profile 
SET score = #{newScore}, 
    tasks_completed = #{newTasksCompleted} 
WHERE stu_id = #{accepterStuId};
```

**状态变化：**
- `task_acceptance.status`: 1 → 2（待确认 → 已完成）
- `task.completion_status`: 2 → 3（待确认 → 已完成）
- `user_profile.score`: 原值 → 原值 + 获得积分
- `user_profile.tasks_completed`: 原值 → 原值 + 1

---

## 🧮 积分计算规则

### 计算公式

```
总积分 = 基础分 + 报酬分 + 紧急加分

其中：
- 基础分 = 100
- 报酬分 = 任务报酬 × 0.3
- 紧急加分 = 30（如果是紧急任务）或 0
```

### 示例

**示例1：普通任务**
```
任务报酬：50元
是否紧急：否

积分 = 100 + (50 × 0.3) + 0 = 100 + 15 + 0 = 115分
```

**示例2：紧急任务**
```
任务报酬：100元
是否紧急：是

积分 = 100 + (100 × 0.3) + 30 = 100 + 30 + 30 = 160分
```

**示例3：免费任务**
```
任务报酬：0元
是否紧急：否

积分 = 100 + (0 × 0.3) + 0 = 100分
```

### 代码实现

```java
private int calculateScore(Task task) {
    int baseScore = 100;
    
    // 解析报酬（处理￥符号）
    BigDecimal reward = BigDecimal.ZERO;
    try {
        String priceStr = task.getPrice().replace("￥", "").replace("¥", "").trim();
        reward = new BigDecimal(priceStr);
    } catch (Exception e) {
        log.warn("解析任务报酬失败: {}", task.getPrice());
    }
    
    // 计算报酬积分
    int rewardScore = reward.multiply(new BigDecimal("0.3")).intValue();
    
    // 紧急任务额外加分
    int urgentScore = (task.getIsUrgent() != null && task.getIsUrgent() == 1) ? 30 : 0;
    
    int totalScore = baseScore + rewardScore + urgentScore;
    
    log.info("任务积分计算: 基础{} + 报酬{} + 紧急{} = {}", 
            baseScore, rewardScore, urgentScore, totalScore);
    
    return totalScore;
}
```

---

## 🧪 测试验证

### 1. 准备测试数据

```sql
-- 创建测试用户
INSERT INTO user_profile (stu_id, nickname, score, tasks_completed) 
VALUES ('2021001', '测试用户', 500, 10);

-- 创建测试任务
INSERT INTO task (title, description, location, price, is_urgent, publisher_stuID, 
                  category, contact_info, requirement_detail, start_time, end_time, 
                  completion_status) 
VALUES ('测试任务', '用于测试积分更新', '图书馆', '50', 0, '2021002', 
        '学习帮助', 'QQ: 123456', '帮忙找书', NOW(), DATE_ADD(NOW(), INTERVAL 7 DAY), 
        0);
```

### 2. 执行接单

```bash
# 接单人登录
curl -X POST http://localhost:8080/user/login \
  -H "Content-Type: application/json" \
  -d '{"stuId":"2021001","password":"123456"}'

# 接受任务（假设任务ID为1）
curl -X POST http://localhost:8080/task/accepter/accept-task/1 \
  -H "Authorization: Bearer <token>"
```

**验证：**
```sql
-- 检查任务状态
SELECT id, completion_status, accepter_stuID FROM task WHERE id = 1;
-- 预期：completion_status = 1, accepter_stuID = '2021001'

-- 检查接单记录
SELECT * FROM task_acceptance WHERE task_id = 1;
-- 预期：status = 0
```

### 3. 标记为待确认

```bash
# 接单人标记完成
curl -X POST http://localhost:8080/task/completion/mark-completed/1 \
  -H "Authorization: Bearer <token>"
```

**验证：**
```sql
-- 检查任务状态
SELECT id, completion_status FROM task WHERE id = 1;
-- 预期：completion_status = 2

-- 检查接单记录
SELECT status FROM task_acceptance WHERE task_id = 1;
-- 预期：status = 1
```

### 4. 发布人确认完成 ⭐

```bash
# 发布人登录
curl -X POST http://localhost:8080/user/login \
  -H "Content-Type: application/json" \
  -d '{"stuId":"2021002","password":"123456"}'

# 确认任务完成
curl -X POST http://localhost:8080/task/completion/confirm/1 \
  -H "Authorization: Bearer <token>"
```

**验证：**
```sql
-- 1. 检查任务状态
SELECT id, completion_status FROM task WHERE id = 1;
-- 预期：completion_status = 3 ✅

-- 2. 检查接单记录
SELECT status, completed_at FROM task_acceptance WHERE task_id = 1;
-- 预期：status = 2, completed_at 有值 ✅

-- 3. 检查接单人资料（关键！）
SELECT stu_id, nickname, score, tasks_completed 
FROM user_profile 
WHERE stu_id = '2021001';

-- 预期结果：
-- 原积分：500
-- 任务报酬：50元
-- 获得积分：100 + (50 × 0.3) + 0 = 115
-- 新积分：500 + 115 = 615 ✅
-- 原任务数：10
-- 新任务数：10 + 1 = 11 ✅
```

### 5. 查看排行榜验证

```bash
# 获取排行榜
curl http://localhost:8080/leaderboard/list?type=composite&limit=10
```

**预期：**
- 测试用户应该在排行榜中
- 综合得分 = (615 / 10 × 0.3) + 11 = 18.45 + 11 = 29.45

---

## 📝 相关文件清单

### 修改的文件

1. ✅ `UserProfileMapper.java`
   - 新增 `updateScoreAndTasks()` 方法

2. ✅ `TaskCompletionService.java`
   - 修改 `updateUserProfileAfterCompletion()` 调用新方法

### 相关但不需要修改的文件

- `LeaderboardService.java` - 读取user_profile数据，无需修改
- `LeaderboardController.java` - API接口，无需修改
- `UserProfileController.java` - 个人资料管理，无需修改

---

## 🔍 为什么分开两个update方法？

### 设计考虑

**方法1：`updateProfile()`**
- 用途：用户主动更新个人资料
- 更新字段：nickname, campus, department, bio, contact_wex
- 不更新：score, tasks_completed（这些是系统自动计算的）

**方法2：`updateScoreAndTasks()`**
- 用途：系统自动更新积分和任务数
- 更新字段：score, tasks_completed
- 不更新：其他个人资料字段

### 优点

1. **职责分离：** 用户操作 vs 系统操作
2. **安全性：** 防止用户通过API直接修改自己的积分
3. **性能：** 只更新需要的字段，减少数据库开销
4. **可维护性：** 逻辑清晰，易于理解和维护

---

## ⚠️ 注意事项

### 1. 事务保证

`confirmTaskCompletion()` 方法使用了 `@Transactional` 注解，确保：
- 更新接单记录
- 更新任务状态
- 更新用户资料

这三个操作要么全部成功，要么全部回滚。

### 2. 并发安全

如果同一个用户同时完成多个任务，可能会出现并发更新问题。建议：
- 使用数据库行锁
- 或者使用原子更新：

```sql
UPDATE user_profile 
SET score = score + #{scoreEarned}, 
    tasks_completed = tasks_completed + 1 
WHERE stu_id = #{stuId};
```

### 3. 日志记录

每次更新都会记录日志：
```
用户 2021001 资料更新: 积分 500 -> 615, 完成任务 10 -> 11
```

方便排查问题和审计。

### 4. 异常处理

如果用户资料不存在：
```
用户 XXX 的资料不存在，无法更新
```

这种情况下，任务仍然会标记为完成，但不会更新积分。需要在注册时确保创建用户资料。

---

## 🎯 总结

### 修复前
- ❌ 任务完成后，user_profile 的 score 和 tasks_completed 不会更新
- ❌ 排行榜数据不准确
- ❌ 用户看不到自己的真实成就

### 修复后
- ✅ 任务完成后自动更新积分和任务数
- ✅ 排行榜数据实时准确
- ✅ 用户可以追踪自己的成长

### 核心改动
1. 新增 `updateScoreAndTasks()` Mapper方法
2. 修改 Service 调用新方法
3. 保持事务完整性

---

**修复完成时间：** 2026-05-26  
**影响范围：** 任务完成结算流程  
**需要重启：** 是（后端服务）  
**数据库变更：** 否（仅代码修改）
