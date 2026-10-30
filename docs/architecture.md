# CampusHelper 架构说明

本文档说明 CampusHelper 的关键设计：任务状态机、并发接单控制、Redis 缓存、数据库索引、角色权限和异步事件。文中只描述当前代码的真实行为，不包含未经测量的性能结论。

## 1. 技术概览

| 层次 | 技术与版本 |
|------|-----------|
| 后端运行时 | Java 17、Spring Boot 4.0.6 |
| 持久层 | MyBatis 注解 Mapper、MySQL 8.4（Docker 镜像） |
| 数据库迁移 | Flyway（`backend/src/main/resources/db/migration`） |
| 缓存 | Redis 7、Spring Cache + `RedisCacheManager` |
| 鉴权 | JWT（jjwt）、BCrypt（`PasswordUtil`） |
| 前端 | React 19.2.5、Vite 8、React Router 6.22、Tailwind CSS 4.2.4、axios |
| 本地编排 | `docker-compose.yml`（MySQL + Redis） |

后端入口为 `backend/src/main/java/com/campushelper/CampusHelperApplication.java`，前端入口为 `frontend/src/main.jsx` 与 `frontend/src/App.jsx`。

## 2. 任务状态机

状态定义在 `backend/src/main/java/com/campushelper/domain/task/TaskState.java`，动作为 `TaskAction.java`，转移表为 `TaskStateMachine.java`，实际执行位于 `service/TaskLifecycleService.java`。

```
                    ACCEPT                 MARK_DELIVERED              CONFIRM
  PUBLISHED(0) ─────────────▶ ACCEPTED(1) ─────────────▶ PENDING_CONFIRM(2) ─────────▶ COMPLETED(3)
       │                          │                                                        │
       │ CANCEL                   │ WITHDRAW                                               │ RATE
       ▼                          ▼                                                        ▼
  CANCELLED(5)              PUBLISHED(0)                                               RATED(4)
```

| 当前状态 | 动作 | 目标状态 | 触发方法 |
|----------|------|----------|----------|
| `PUBLISHED(0)` 待接单 | `ACCEPT` | `ACCEPTED(1)` 已接单 | `TaskLifecycleService.accept` |
| `PUBLISHED(0)` 待接单 | `CANCEL` | `CANCELLED(5)` 已撤销 | `TaskLifecycleService.cancel` |
| `ACCEPTED(1)` 已接单 | `WITHDRAW` | `PUBLISHED(0)` 待接单 | `TaskLifecycleService.withdraw` |
| `ACCEPTED(1)` 已接单 | `MARK_DELIVERED` | `PENDING_CONFIRM(2)` 待确认 | `TaskLifecycleService.markDelivered` |
| `PENDING_CONFIRM(2)` 待确认 | `CONFIRM` | `COMPLETED(3)` 已完成 | `TaskLifecycleService.confirm` |
| `COMPLETED(3)` 已完成 | `RATE` | `RATED(4)` 已评价 | `TaskLifecycleService.rateAccepter` / `ratePublisher` |

补充规则：

- `RATED(4)` 与 `CANCELLED(5)` 是终态，转移表中没有离开它们的动作；非法转移抛出 `IllegalTaskTransitionException`。
- 每次动作都会校验操作者身份：只有发布人能撤销任务和确认完成，只有接单人能撤回和标记完成，评价方向也必须与角色匹配，否则抛出 `PermissionDeniedException`。
- 双方都完成评价后，`TaskAcceptanceMapper.markRated` 把 `completion_status` 推进到 4（已评价）；该更新带 `completion_status IN (3, 4)` 条件，重复执行不会报错。

## 3. 乐观锁与并发接单

接单写路径位于 `mapper/TaskAcceptanceMapper.java`，核心是单条带条件更新：

```sql
UPDATE task
SET accepter_stuID = #{accepterStuId}, completion_status = 1, version = version + 1
WHERE id = #{taskId} AND version = #{expectedVersion} AND completion_status = 0
```

`TaskLifecycleService.accept` 先在事务内读取任务当前 `version` 与 `completion_status`，再调用 `tryAccept`。两个并发请求即使读到相同的 `version`，也只有第一个能把 `completion_status` 从 0 改成 1；第二个更新影响行数为 0，服务层抛出 `TaskConflictException`，接口返回“这个任务刚被其他同学接走了，去任务大厅看看别的吧”。这样就避免了同一任务被重复接单（超卖）。

其他写路径沿用同一思路，都带 `version` 与期望状态条件：

