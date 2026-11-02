# CampusHelper 项目完成度提升 — 设计文档

- 日期：2026-10-30
- 状态：已确认，待实现
- 方案：B（以领域状态机为核心重构任务服务层）

## 1. 背景与目标

CampusHelper 目前是一个能跑通的校园互助 demo，但存在三类问题：

1. **UX 问题**：全站术语重度抽象（契约/凭证/节点/广播），错误态与空态混淆，原生 `alert/confirm` 与自定义弹窗并存，内页首屏被大幅横幅占满。
2. **数据真实感不足**：种子数据是「测试用户 1..8」「任务发布测试」「-33512 积分」，分类前后端不一致。
3. **简历能力未落地**：Redis 缓存、乐观锁、索引优化、ACID 状态机、RBAC、异步线程池均未实现或仅为名义存在。

目标：在不丢失现有业务能力的前提下，让项目在代码层面真实具备简历所述能力，并把界面升级为可信的校园产品。

## 2. 非目标

- 不做压测脚本与吞吐基准测试（用户选择：只实现 + 文档说明）。
- 不做支付、聊天、邮箱验证、移动端、国际化。
- 不引入微服务、消息队列中间件（异步使用 Spring 线程池 + 事务事件）。

## 3. 现状基线（已核实）

| 项 | 现状 |
|---|---|
| 后端 | Spring Boot 4.0.6，Java 17 target，MyBatis 注解 Mapper，Flyway 9.22.3 |
| 前端 | React 19.2.5，Vite 8，Tailwind 4，react-router 6，axios，lucide-react |
| 认证 | JWT（jjwt 0.9.1）+ BCrypt + 拦截器，仅认证无授权 |
| 状态 | `task.completion_status` 0–4；`task_acceptance.status` 注释与代码语义冲突（3 同时表示「已取消」与「已评价」） |
| 并发 | 接单为 check-then-act，无乐观锁，存在超卖/重复接单窗口 |
| 缓存 | 无 Redis，无任何缓存层 |
| 异步 | 通知与积分在请求线程内同步写入 |
| 存储 | OSS AccessKey 明文硬编码在 `application.yml` |
| 数据 | 测试账号、占位任务、负积分；分类与前端选项不匹配 |
| 图片 | Unsplash / picsum / DiceBear / OSS 外链，在受限网络下不可用 |

## 4. 领域模型与状态机

### 4.1 TaskState

| 值 | 枚举 | 含义 |
|---|---|---|
| 0 | `PUBLISHED` | 已发布，待接单 |
| 1 | `ACCEPTED` | 已被接单 |
| 2 | `PENDING_CONFIRM` | 接单人已标记交付，待发布人确认 |
| 3 | `COMPLETED` | 发布人已确认完成，进入评价期 |
| 4 | `RATED` | 双方评价完成，终态 |
| 5 | `CANCELLED` | 发布人撤销，软删除 |

合法迁移：

```
PUBLISHED --ACCEPT-->        ACCEPTED
PUBLISHED --CANCEL-->        CANCELLED
ACCEPTED  --WITHDRAW-->      PUBLISHED   (接单人取消接单)
ACCEPTED  --MARK_DELIVERED-> PENDING_CONFIRM
PENDING_CONFIRM --CONFIRM--> COMPLETED
COMPLETED --RATE-->          COMPLETED | RATED  (双方都评价后进入 RATED)
```

非法迁移抛出 `IllegalTaskTransitionException`，由 `GlobalExceptionHandler` 返回 HTTP 409 与中文提示。

### 4.2 AcceptanceState

| 值 | 枚举 |
|---|---|
| 0 | `ACCEPTED` |
| 1 | `PENDING_CONFIRM` |
| 2 | `COMPLETED` |
| 3 | `RATED` |
| 4 | `CANCELLED` |

### 4.3 组件

新增包 `com.campushelper.domain.task`：

- `TaskState` / `AcceptanceState` / `TaskAction`
- `TaskStateMachine`：纯函数迁移表，可单测
- `TaskLifecycleService`：替代 `TaskCompletionService` 与 `TaskRatingService` 中的流转逻辑
- 事件：`TaskAcceptedEvent`、`TaskWithdrawnEvent`、`TaskDeliveredEvent`、`TaskCompletedEvent`、`TaskRatedEvent`

控制器与现有 API 路径保持不变；`TaskCompletionService` 保留为门面，内部委托 `TaskLifecycleService`，避免前端返工。

## 5. 并发与数据完整性

### 5.1 乐观锁

`task` 新增 `version INT NOT NULL DEFAULT 0`。

接单核心 SQL：

```sql
UPDATE task
SET accepter_stuID = #{stuId},
    completion_status = 1,
    version = version + 1
WHERE id = #{taskId}
  AND version = #{version}
  AND completion_status = 0
```

