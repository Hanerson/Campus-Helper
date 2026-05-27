# 🏆 排行榜功能实现文档

## 📋 功能概述

实现了完整的校园互助平台排行榜系统，支持三种排名方式：
1. **积分排行** - 按用户累计积分排序
2. **接单排行** - 按用户完成任务数量排序
3. **综合排行** - 按综合得分排序（默认）

### 综合得分计算公式

```
综合得分 = (积分 / 10 × 0.3) + 完成任务数
```

这个公式平衡了积分和任务完成数量的权重，更能体现用户的整体贡献。

---

## 🔧 技术实现

### 后端实现

#### 1. 数据层 - UserProfileMapper

**文件：** `backend/src/main/java/com/campushelper/mapper/UserProfileMapper.java`

新增三个查询方法：

```java
// 按积分排名
@Select("SELECT * FROM user_profile ORDER BY score DESC LIMIT #{limit}")
List<UserProfile> getTopByScore(@Param("limit") int limit);

// 按完成任务数排名
@Select("SELECT * FROM user_profile ORDER BY tasks_completed DESC LIMIT #{limit}")
List<UserProfile> getTopByTasksCompleted(@Param("limit") int limit);

// 按综合得分排名
@Select("SELECT *, ((score / 10.0 * 0.3) + tasks_completed) as composite_score " +
        "FROM user_profile ORDER BY composite_score DESC LIMIT #{limit}")
List<UserProfile> getTopByCompositeScore(@Param("limit") int limit);
```

**特点：**
- 直接在SQL中计算综合得分
- 使用 `LIMIT` 限制返回数量，提高性能
- 支持动态设置返回条数

#### 2. 业务层 - LeaderboardService

**文件：** `backend/src/main/java/com/campushelper/service/LeaderboardService.java`

核心方法：

```java
// 获取排行榜数据
public Map<String, Object> getLeaderboard(String type, int limit)

// 获取首页TOP3
public List<Map<String, Object>> getTop3ForHome()
```

**功能：**
- 根据类型返回不同的排行榜
- 为每个用户计算并添加综合得分
- 添加排名信息（从1开始）
- 返回结构化的数据

**返回数据结构：**
```json
{
  "type": "composite",
  "typeName": "综合排行",
  "users": [
    {
      "rank": 1,
      "stuId": "2021001",
      "nickname": "张三",
      "avatarUrl": "https://...",
      "score": 1500,
      "tasksCompleted": 45,
      "compositeScore": 90.0
    }
  ],
  "total": 50
}
```

#### 3. 控制层 - LeaderboardController

**文件：** `backend/src/main/java/com/campushelper/controller/LeaderboardController.java`

提供两个API接口：

##### GET `/leaderboard/list`
获取排行榜列表

**请求参数：**
- `type` (可选): 排行榜类型
  - `composite` - 综合排行（默认）
  - `score` - 积分排行
  - `tasks` - 接单排行
- `limit` (可选): 返回数量，默认50，最大100

**示例：**
```bash
GET /leaderboard/list?type=composite&limit=10
```

##### GET `/leaderboard/top3`
获取首页展示的TOP3（综合排名）

**示例：**
```bash
GET /leaderboard/top3
```

---

### 前端实现

#### 1. API服务层

**文件：** `frontend/src/services/api.js`

更新 `leaderboardAPI`：

```javascript
export const leaderboardAPI = {
    // 获取排行榜数据
    getLeaderboard: (type = 'composite', limit = 50) => {
        return request.get('/leaderboard/list', { params: { type, limit } });
    },
    
    // 获取首页TOP3
    getTop3: () => {
        return request.get('/leaderboard/top3');
    }
};
```

#### 2. 排行榜页面

**文件：** `frontend/src/pages/MonthlyRank.jsx`

**功能特性：**
- ✅ Tab切换三种排行榜
- ✅ 显示排名图标（金银铜牌）
- ✅ 前三名特殊背景色
- ✅ 用户头像展示
- ✅ 实时加载状态
- ✅ 空数据提示
- ✅ 排名规则说明