- `transitionStatus`：`UPDATE task SET completion_status = #{nextStatus}, version = version + 1 WHERE id = #{taskId} AND version = #{expectedVersion} AND completion_status = #{expectedStatus}`，用于标记完成、确认完成、撤销。
- `withdrawToPublished`：`UPDATE task SET accepter_stuID = NULL, completion_status = 0, version = version + 1 WHERE id = #{taskId} AND version = #{expectedVersion} AND completion_status = 1`。

第二道防线在数据库层：`task_acceptance` 上有 `UNIQUE KEY uk_task_accepter (task_id, accepter_stu_id)`（`campus_helper.sql` 第 104 行）。写入接单记录使用 `INSERT ... ON DUPLICATE KEY UPDATE`（`upsertAcceptance`），同一任务同一接单人只保留一条记录。

## 4. Redis 缓存

缓存的统一配置在 `backend/src/main/java/com/campushelper/config/CacheConfig.java`，使用 `RedisCacheManager`，键为字符串、值为 JSON。默认 TTL 为 5 分钟，并对单个缓存覆盖：

| 缓存名 | TTL | 写入位置 |
|--------|-----|----------|
| `taskList` | 5 分钟 | `TaskQueryService.getAvailableTasks` |
| `taskCategory` | 5 分钟 | `TaskQueryService.getTasksByCategory` |
| `taskSearch` | 60 秒 | `TaskQueryService.searchTasks` |
| `taskDetail` | 5 分钟 | `TaskDetailReader.getPublicDetail` |
| `leaderboard` | 5 分钟 | `LeaderboardService.getLeaderboard` / `getTop3ForHome` |
| `profile` | 2 分钟 | 个人资料读取路径 |

设计要点：

- **不缓存空值**：配置了 `disableCachingNullValues()`；`TaskDetailReader.getPublicDetail` 另加 `unless = "#result == null"`。
- **详情缓存跨 Bean**：`TaskQueryService.getDetail` 调用独立的 `TaskDetailReader.getPublicDetail`，这样 Spring Cache 代理才会生效，缓存的是未脱敏的公开详情，读取后再按查看者关系复制并抹掉 `contactInfo`。
- **TTL 到期 + 提交后事件清理**：除了 TTL 自然过期，写操作提交后会主动清理缓存。`service/event/CacheEvictionListener.java` 对任务接单、撤回、标记完成、确认完成、评价、撤销事件使用 `@TransactionalEventListener(phase = AFTER_COMMIT)`，调用 `TaskQueryService.evictTaskCaches()`（`@CacheEvict(allEntries = true)`，覆盖 `taskList`、`taskCategory`、`taskSearch`、`taskDetail`）和 `LeaderboardService.evictLeaderboards()`。放在提交之后，避免事务回滚却清掉了缓存。
- **缓存预热**：`service/CacheWarmupRunner.java` 在应用启动后预取任务大厅第 1–3 页、每个分类第 1 页、综合排行榜前 50 名和首页 TOP3，完成后输出 `缓存预热完成`；预热失败只记录日志，不影响启动。
- **降级**：`CacheConfig` 注册的 `CacheErrorHandler` 在 Redis 读写或清理失败时只写警告日志，不把异常抛给业务，请求会回退到数据库。

## 5. 数据库索引

索引由 Flyway 迁移建立，定义如下（以迁移文件为准）：

| 索引 | 定义 | 迁移 | 服务的查询 |
|------|------|------|-----------|
| `idx_task_available` | `(completion_status, end_time, created_at)` | V7 | 任务大厅可用列表：`completion_status = 0 AND end_time > NOW()`，按 `created_at` 排序 |
| `idx_task_category` | `(category, completion_status, created_at)` | V7 | 分类列表：`category = ? AND completion_status = 0` |
| `idx_task_urgent` | `(is_urgent, completion_status, created_at)` | V7 | 加急列表：`is_urgent = 1 AND completion_status = 0` |
| `idx_task_accepter` | `(accepter_stuID, completion_status)` | V7 | 接单人待办与我接的任务 |
| `uk_task_accepter` | `(task_id, accepter_stu_id)` 唯一 | 建表 / V3 | 接单记录去重与 `INSERT ... ON DUPLICATE KEY UPDATE` |
| `idx_profile_composite` | `(composite_score DESC)` | V8 | 综合排行榜 |
| `idx_profile_score` | `(score DESC)` | V8 | 积分排行榜 |
| `idx_profile_tasks` | `(tasks_completed DESC)` | V8 | 接单数量排行榜 |
| `uk_points_ledger` | `(task_id, stu_id, reason)` 唯一 | V9 | 积分流水幂等 |
| `idx_points_stu` | `(stu_id, created_at)` | V9 | 按用户查询积分流水 |

`user_profile.composite_score` 是数据库生成列（V8）：

```sql
composite_score DECIMAL(10,2)
    GENERATED ALWAYS AS (score / 10.0 * 0.3 + tasks_completed) STORED
```