影响行数为 0 → 冲突（409，"这个任务刚被其他同学接走了，去任务大厅看看别的"）。

从业务上覆盖：

- **不超卖**：同一任务只有一个接单人（状态条件 + version）。
- **一人一单**：`uk_task_accepter(task_id, accepter_stu_id)` 唯一键兜底，捕获 `DuplicateKeyException` 映射为冲突。
- **重复提交**：version 条件保证第二次提交不会覆盖。

### 5.2 撤销与重接

- 发布人撤销仅允许 `PUBLISHED`，改为软取消（`completion_status = 5`），任务从大厅隐藏但保留审计记录。
- 接单人在 `ACCEPTED` 状态可取消接单（`WITHDRAW`），任务回到 `PUBLISHED`，acceptance 置 `CANCELLED`。
- 同一用户重新接同一任务时，复用已存在的 acceptance 行（status 4 → 0），不新增记录。

### 5.3 积分一致性

新增 `points_ledger`，异步入账但可重放：

```sql
CREATE TABLE points_ledger (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  stu_id VARCHAR(32) NOT NULL,
  task_id BIGINT NOT NULL,
  reason VARCHAR(32) NOT NULL, -- TASK_COMPLETED / RATING_ACCEPTED / RATING_PUBLISHER
  amount INT NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uk_points_ledger (task_id, stu_id, reason),
  KEY idx_points_stu (stu_id, created_at)
);
```

任务状态变更在主事务内提交；积分与通知在 `AFTER_COMMIT` 的异步监听器中处理。唯一键保证重试不重复计分。

## 6. 缓存与基础设施

### 6.1 依赖

- `spring-boot-starter-data-redis`
- `spring-boot-starter-cache`
- Lettuce 连接池
- `docker-compose.yml`：MySQL 8.4 + Redis 7（含健康检查与种子初始化）

### 6.2 缓存策略

| 缓存名 | Key | TTL | 失效时机 |
|---|---|---|---|
| `taskList` | `page:{p}:{s}` | 5 分钟 | 任何任务写操作 |
| `taskCategory` | `{cat}:{p}:{s}` | 5 分钟 | 任何任务写操作 |
| `taskSearch` | `{kw}:{p}:{s}` | 60 秒 | 任何任务写操作 |
| `taskDetail` | `{id}` | 5 分钟 | 该任务写操作 |
| `leaderboard` | `{type}:{limit}` / `top3` | 5 分钟 | 完成、评价、积分变化 |

- `@EnableCaching`，`RedisCacheManager` + `GenericJackson2JsonRedisSerializer`，注册 `JavaTimeModule`。
- 写操作统一 `@CacheEvict(allEntries = true)`。
- `CacheWarmupRunner`：启动预热任务列表前 3 页、各分类第 1 页、三张榜单、TOP3。
- 自定义 `CacheErrorHandler`：Redis 不可用时降级读 DB，记录告警，不影响请求。

### 6.3 索引

```sql
CREATE INDEX idx_task_available ON task (completion_status, end_time, created_at);
CREATE INDEX idx_task_category  ON task (category, completion_status, created_at);
CREATE INDEX idx_task_urgent    ON task (is_urgent, completion_status, created_at);
CREATE INDEX idx_task_accepter  ON task (accepter_stuID, completion_status);

ALTER TABLE user_profile
  ADD COLUMN composite_score DECIMAL(10,2)
    GENERATED ALWAYS AS (score / 10.0 * 0.3 + tasks_completed) STORED,
  ADD INDEX idx_profile_composite (composite_score DESC),
  ADD INDEX idx_profile_score (score DESC),
  ADD INDEX idx_profile_tasks (tasks_completed DESC);
```

排行榜 Mapper 改为按 `composite_score` 列排序，去掉运行时表达式排序。

## 7. 认证、RBAC 与异步

### 7.1 JWT 携带角色

登录时 claims 增加 `role`；`JwtTokenAdminInterceptor` 解析后写入 `UserContext`（`stuId` + `role`）。

### 7.2 注解式 RBAC

- 新增 `@RequireRole({Role.ADMIN})`，可标注在类或方法上。
- 拦截器在 JWT 校验通过后读取注解并比对角色，不匹配返回 403。
- 新增最小管理端 API（全部受 RBAC 保护）：
  - `GET /admin/stats` — 平台统计（任务总数、完成数、活跃用户、平均评分）
  - `GET /admin/tasks?status=&pageNum=&pageSize=` — 全量任务视图
  - `POST /admin/tasks/{id}/offline` — 强制下架
- 种子数据加入一个 `admin` 角色账号。

### 7.3 异步线程池