**UI设计：**
- 第1名：金色主题 🥇
- 第2名：银色主题 🥈
- 第3名：铜色主题 🥉
- 其他名次：普通白色背景

**数据展示：**
- 综合排行：显示积分、完成数、综合得分
- 积分排行：只显示积分
- 接单排行：只显示完成次数

#### 3. Dashboard集成

**文件：** `frontend/src/pages/Dashboard.jsx`

**修改内容：**

1. **导入API：**
```javascript
import { leaderboardAPI } from "../services/api";
```

2. **添加状态：**
```javascript
const [top3Users, setTop3Users] = useState([]);
```

3. **获取数据：**
```javascript
useEffect(() => {
    const fetchTop3 = async () => {
        try {
            const result = await leaderboardAPI.getTop3();
            if (result.code === 200 && result.data) {
                setTop3Users(result.data);
            }
        } catch (err) {
            console.error('获取排行榜失败', err);
        }
    };
    
    fetchTop3();
}, []);
```

4. **渲染排行榜：**
- 删除了硬编码的 `leaderboard` 数组
- 使用真实的 `top3Users` 数据
- 添加用户头像显示
- 显示综合得分
- 前三名使用不同颜色

#### 4. 路由配置

**文件：** `frontend/src/App.jsx`

添加排行榜路由：

```javascript
<Route
    path="/MonthlyRank"
    element={
        <ProtectedRoute>
            <MonthlyRank />
        </ProtectedRoute>
    }
/>
```

---

## 🎯 使用指南

### 访问排行榜

1. **从Dashboard进入：**
   - 点击首页的"月度排行"卡片
   - 或直接访问：http://localhost:5173/MonthlyRank

2. **查看不同排行：**
   - 点击Tab切换：综合排行 / 积分排行 / 接单排行

### 数据说明

**综合得分示例：**
```
用户A: 积分1500, 完成45次任务
综合得分 = (1500 / 10 × 0.3) + 45 = 45 + 45 = 90.0

用户B: 积分800, 完成60次任务
综合得分 = (800 / 10 × 0.3) + 60 = 24 + 60 = 84.0
```

虽然用户B完成的任务更多，但用户A的积分更高，综合得分也更高。

---

## 📊 数据库依赖

### user_profile 表结构

确保以下字段存在：

```sql
CREATE TABLE user_profile (
    stu_id VARCHAR(32) PRIMARY KEY,
    nickname VARCHAR(50),
    avatar_url VARCHAR(255),
    campus VARCHAR(50),
    department VARCHAR(50),
    bio TEXT,
    contact_wex VARCHAR(50),
    score INT DEFAULT 0,              -- 积分
    tasks_completed INT DEFAULT 0     -- 完成任务数
);
```

### 索引优化建议

为提高查询性能，建议添加索引：

```sql
-- 积分索引
CREATE INDEX idx_score ON user_profile(score DESC);

-- 完成任务数索引
CREATE INDEX idx_tasks_completed ON user_profile(tasks_completed DESC);
```

---

## 🚀 测试步骤

### 1. 启动后端服务

```bash
cd backend
mvn spring-boot:run
```

### 2. 启动前端服务

```bash
cd frontend
npm run dev
```

### 3. 准备测试数据

在数据库中插入一些测试用户：

```sql
INSERT INTO user_profile (stu_id, nickname, score, tasks_completed) VALUES
('2021001', '张三', 1500, 45),
('2021002', '李四', 1200, 38),
('2021003', '王五', 800, 60),
('2021004', '赵六', 2000, 30),
('2021005', '孙七', 950, 50);
```

### 4. 验证功能

1. **访问首页：** http://localhost:5173/dashboard
   - 检查右侧"月度排行"是否显示TOP3
   - 验证数据是否正确

2. **访问排行榜页面：** http://localhost:5173/MonthlyRank
   - 切换不同Tab
   - 检查排名顺序是否正确
   - 验证综合得分计算

3. **API测试：**
```bash
# 获取综合排行TOP10
curl "http://localhost:8080/leaderboard/list?type=composite&limit=10"

# 获取积分排行
curl "http://localhost:8080/leaderboard/list?type=score&limit=10"

# 获取接单排行
curl "http://localhost:8080/leaderboard/list?type=tasks&limit=10"

# 获取首页TOP3
curl "http://localhost:8080/leaderboard/top3"
```