排行榜直接按该列排序，无需在应用层重复计算（`LeaderboardService` 仍会回填响应字段）。

## 6. 角色权限（RBAC）

链路为：登录签发 JWT → 拦截器解析 → `UserContext` → `@RequireRole` 校验。

1. `UserController.login` 用 `JwtUtil.createJWT` 签发令牌，claims 中写入 `stuID` 与 `role`（普通用户为 `user`，管理员为 `admin`，见 `UserRoleConstants`）。
2. `interceptor/JwtTokenAdminInterceptor.java` 读取 `Authorization: Bearer …`，解析后把学号和角色放入 `common/UserContext.java`，请求结束时在 `afterCompletion` 清理 ThreadLocal。
3. 拦截器通过 `handlerMethod.getMethodAnnotation(RequireRole.class)` 读取方法级注解；方法上没有时用 `AnnotationUtils.findAnnotation` 查找控制器类级注解。角色不在允许列表时返回 403。
4. `config/WebConfig.java` 把拦截器注册到 `/**`，只放行 `/user/login`、`/user/register`、`/media/**`。
5. 管理端接口集中在 `controller/AdminController.java`，类上标注 `@RequireRole(UserRoleConstants.ADMIN)`，提供统计、任务列表和强制下架。
6. 密码使用 BCrypt 存储与校验（`common/utils/PasswordUtil.java`）；登录响应不包含密码，文档和日志也不记录原始令牌。

## 7. 异步事件与积分幂等

写操作在事务内发布领域事件（`domain/task/event/*.java`），事务提交后由监听器异步处理。

- 线程池：`config/AsyncConfig.java` 定义 `campusAsyncExecutor`，核心线程 4、最大线程 8、队列 200、拒绝策略 `CallerRunsPolicy`、线程名前缀 `campus-async-`、优雅关闭等待 30 秒。
- 通知：`service/event/NotificationListener.java` 用 `@Async("campusAsyncExecutor")` + `@TransactionalEventListener(phase = AFTER_COMMIT)` 处理接单、撤回、标记完成、确认完成和评价事件。
- 积分：`service/event/PointsListener.java` 同样组合注解，调用 `PointsService.award`。积分规则见 `domain/task/ScorePolicy.java`：
  - 确认完成：接单人获得 `100 + floor(price * 3 / 10)`，加急再 +30。
  - 发布人评价接单人：`floor((price * 5 + 加急 ? 30 : 0) * (rating - 5) * 0.1)`，评分低于 5 时为负。
  - 接单人评价发布人：评分 ≥ 7 得 30 分，否则 0。
  - 非数字报酬（如“免费”）按 0 计算。
- 幂等：`PointsLedgerMapper.insert` 使用 `INSERT IGNORE INTO points_ledger (stu_id, task_id, reason, amount)`，由 `uk_points_ledger (task_id, stu_id, reason)` 保证重复事件不会重复加分；只有插入成功（影响行数为 1）才执行 `applyScore`。`applyScore` 用 `GREATEST(score + ?, 0)` 防止积分变成负数。

## 8. 如何衡量三项定量说法

仓库不提供基准测试脚本，也不声称任何具体数值。若要自行测量，可采用以下方法：

1. **重复读取的收益**：用 `wrk` 或 JMeter 对 `GET /task/accepter/list?pageNum=1&pageSize=10` 压测，分别在 Redis 冷启动（先 `FLUSHALL`）和预热后各跑一轮，对比吞吐量与延迟分布；用 `redis-cli --scan --pattern 'taskList*'` 确认缓存键存在。
2. **前端交互体验**：在 Chrome DevTools 的 Performance 与 Network 面板记录任务大厅的搜索、切换分类和翻页过程，观察请求次数与渲染耗时；搜索输入有 300 ms 防抖。
3. **索引效果**：在 MySQL 中对可用列表、分类列表、加急列表和排行榜查询执行 `EXPLAIN`（或 `EXPLAIN ANALYZE`），对比添加索引前后的访问类型与扫描行数。

这些方法只描述测量方式，不预设结论。

## 9. 图片资源

前端自托管的校园实景照片放在 `frontend/public/images/campus/`，包含 7 张校园照片以及作为首页横幅的 `nju-hero.jpg`。图片来自南京大学官网（`www.nju.edu.cn`），完整来源 URL 与本地文件名的对应关系记录在 `scripts/assets/fetch-campus-images.sh` 顶部注释中，如需重新下载可执行该脚本。任务图片默认存放在后端本地上传目录（`/media/**` 由 `WebConfig` 映射到磁盘），也支持在配置阿里云 OSS 后切换到 OSS（`config/StorageConfig.java`）。