```java
@EnableAsync
ThreadPoolTaskExecutor:
  corePoolSize = 4
  maxPoolSize = 8
  queueCapacity = 200
  threadNamePrefix = "campus-async-"
  rejectedExecutionHandler = CallerRunsPolicy
```

- `@TransactionalEventListener(phase = AFTER_COMMIT)` + `@Async`
- `NotificationListener`：接单、取消、交付、完成、评价五类通知落库。
- `PointsListener`：写 `points_ledger` 并原子更新 `user_profile.score` / `tasks_completed`。
- 监听器异常只记录日志，不影响已提交的业务事务。

## 8. 安全

- 删除 `application.yml` 中的 OSS 明文密钥，改读环境变量（`ALIYUN_OSS_ACCESS_KEY_ID` / `SECRET` / `ENDPOINT` / `BUCKET`）。
- 新增 `FileStorageService` 接口：
  - `OssFileStorage`：配置齐全时使用；
  - `LocalFileStorage`：未配置时写入 `./uploads`，由 `GET /media/**` 提供访问。
- JWT 密钥去掉默认值，缺失时启动失败并提示。
- 任务详情接口按调用者身份过滤 `contactInfo`：仅发布人、接单人可读。
- 登录失败统一为「学号或密码错误」，避免账号枚举。
- 注册校验：学号格式、密码强度（≥8 位且含字母与数字）、邮箱域名提示。

## 9. 数据模型变更（Flyway）

考虑到仓库中已有 V6 与一个完整 dump，采用：

1. `campus_helper.sql` 保持「V6 之后、V7 之前」的结构，重写为真实种子数据。
2. `flyway.baseline-version: 6`，`baseline-on-migrate: true`。
3. 新增迁移：
   - `V7__task_version_and_indexes.sql`：version 列、任务索引
   - `V8__user_profile_composite.sql`：生成列与排行榜索引
   - `V9__points_ledger.sql`：积分流水表
   - `V10__category_normalization.sql`：旧分类值映射到统一分类
   - `V11__seed_admin.sql`：管理员账号（幂等）

实施前先读取目标库的 `flyway_schema_history`，若版本号不连续则调整迁移编号。

## 10. 统一分类

前后端与种子数据统一为：

`代取快递`、`代买代办`、`打印复印`、`学习互助`、`技术求助`、`寻找队友`、`其他事务`

前端 `TaskList` / `TaskPublisher` / `category` 常量与后端校验使用同一份列表（前端常量文件，后端枚举 `TaskCategory`）。

## 11. API 契约变化

| 方法 | 路径 | 变化 |
|---|---|---|
| POST | `/task/accepter/accept-task/{id}` | 冲突返回 409 + 新文案 |
| POST | `/task/accepter/withdraw/{id}` | 新增：接单人取消接单 |
| DELETE | `/task/publisher/delete/{id}` | 语义改为软撤销，仅 PUBLISHED 可用 |
| GET | `/task/accepter/{id}` | `contactInfo` 按身份过滤；新增 `viewerRelation`（`publisher` / `accepter` / `stranger`）供前端切换操作区 |
| POST | `/task/completion/confirm/{id}` | 状态机校验 |
| POST | `/task/rating/...` | 双方都评后任务转 RATED |
| GET | `/notification/list` | 增加接单/交付/完成类通知 |
| GET | `/admin/stats` | 新增 |
| GET | `/admin/tasks` | 新增 |
| POST | `/admin/tasks/{id}/offline` | 新增 |
| GET | `/stats/summary` | 新增：首页真实统计（替换写死的 12,480+ / 99.2%） |

错误码约定：400 参数错误，401 未认证，403 无权限，404 资源不存在，409 状态冲突，500 系统错误。

## 12. 前端设计

### 12.1 设计令牌

- 主色统一为 `#5A2A83`（CSS 变量 `--brand`），派生 `--brand-hover`、`--brand-soft`。
- 圆角：0（沿用直角风格）。
- 间距梯度：4 / 8 / 12 / 16 / 24 / 32 / 48。
- 字体：系统字体栈 + `font-mono` 用于学号、金额、编号。

### 12.2 共享组件

`AppHeader`、`Dialog`（confirm/success/error）、`Toast`、`EmptyState`、`ErrorState`、`StatusPill`、`Avatar`（本地首字母头像）、`Pagination`、`CategoryTabs`、`RatingScale`。

所有 `alert()` / `window.confirm()` / `window.prompt()` 下线。

### 12.3 页面级改动