---

## 🎨 UI截图说明

### Dashboard排行榜区域

- 显示前3名用户
- 包含：排名、头像、昵称、完成次数、积分、综合得分
- 前三名使用金/银/铜色区分

### MonthlyRank页面

- Tab切换栏：综合排行 / 积分排行 / 接单排行
- 列表展示：排名图标、头像、用户信息、相关数据
- 底部说明：排名规则解释

---

## 🔒 安全考虑

### 当前实现
- ✅ 需要登录才能访问（ProtectedRoute）
- ✅ 只读取公开的用户资料信息
- ✅ 不暴露敏感信息（如联系方式）

### 未来改进
- 可以考虑允许未登录用户查看排行榜
- 添加缓存机制减少数据库查询
- 限制API调用频率防止滥用

---

## 📈 性能优化

### 已实现的优化
1. **SQL层面：**
   - 使用 `LIMIT` 限制返回数量
   - 在数据库层面排序，避免内存排序

2. **前端层面：**
   - 只在组件挂载时获取一次数据
   - 使用React状态管理避免重复请求

### 建议的优化
1. **后端缓存：**
```java
@Cacheable(value = "leaderboard", key = "#type + '_' + #limit")
public Map<String, Object> getLeaderboard(String type, int limit)
```

2. **定时刷新：**
   - 每小时重新计算排行榜
   - 缓存结果供快速读取

3. **分页加载：**
   - 对于大量数据，实现滚动加载
   - 避免一次性加载所有数据

---

## 🐛 常见问题

### Q1: 排行榜显示为空？
**A:** 检查：
1. 数据库中是否有用户数据
2. `score` 和 `tasks_completed` 字段是否有值
3. 后端日志是否有错误

### Q2: 综合得分计算不正确？
**A:** 确认：
1. SQL中的计算公式：`(score / 10.0 * 0.3) + tasks_completed`
2. 注意使用 `10.0` 而非 `10`，确保浮点数除法
3. Service层保留两位小数

### Q3: 排名顺序不对？
**A:** 检查：
1. SQL中的 `ORDER BY` 是否为 `DESC`（降序）
2. 数据类型是否正确（应该是数值类型）
3. 是否有NULL值影响排序

### Q4: 头像不显示？
**A:** 确认：
1. `avatar_url` 字段是否有值
2. 如果没有头像，会使用DiceBear API生成默认头像
3. 检查图片URL是否可访问

---

## 📝 相关文件清单

### 后端文件
- ✅ `UserProfileMapper.java` - 数据访问层
- ✅ `LeaderboardService.java` - 业务逻辑层
- ✅ `LeaderboardController.java` - 控制器层

### 前端文件
- ✅ `api.js` - API服务层
- ✅ `MonthlyRank.jsx` - 排行榜页面
- ✅ `Dashboard.jsx` - 首页集成
- ✅ `App.jsx` - 路由配置

---

## ✨ 功能亮点

1. **多维度排名：** 支持三种不同的排名方式
2. **综合算法：** 科学计算综合得分，平衡各项指标
3. **视觉设计：** 金银铜牌区分，美观大方
4. **响应式布局：** 适配各种屏幕尺寸
5. **实时数据：** 直接从数据库读取最新数据
6. **用户体验：** 加载状态、空数据提示完善

---

## 🔮 未来扩展

### 可能的增强功能

1. **时间维度：**
   - 周排行榜
   - 月排行榜
   - 总排行榜

2. **分类排行：**
   - 按任务类型排行
   - 按校区排行
   - 按学院排行

3. **成就系统：**
   - 连续上榜奖励
   - 首次登顶徽章
   - 里程碑成就

4. **社交功能：**
   - 关注排行榜用户
   - 分享排行榜
   - 点赞评论

5. **数据可视化：**
   - 趋势图表
   - 个人成长曲线
   - 对比分析

---

**实现完成时间：** 2026-05-26  
**版本：** v1.0  
**作者：** CampusHelper Team