- **UserAuth**：文案改中文；删除两条相同标签的假数据；错误内联展示；按钮加载态。
- **Dashboard**：HERO 保留；仅一个主 CTA「发布任务」；统计改为 `/stats/summary`；「平台动态」改为真实公告；宣传卡片换真实校园图；TOP3 数字加标签。
- **TaskList**：横幅压到 160px；搜索 300ms 防抖；分类与搜索改为「分类优先」；新增排序（最新/报酬/截止）；显示「我发布的 / 我接的」标记；loading/empty/error 三态 + 重试。
- **TaskDetail**：横幅 160px；术语改「任务」；状态条；联系方式按身份显示；接单人可「取消接单」；发布人视图显示进度而非接单按钮；错误态区分「不存在」与「加载失败」。
- **TaskPublisher**：保留表单；校验截止时间晚于开始时间；价格支持 0（免费）；未保存离开提示；上传失败可重试。
- **Profile**：编辑态支持取消；截止时间显示完整日期；移除无处理函数的「修改密码」按钮；删除按钮仅在 PUBLISHED 时出现，文案改「撤销任务」；错误提示可见。
- **MonthlyRank**：术语改「积分 / 完成单数 / 综合得分」；公式说明重写；空态与错误态。
- **Admin**（新增 `/admin`）：统计卡片、任务表、下架操作；非 admin 角色访问返回 403 页面。
- **TodoList**：通知按类型渲染；通用通知详情；角标数量口径统一。

### 12.4 图片与头像

- 从 `www.nju.edu.cn` 下载 8–12 张真实校园图到 `frontend/public/images/campus/`，命名 `nju-library.jpg`、`nju-north-building.jpg`、`nju-xianlin.jpg`、`nju-jingwen.jpg` 等，并记录来源与用途。
- 任务图片种子使用本地图片。
- 头像使用 `Avatar` 组件生成首字母色块；不再依赖 DiceBear。
- 移除代码中所有 Unsplash / picsum / DiceBear / OSS 默认外链。

### 12.5 Mock 数据

- 24 名学生 + 1 名管理员：真实感昵称、`24xxxxxxx` 学号、`@smail.nju.edu.cn` 邮箱、院系、校区、简介。
- 50+ 条任务，覆盖 7 个分类，状态 0–4 分布合理，时间围绕最近 14 天，含 8 条加急。
- 与之匹配的 acceptance、双向评价、通知、积分流水（与 profile 分数自洽）。
- 统一演示密码 `nju123456`。

## 13. 验证与验收标准

### 13.1 构建

- `mvn -DskipTests package` 通过。
- `npm run build` 通过。

### 13.2 功能冒烟（Docker MySQL + Redis）

1. 登录演示账号，返回 token。
2. 任务列表返回真实数据；Redis 中存在 `taskList::*` key；第二次请求命中缓存。
3. 两个不同用户并发接同一任务，只有一个成功，另一个收到 409。
4. 接单人取消接单后任务回到 PUBLISHED。
5. 接单 → 标记交付 → 发布人确认 → 双向评价 → 任务变 RATED。
6. `points_ledger` 中每个 `(task_id, stu_id, reason)` 唯一，积分与 profile 一致。
7. 通知中心出现接单/完成/评价三类通知。
8. 非发布人/非接单人请求详情时 `contactInfo` 为 null。
9. admin 账号可访问 `/admin/*`，普通账号返回 403。
10. 无 Redis 启动时应用仍可用（降级读库）。

### 13.3 静态检查

- `grep -r "alert(" frontend/src` 无结果。
- `grep -r "window.confirm" frontend/src` 无结果。
- `grep -rE "unsplash|picsum|dicebear|oss-cn-shanghai" frontend/src` 仅剩环境变量/文档引用，无硬编码。
- 后端源码无明文 AccessKey。

## 14. 分期

1. **Phase 1 后端**：领域层、状态机、乐观锁、迁移、缓存、RBAC、异步、存储、安全。
2. **Phase 2 前端**：设计令牌、共享组件、页面修复、图片与数据、管理端。
3. **Phase 3 文档**：README、`docs/architecture.md`、简历措辞、验证记录。

## 15. 风险与应对

| 风险 | 应对 |
|---|---|
| 本地库已有 Flyway 历史，版本不连续 | 实施前读取 `flyway_schema_history`，按实际版本调整 V7+ 编号 |
| 重写种子数据覆盖本地数据 | 只改仓库 SQL；导入前提示备份，不自动执行 |
| Redis 不可用 | `CacheErrorHandler` 降级 + 启动预热跳过 |
| OSS 未配置 | `LocalFileStorage` 回退，demo 可直接运行 |
| 状态语义变更影响旧数据 | `completion_status = 4` 统一视为 `RATED`；V10 迁移处理分类 |
| 管理端扩大范围 | 只做统计、列表、下架三个只读+单写能力 |

## 16. 明确不做

- 压测脚本、k6/JMeter、吞吐量报告。
- 支付、钱包提现、聊天、推送、邮件验证。
- 移动端适配之外的独立 App。
- 多语言。
