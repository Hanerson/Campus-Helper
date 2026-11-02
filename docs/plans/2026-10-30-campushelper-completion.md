# CampusHelper Completion Implementation Plan

> Implementation record for the completion phase: the task steps and acceptance checks reflect the plan at the time, not the current contract. Checkboxes mark progress during implementation and are intentionally left as they were.

**Goal:** Turn the CampusHelper demo into a coherent campus product whose code genuinely implements a task state machine, optimistic locking, Redis caching, RBAC, async notification/points processing, and a realistic seeded dataset.

**Architecture:** Refactor the task lifecycle into a domain state machine (`domain/task`) behind `TaskLifecycleService`, keeping the existing controller/API contract via facade services. Add conditional `UPDATE ... WHERE version = ?` for concurrency, Spring Cache over a new `TaskQueryService`, JWT-role + `@RequireRole` authorization, and `@Async @TransactionalEventListener` handlers for notifications and points. On the frontend, introduce design tokens and shared components (Dialog/Toast/EmptyState/ErrorState/Avatar/StatusPill/AppHeader), then rewrite each page against them with self-hosted campus images and realistic content.

**Tech Stack:** Spring Boot 4.0.6 (Java 17), MyBatis 4.0.1, MySQL 8.4, Redis 7, Flyway 9.22.3, React 19.2.5, Vite 8, Tailwind 4, react-router 6, axios, lucide-react.

## Global Constraints

- Branch: `feat/project-completion`. Never commit implementation work to `main`.
- Backend target: Spring Boot 4.0.6, `java.version` 17. Do not downgrade.
- Frontend: React 19.2.5, Vite 8, Tailwind 4. Do not downgrade.
- Brand color is exactly `#5A2A83`; hover `#431D63`; soft `#F3EDF8`. Corners stay square (`rounded-none`); do not introduce `rounded-lg` on page chrome.
- Canonical categories (identical in DB, backend enum, frontend constant): `代取快递`、`代买代办`、`打印复印`、`学习互助`、`技术求助`、`寻找队友`、`其他事务`.
- All user-facing copy is Simplified Chinese and plain language. Banned words in UI: `契约`, `凭证`, `节点`, `广播`, `挂载`, `算力`, `数据实体`, `调度`.
- `alert()`, `window.confirm()`, and `window.prompt()` are forbidden in `frontend/src`. Use `Toast` / `Dialog`.
- Task status codes: 0 PUBLISHED, 1 ACCEPTED, 2 PENDING_CONFIRM, 3 COMPLETED, 4 RATED, 5 CANCELLED. Acceptance status codes: 0 ACCEPTED, 1 PENDING_CONFIRM, 2 COMPLETED, 3 RATED, 4 CANCELLED.
- Error codes: 400 validation, 401 unauthenticated, 403 forbidden, 404 not found, 409 state conflict, 500 server error.
- Demo password for every seeded account: `nju123456`.
- No benchmark/load-test scripts.
- No secret has a default value in the repo: `JWT_SECRET_KEY`, `ALIYUN_OSS_ACCESS_KEY_ID`, and `ALIYUN_OSS_ACCESS_KEY_SECRET` are environment variables. Local runs export them (see README).
- Every task ends with a commit.

---

## File Structure

**Backend — create**

```
backend/src/main/java/com/campushelper/
  domain/task/TaskState.java
  domain/task/AcceptanceState.java
  domain/task/TaskAction.java
  domain/task/TaskStateMachine.java
  domain/task/ScorePolicy.java
  domain/task/exception/IllegalTaskTransitionException.java
  domain/task/exception/TaskConflictException.java
  domain/task/exception/TaskNotFoundException.java
  domain/task/exception/PermissionDeniedException.java
  domain/task/event/TaskAcceptedEvent.java
  domain/task/event/TaskWithdrawnEvent.java
  domain/task/event/TaskDeliveredEvent.java
  domain/task/event/TaskCompletedEvent.java
  domain/task/event/TaskRatedEvent.java
  domain/task/event/TaskCancelledEvent.java
  annotation/RequireRole.java
  config/AsyncConfig.java
  config/CacheConfig.java
  config/StorageConfig.java
  service/TaskLifecycleService.java
  service/TaskQueryService.java
  service/TaskDetailReader.java
  service/StatsService.java
  service/PointsService.java
  service/CacheWarmupRunner.java
  service/event/CacheEvictionListener.java
  service/event/NotificationListener.java
  service/event/PointsListener.java
  storage/FileStorageService.java
  storage/LocalFileStorage.java
  storage/OssFileStorage.java
  controller/AdminController.java
  controller/StatsController.java
  mapper/PointsLedgerMapper.java
  mapper/StatsMapper.java
  entity/PointsLedger.java
  entity/TaskCategory.java
backend/src/main/resources/db/migration/
  V7__task_version_and_indexes.sql
  V8__user_profile_composite.sql
  V9__points_ledger.sql
  V10__category_normalization.sql
  V11__seed_admin.sql
backend/src/test/java/com/campushelper/domain/task/TaskStateMachineTest.java
backend/src/test/java/com/campushelper/service/TaskLifecycleServiceTest.java
docker-compose.yml
```

**Backend — modify**

```
pom.xml
src/main/resources/application.yml
common/UserContext.java
common/constants/UserRoleConstants.java
interceptor/JwtTokenAdminInterceptor.java
controller/UserController.java
controller/TaskAccepterController.java
controller/TaskPublisherController.java
controller/TaskCompletionController.java
controller/TaskRatingController.java
controller/UserProfileController.java
config/WebConfig.java
config/GlobalExceptionHandler.java
service/TaskCompletionService.java
service/TaskRatingService.java
service/TaskAccepterService.java
service/UserService.java
mapper/TaskAcceptanceMapper.java
mapper/TaskAccepterMapper.java
mapper/TaskPublisherMapper.java
mapper/TaskRatingMapper.java
mapper/UserProfileMapper.java
mapper/UserMapper.java
entity/Task.java
entity/UserProfile.java
```

**Frontend — create**

```
frontend/src/components/ui/Dialog.jsx
frontend/src/components/ui/Toast.jsx
frontend/src/components/ui/EmptyState.jsx
frontend/src/components/ui/ErrorState.jsx
frontend/src/components/ui/StatusPill.jsx
frontend/src/components/ui/Avatar.jsx
frontend/src/components/ui/Pagination.jsx
frontend/src/components/ui/RatingScale.jsx
frontend/src/components/AppHeader.jsx
frontend/src/components/AdminRoute.jsx
frontend/src/hooks/useApi.js
frontend/src/hooks/useDebouncedValue.js
frontend/src/constants/categories.js
frontend/src/pages/Admin.jsx
frontend/src/utils/format.js
frontend/public/images/campus/*
scripts/assets/fetch-campus-images.sh
scripts/seed/generate-seed.mjs
scripts/seed/data.mjs
```

**Frontend — modify**

```
frontend/src/index.css
frontend/src/App.jsx
frontend/src/services/api.js
frontend/src/utils/request.js
frontend/src/constants/campus_news.js  (replace content)
frontend/src/components/PageHeader.jsx (delete after migration)
frontend/src/components/TodoList.jsx
frontend/src/components/RatingModal.jsx
frontend/src/components/RatingDetailModal.jsx
frontend/src/pages/UserAuth.jsx
frontend/src/pages/Dashboard.jsx
frontend/src/pages/TaskList.jsx
frontend/src/pages/TaskDetail.jsx
frontend/src/pages/TaskPublisher.jsx
frontend/src/pages/Profile.jsx
frontend/src/pages/MonthlyRank.jsx
```

**Docs**

```
README.md
docs/architecture.md
docs/resume-bullets.md
campus_helper.sql
```

---

# Phase 1 — Backend

## Task 1: Backend infrastructure (deps, compose, config)

**Files:**
- Modify: `backend/pom.xml`
- Create: `docker-compose.yml`
- Modify: `backend/src/main/resources/application.yml`

**Interfaces:**
- Produces: running MySQL on `localhost:3306` (`campus_helper`, root/123456) and Redis on `localhost:6379`; Spring context with Redis/cache/async enabled.

- [ ] **Step 1: Add dependencies to `backend/pom.xml`**

Insert inside `<dependencies>`:

```xml
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-data-redis</artifactId>
</dependency>
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-cache</artifactId>
</dependency>
<dependency>
    <groupId>org.mockito</groupId>
    <artifactId>mockito-core</artifactId>
    <scope>test</scope>
</dependency>
```

- [ ] **Step 2: Create `docker-compose.yml` at repo root**

```yaml
services:
  mysql:
    image: mysql:8.4
    environment:
      MYSQL_ROOT_PASSWORD: "123456"
      MYSQL_DATABASE: campus_helper
      TZ: Asia/Shanghai
    ports: ["3306:3306"]
    volumes:
      - ./campus_helper.sql:/docker-entrypoint-initdb.d/01-seed.sql:ro
      - mysql-data:/var/lib/mysql
    command: --character-set-server=utf8mb4 --collation-server=utf8mb4_0900_ai_ci
    healthcheck:
      test: ["CMD", "mysqladmin", "ping", "-h", "localhost", "-p123456"]
      interval: 5s
      timeout: 5s
      retries: 20
  redis:
    image: redis:7-alpine
    ports: ["6379:6379"]
    command: redis-server --appendonly yes
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 5s
      timeout: 3s
      retries: 20
volumes:
  mysql-data:
```

- [ ] **Step 3: Update `application.yml`**

Replace the `spring:` block additions and the `campushelper`/`aliyun` blocks with:

```yaml
spring:
  servlet:
    multipart:
      max-file-size: 10MB
      max-request-size: 10MB
  application:
    name: campusHelper
  datasource:
    url: jdbc:mysql://localhost:3306/campus_helper?createDatabaseIfNotExist=true&useSSL=false&serverTimezone=Asia/Shanghai&allowPublicKeyRetrieval=true
    username: ${MYSQL_USER:root}
    password: ${MYSQL_PASSWORD:123456}
    driver-class-name: com.mysql.cj.jdbc.Driver
    hikari:
      minimum-idle: 5
      maximum-pool-size: 20
      idle-timeout: 300000
      connection-timeout: 20000
  data:
    redis:
      host: ${REDIS_HOST:localhost}
      port: ${REDIS_PORT:6379}
      timeout: 1500ms
  cache:
    type: redis

flyway:
  enabled: true
  locations: classpath:db/migration
  baseline-on-migrate: true
  baseline-version: 6
  validate-on-migrate: false

campushelper:
  jwt:
    admin-secret-key: ${JWT_SECRET_KEY}
    admin-ttl: 7200000
    admin-token-name: Authorization

app:
  cors:
    allowed-origin: ${CORS_ALLOWED_ORIGIN:http://localhost:5173}
  upload:
    dir: ${UPLOAD_DIR:uploads}

aliyun:
  oss:
    endpoint: ${ALIYUN_OSS_ENDPOINT:}
    access-key-id: ${ALIYUN_OSS_ACCESS_KEY_ID:}
    access-key-secret: ${ALIYUN_OSS_ACCESS_KEY_SECRET:}
    bucket-name: ${ALIYUN_OSS_BUCKET:}
```

- [ ] **Step 4: Verify compose and build**

Run:
```bash
docker compose up -d
mvn -q -f backend/pom.xml -DskipTests package
```
Expected: both containers healthy; Maven exits 0. Spring AOP is already on the classpath via `spring-boot-starter`, so no AOP starter is needed for `@Cacheable` / `@Async`.

- [ ] **Step 5: Commit**

```bash
git add backend/pom.xml backend/src/main/resources/application.yml docker-compose.yml
git commit -m "chore: add redis, cache, async dependencies and local infra"
```

---

## Task 2: Task state machine and domain exceptions

**Files:**
- Create: `backend/src/main/java/com/campushelper/domain/task/TaskState.java`
- Create: `backend/src/main/java/com/campushelper/domain/task/AcceptanceState.java`
- Create: `backend/src/main/java/com/campushelper/domain/task/TaskAction.java`
- Create: `backend/src/main/java/com/campushelper/domain/task/TaskStateMachine.java`
- Create: `backend/src/main/java/com/campushelper/domain/task/exception/IllegalTaskTransitionException.java`
- Create: `backend/src/main/java/com/campushelper/domain/task/exception/TaskConflictException.java`
- Create: `backend/src/main/java/com/campushelper/domain/task/exception/TaskNotFoundException.java`
- Create: `backend/src/main/java/com/campushelper/domain/task/exception/PermissionDeniedException.java`
- Test: `backend/src/test/java/com/campushelper/domain/task/TaskStateMachineTest.java`

**Interfaces:**
- Produces:
  - `TaskState` enum with `code()` and `static TaskState of(int code)`; constants `PUBLISHED, ACCEPTED, PENDING_CONFIRM, COMPLETED, RATED, CANCELLED`.
  - `AcceptanceState` enum with `code()`; constants `ACCEPTED, PENDING_CONFIRM, COMPLETED, RATED, CANCELLED`.
  - `TaskAction` enum: `ACCEPT, WITHDRAW, MARK_DELIVERED, CONFIRM, RATE`.
  - `TaskStateMachine.next(TaskState, TaskAction)` returns the target state or throws `IllegalTaskTransitionException(TaskState, TaskAction)`.

- [ ] **Step 1: Write the failing test**

`TaskStateMachineTest.java`:

```java
package com.campushelper.domain.task;

import com.campushelper.domain.task.exception.IllegalTaskTransitionException;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class TaskStateMachineTest {

    @Test
    void publishedCanBeAccepted() {
        assertEquals(TaskState.ACCEPTED, TaskStateMachine.next(TaskState.PUBLISHED, TaskAction.ACCEPT));
    }

    @Test
    void publishedCanBeCancelled() {
        assertEquals(TaskState.CANCELLED, TaskStateMachine.next(TaskState.PUBLISHED, TaskAction.CANCEL));
    }

    @Test
    void acceptedCanBeWithdrawnBackToPublished() {
        assertEquals(TaskState.PUBLISHED, TaskStateMachine.next(TaskState.ACCEPTED, TaskAction.WITHDRAW));
    }

    @Test
    void acceptedCannotBeAcceptedAgain() {
        assertThrows(IllegalTaskTransitionException.class,
                () -> TaskStateMachine.next(TaskState.ACCEPTED, TaskAction.ACCEPT));
    }

    @Test
    void pendingConfirmCanBeCompleted() {
        assertEquals(TaskState.COMPLETED, TaskStateMachine.next(TaskState.PENDING_CONFIRM, TaskAction.CONFIRM));
    }

    @Test
    void cancelledIsTerminal() {
        assertThrows(IllegalTaskTransitionException.class,
                () -> TaskStateMachine.next(TaskState.CANCELLED, TaskAction.ACCEPT));
        assertThrows(IllegalTaskTransitionException.class,
                () -> TaskStateMachine.next(TaskState.CANCELLED, TaskAction.CONFIRM));
    }

    @Test
    void completedCanOnlyTransitionOnRate() {
        assertEquals(TaskState.RATED, TaskStateMachine.next(TaskState.COMPLETED, TaskAction.RATE));
        assertThrows(IllegalTaskTransitionException.class,
                () -> TaskStateMachine.next(TaskState.COMPLETED, TaskAction.CANCEL));
    }

    @Test
    void codeRoundTrip() {
        for (TaskState state : TaskState.values()) {
            assertEquals(state, TaskState.of(state.code()));
        }
    }
}
```

- [ ] **Step 2: Run test to verify it fails**

Run: `mvn -q -f backend/pom.xml -Dtest=TaskStateMachineTest test`
Expected: FAIL — `TaskState` / `TaskStateMachine` do not exist.

- [ ] **Step 3: Implement the domain types**

`TaskState.java`:

```java
package com.campushelper.domain.task;

public enum TaskState {
    PUBLISHED(0),
    ACCEPTED(1),
    PENDING_CONFIRM(2),
    COMPLETED(3),
    RATED(4),
    CANCELLED(5);

    private final int code;

    TaskState(int code) {
        this.code = code;
    }

    public int code() {
        return code;
    }

    public static TaskState of(int code) {
        for (TaskState state : values()) {
            if (state.code == code) {
                return state;
            }
        }
        throw new IllegalArgumentException("未知任务状态: " + code);
    }
}
```

`AcceptanceState.java`:

```java
package com.campushelper.domain.task;

public enum AcceptanceState {
    ACCEPTED(0),
    PENDING_CONFIRM(1),
    COMPLETED(2),
    RATED(3),
    CANCELLED(4);

    private final int code;

    AcceptanceState(int code) {
        this.code = code;
    }

    public int code() {
        return code;
    }
}
```

`TaskAction.java`:

```java
package com.campushelper.domain.task;

public enum TaskAction {
    ACCEPT,
    WITHDRAW,
    MARK_DELIVERED,
    CONFIRM,
    RATE,
    CANCEL
}
```

`IllegalTaskTransitionException.java`:

```java
package com.campushelper.domain.task.exception;

import com.campushelper.domain.task.TaskAction;
import com.campushelper.domain.task.TaskState;

public class IllegalTaskTransitionException extends RuntimeException {
    public IllegalTaskTransitionException(TaskState from, TaskAction action) {
        super("任务当前状态为 " + from.name() + "，不能执行 " + action.name());
    }

    public IllegalTaskTransitionException(TaskState from, String reason) {
        super("任务当前状态为 " + from.name() + "，" + reason);
    }
}
```

`TaskStateMachine.java`:

```java
package com.campushelper.domain.task;

import com.campushelper.domain.task.exception.IllegalTaskTransitionException;

import java.util.EnumMap;
import java.util.Map;

public final class TaskStateMachine {

    private static final Map<TaskState, Map<TaskAction, TaskState>> TRANSITIONS = new EnumMap<>(TaskState.class);

    static {
        put(TaskState.PUBLISHED, TaskAction.ACCEPT, TaskState.ACCEPTED);
        put(TaskState.PUBLISHED, TaskAction.CANCEL, TaskState.CANCELLED);
        put(TaskState.ACCEPTED, TaskAction.WITHDRAW, TaskState.PUBLISHED);
        put(TaskState.ACCEPTED, TaskAction.MARK_DELIVERED, TaskState.PENDING_CONFIRM);
        put(TaskState.PENDING_CONFIRM, TaskAction.CONFIRM, TaskState.COMPLETED);
        put(TaskState.COMPLETED, TaskAction.RATE, TaskState.RATED);
    }

    private TaskStateMachine() {
    }

    private static void put(TaskState from, TaskAction action, TaskState to) {
        TRANSITIONS.computeIfAbsent(from, k -> new EnumMap<>(TaskAction.class)).put(action, to);
    }

    public static TaskState next(TaskState from, TaskAction action) {
        Map<TaskAction, TaskState> actions = TRANSITIONS.get(from);
        TaskState to = actions == null ? null : actions.get(action);
        if (to == null) {
            throw new IllegalTaskTransitionException(from, action);
        }
        return to;
    }
}
```

Also create the three remaining exceptions:

```java
package com.campushelper.domain.task.exception;

public class TaskConflictException extends RuntimeException {
    public TaskConflictException(String message) {
        super(message);
    }
}
```

```java
package com.campushelper.domain.task.exception;

public class TaskNotFoundException extends RuntimeException {
    public TaskNotFoundException(Long taskId) {
        super("任务不存在或已下架: " + taskId);
    }
}
```

```java
package com.campushelper.domain.task.exception;

public class PermissionDeniedException extends RuntimeException {
    public PermissionDeniedException(String message) {
        super(message);
    }
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `mvn -q -f backend/pom.xml -Dtest=TaskStateMachineTest test`
Expected: PASS, 8 tests.

- [ ] **Step 5: Commit**

```bash
git add backend/src/main/java/com/campushelper/domain backend/src/test/java/com/campushelper/domain
git commit -m "feat: add explicit task state machine"
```

---

## Task 3: Flyway migrations and entity fields

**Files:**
- Create: `backend/src/main/resources/db/migration/V7__task_version_and_indexes.sql`
- Create: `backend/src/main/resources/db/migration/V8__user_profile_composite.sql`
- Create: `backend/src/main/resources/db/migration/V9__points_ledger.sql`
- Create: `backend/src/main/resources/db/migration/V10__category_normalization.sql`
- Create: `backend/src/main/resources/db/migration/V11__seed_admin.sql`
- Modify: `backend/src/main/java/com/campushelper/entity/Task.java`
- Modify: `backend/src/main/java/com/campushelper/entity/UserProfile.java`
- Create: `backend/src/main/java/com/campushelper/entity/PointsLedger.java`
- Create: `backend/src/main/java/com/campushelper/entity/TaskCategory.java`

**Interfaces:**
- Produces: `task.version`; `user_profile.composite_score`; table `points_ledger`; `Task.getVersion()/setVersion(int)`; `UserProfile.getCompositeScore()/setCompositeScore(BigDecimal)`; `TaskCategory` enum with `label()`.

- [ ] **Step 1: Write V7**

```sql
-- V7: optimistic lock column + query indexes
ALTER TABLE task ADD COLUMN version INT NOT NULL DEFAULT 0 COMMENT '乐观锁版本号';

CREATE INDEX idx_task_available ON task (completion_status, end_time, created_at);
CREATE INDEX idx_task_category  ON task (category, completion_status, created_at);
CREATE INDEX idx_task_urgent    ON task (is_urgent, completion_status, created_at);
CREATE INDEX idx_task_accepter  ON task (accepter_stuID, completion_status);
```

- [ ] **Step 2: Write V8**

```sql
-- V8: generated composite score for leaderboard ordering
ALTER TABLE user_profile
    ADD COLUMN composite_score DECIMAL(10,2)
        GENERATED ALWAYS AS (score / 10.0 * 0.3 + tasks_completed) STORED
        COMMENT '综合得分 = 积分/10*0.3 + 完成单数';

CREATE INDEX idx_profile_composite ON user_profile (composite_score DESC);
CREATE INDEX idx_profile_score ON user_profile (score DESC);
CREATE INDEX idx_profile_tasks ON user_profile (tasks_completed DESC);
```

- [ ] **Step 3: Write V9, V10, V11**

`V9__points_ledger.sql`:

```sql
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
```

`V10__category_normalization.sql`:

```sql
UPDATE task SET category = '代取快递' WHERE category IN ('代跑腿', '代取件');
UPDATE task SET category = '代买代办' WHERE category IN ('代办', '代买', '占座', '代签到');
UPDATE task SET category = '打印复印' WHERE category IN ('代打印', '打印', '打印资料');
UPDATE task SET category = '学习互助' WHERE category IN ('学习辅助', '数据处理', '学术讨论');
UPDATE task SET category = '技术求助' WHERE category IN ('技术求助', '技术支持');
UPDATE task SET category = '寻找队友' WHERE category IN ('组队', '活动');
UPDATE task SET category = '其他事务' WHERE category IN ('其他', '搬运');
```

`V11__seed_admin.sql`:

```sql
INSERT INTO user (stuID, email, password, role)
SELECT '241250000', '241250000@smail.nju.edu.cn',
       '$2a$10$Jh6MbE8u.ejuc.wMG1RsxOC2U73wsmGFoBxklC67eAG/3SmZiuCV.', 'admin'
WHERE NOT EXISTS (SELECT 1 FROM user WHERE stuID = '241250000');

INSERT INTO user_profile (stu_id, nickname, campus, department, bio, score, tasks_completed)
SELECT '241250000', '平台管理员', '仙林校区', '软件学院', '负责校园互助平台的日常运营', 0, 0
WHERE NOT EXISTS (SELECT 1 FROM user_profile WHERE stu_id = '241250000');
```

Note: the BCrypt hash above was generated with `BCryptPasswordEncoder` for the demo password `nju123456`; reuse this exact hash for every seeded account.

- [ ] **Step 4: Update entities**

`Task.java` — add:

```java
private Integer version;
```

`UserProfile.java` — add:

```java
private BigDecimal compositeScore;
```

Add `import java.math.BigDecimal;`.

`PointsLedger.java`:

```java
package com.campushelper.entity;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class PointsLedger {
    private Long id;
    private String stuId;
    private Long taskId;
    private String reason;
    private Integer amount;
    private LocalDateTime createdAt;
}
```

`TaskCategory.java`:

```java
package com.campushelper.entity;

public enum TaskCategory {
    EXPRESS("代取快递"),
    ERRAND("代买代办"),
    PRINT("打印复印"),
    STUDY("学习互助"),
    TECH("技术求助"),
    TEAMMATE("寻找队友"),
    OTHER("其他事务");

    private final String label;

    TaskCategory(String label) {
        this.label = label;
    }

    public String label() {
        return label;
    }

    public static boolean isValid(String value) {
        for (TaskCategory category : values()) {
            if (category.label.equals(value)) {
                return true;
            }
        }
        return false;
    }
}
```

- [ ] **Step 5: Verify migrations apply**

Run:
```bash
docker compose down -v && docker compose up -d
sleep 25
mvn -q -f backend/pom.xml -DskipTests package
```
Then start the app once and confirm Flyway logs `Successfully applied 5 migrations`.

- [ ] **Step 6: Commit**

```bash
git add backend/src/main/resources/db/migration backend/src/main/java/com/campushelper/entity
git commit -m "feat: add optimistic lock, indexes, points ledger and category normalization"
```

---

## Task 4: Mapper layer for transitions, points, stats and admin

**Files:**
- Modify: `backend/src/main/java/com/campushelper/mapper/TaskAcceptanceMapper.java`
- Modify: `backend/src/main/java/com/campushelper/mapper/TaskAccepterMapper.java`
- Modify: `backend/src/main/java/com/campushelper/mapper/TaskPublisherMapper.java`
- Modify: `backend/src/main/java/com/campushelper/mapper/TaskRatingMapper.java`
- Modify: `backend/src/main/java/com/campushelper/mapper/UserProfileMapper.java`
- Create: `backend/src/main/java/com/campushelper/mapper/PointsLedgerMapper.java`
- Create: `backend/src/main/java/com/campushelper/mapper/StatsMapper.java`

**Interfaces:**
- Produces:
  - `TaskAcceptanceMapper.tryAccept(Long taskId, int expectedVersion, String accepterStuId)` → int
  - `TaskAcceptanceMapper.transitionStatus(Long taskId, int expectedVersion, int expectedStatus, int nextStatus)` → int
  - `TaskAcceptanceMapper.withdrawToPublished(Long taskId, int expectedVersion)` → int
  - `TaskAcceptanceMapper.updateAcceptanceStatus(Long taskId, String stuId, int status)` → int
  - `TaskAcceptanceMapper.upsertAcceptance(Long taskId, String stuId)` → int
  - `TaskRatingMapper.countRaterRoles(Long taskId)` → int
  - `PointsLedgerMapper.insert(PointsLedger)` → int, `applyScore(String stuId, int amount, int tasksDelta)` → int
  - `StatsMapper` counts listed in Step 3

- [ ] **Step 1: Add conditional task updates to `TaskAcceptanceMapper`**

Append:

```java
@Update("UPDATE task SET accepter_stuID = #{accepterStuId}, completion_status = 1, version = version + 1 " +
        "WHERE id = #{taskId} AND version = #{expectedVersion} AND completion_status = 0")
int tryAccept(@Param("taskId") Long taskId,
              @Param("expectedVersion") int expectedVersion,
              @Param("accepterStuId") String accepterStuId);

@Update("UPDATE task SET completion_status = #{nextStatus}, version = version + 1 " +
        "WHERE id = #{taskId} AND version = #{expectedVersion} AND completion_status = #{expectedStatus}")
int transitionStatus(@Param("taskId") Long taskId,
                     @Param("expectedVersion") int expectedVersion,
                     @Param("expectedStatus") int expectedStatus,
                     @Param("nextStatus") int nextStatus);

@Update("UPDATE task SET accepter_stuID = NULL, completion_status = 0, version = version + 1 " +
        "WHERE id = #{taskId} AND version = #{expectedVersion} AND completion_status = 1")
int withdrawToPublished(@Param("taskId") Long taskId,
                        @Param("expectedVersion") int expectedVersion);

@Update("UPDATE task_acceptance SET status = #{status} " +
        "WHERE task_id = #{taskId} AND accepter_stu_id = #{stuId}")
int updateAcceptanceStatus(@Param("taskId") Long taskId,
                           @Param("stuId") String stuId,
                           @Param("status") int status);

@Insert("INSERT INTO task_acceptance (task_id, accepter_stu_id, status, accepted_at) " +
        "VALUES (#{taskId}, #{stuId}, 0, NOW()) " +
        "ON DUPLICATE KEY UPDATE status = 0, accepted_at = NOW(), completed_at = NULL")
int upsertAcceptance(@Param("taskId") Long taskId, @Param("stuId") String stuId);
```

- [ ] **Step 2: Add rating-role count**

In `TaskRatingMapper`:

```java
@Select("SELECT COUNT(DISTINCT rater_role) FROM task_rating WHERE task_id = #{taskId}")
int countRaterRoles(@Param("taskId") Long taskId);
```

- [ ] **Step 3: Create `PointsLedgerMapper` and `StatsMapper`**

`PointsLedgerMapper.java`:

```java
package com.campushelper.mapper;

import com.campushelper.entity.PointsLedger;
import org.apache.ibatis.annotations.Insert;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Update;

@Mapper
public interface PointsLedgerMapper {

    @Insert("INSERT IGNORE INTO points_ledger (stu_id, task_id, reason, amount) " +
            "VALUES (#{stuId}, #{taskId}, #{reason}, #{amount})")
    int insert(PointsLedger ledger);

    @Update("UPDATE user_profile " +
            "SET score = GREATEST(score + #{amount}, 0), " +
            "    tasks_completed = tasks_completed + #{tasksDelta} " +
            "WHERE stu_id = #{stuId}")
    int applyScore(@Param("stuId") String stuId,
                   @Param("amount") int amount,
                   @Param("tasksDelta") int tasksDelta);
}
```

`StatsMapper.java`:

```java
package com.campushelper.mapper;

import com.campushelper.entity.Task;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;

import java.util.List;

@Mapper
public interface StatsMapper {

    @Select("SELECT COUNT(*) FROM task WHERE completion_status <> 5")
    long countAllTasks();

    @Select("SELECT COUNT(*) FROM task WHERE completion_status IN (3, 4)")
    long countCompletedTasks();

    @Select("SELECT COUNT(*) FROM task WHERE created_at >= NOW() - INTERVAL 7 DAY AND completion_status <> 5")
    long countRecentTasks();

    @Select("SELECT COUNT(DISTINCT accepter_stu_id) FROM task_acceptance WHERE status IN (0,1,2,3)")
    long countActiveUsers();

    @Select("SELECT COALESCE(AVG(rating), 0) FROM task_rating")
    double averageRating();

    @Select("SELECT * FROM task " +
            "WHERE (#{status} IS NULL OR completion_status = #{status}) " +
            "ORDER BY created_at DESC LIMIT #{offset}, #{limit}")
    List<Task> listTasks(@Param("status") Integer status,
                         @Param("offset") int offset,
                         @Param("limit") int limit);

    @Update("UPDATE task SET completion_status = 5, version = version + 1 WHERE id = #{taskId}")
    int offlineTask(@Param("taskId") Long taskId);
}
```

- [ ] **Step 4: Fix query filters and leaderboard ordering**

In `TaskAccepterMapper`, change `getById` to exclude cancelled for public reads by adding a separate method; keep `getById` returning any row (the service decides visibility):

```java
@Select("SELECT * FROM task WHERE id = #{id}")
Task getById(@Param("id") Long id);

@Select("SELECT * FROM task WHERE id = #{id} AND completion_status <> 5")
Task getPublicById(@Param("id") Long id);
```

In `UserProfileMapper`, change the composite query to use the generated column:

```java
@Select("SELECT * FROM user_profile ORDER BY composite_score DESC LIMIT #{limit}")
List<UserProfile> getTopByCompositeScore(@Param("limit") int limit);
```

- [ ] **Step 5: Compile**

Run: `mvn -q -f backend/pom.xml -DskipTests package`
Expected: exit 0.

- [ ] **Step 6: Commit**

```bash
git add backend/src/main/java/com/campushelper/mapper backend/src/main/java/com/campushelper/entity/PointsLedger.java
git commit -m "feat: add optimistic-lock mappers, points ledger and admin queries"
```

---

## Task 5: TaskLifecycleService with events and score policy

**Files:**
- Create: `backend/src/main/java/com/campushelper/domain/task/ScorePolicy.java`
- Create: `backend/src/main/java/com/campushelper/domain/task/event/TaskAcceptedEvent.java`
- Create: `backend/src/main/java/com/campushelper/domain/task/event/TaskWithdrawnEvent.java`
- Create: `backend/src/main/java/com/campushelper/domain/task/event/TaskDeliveredEvent.java`
- Create: `backend/src/main/java/com/campushelper/domain/task/event/TaskCompletedEvent.java`
- Create: `backend/src/main/java/com/campushelper/domain/task/event/TaskRatedEvent.java`
- Create: `backend/src/main/java/com/campushelper/domain/task/event/TaskCancelledEvent.java`
- Create: `backend/src/main/java/com/campushelper/service/TaskLifecycleService.java`
- Test: `backend/src/test/java/com/campushelper/service/TaskLifecycleServiceTest.java`

**Interfaces:**
- Consumes: `TaskAcceptanceMapper.tryAccept/transitionStatus/withdrawToPublished/updateAcceptanceStatus/upsertAcceptance`, `TaskRatingMapper.countRaterRoles`, `TaskAccepterMapper.getById`, `ApplicationEventPublisher`.
- Produces:
  - `Task accept(Long taskId, String actorStuId)`
  - `Task withdraw(Long taskId, String actorStuId)`
  - `Task markDelivered(Long taskId, String actorStuId)`
  - `TaskCompletedEvent confirm(Long taskId, String actorStuId)`
  - `int rateAccepter(Long taskId, String actorStuId, int rating, String comment)`
  - `int ratePublisher(Long taskId, String actorStuId, int rating, String comment)`
  - `void cancel(Long taskId, String actorStuId)`

- [ ] **Step 1: Write the failing test**

`TaskLifecycleServiceTest.java`:

```java
package com.campushelper.service;

import com.campushelper.domain.task.exception.IllegalTaskTransitionException;
import com.campushelper.domain.task.exception.PermissionDeniedException;
import com.campushelper.domain.task.exception.TaskConflictException;
import com.campushelper.entity.Task;
import com.campushelper.mapper.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;
import org.springframework.context.ApplicationEventPublisher;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

class TaskLifecycleServiceTest {

    @Mock TaskAccepterMapper taskMapper;
    @Mock TaskAcceptanceMapper acceptanceMapper;
    @Mock TaskRatingMapper ratingMapper;
    @Mock ApplicationEventPublisher events;

    private TaskLifecycleService service;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
        service = new TaskLifecycleService(taskMapper, acceptanceMapper, ratingMapper, events);
    }

    private Task task(int id, String publisher, int status, int version) {
        Task t = new Task();
        t.setId((long) id);
        t.setPublisherStuId(publisher);
        t.setCompletionStatus(status);
        t.setVersion(version);
        t.setTitle("帮忙取快递");
        return t;
    }

    @Test
    void cannotAcceptOwnTask() {
        when(taskMapper.getById(1L)).thenReturn(task(1, "241250001", 0, 0));
        assertThrows(PermissionDeniedException.class, () -> service.accept(1L, "241250001"));
    }

    @Test
    void losingTheVersionRaceThrowsConflict() {
        when(taskMapper.getById(1L)).thenReturn(task(1, "241250001", 0, 3));
        when(acceptanceMapper.tryAccept(1L, 3, "241250002")).thenReturn(0);

        assertThrows(TaskConflictException.class, () -> service.accept(1L, "241250002"));
        verifyNoInteractions(events);
    }

    @Test
    void cannotDeliverBeforeAccepted() {
        when(taskMapper.getById(1L)).thenReturn(task(1, "241250001", 0, 0));
        assertThrows(IllegalTaskTransitionException.class, () -> service.markDelivered(1L, "241250002"));
    }

    @Test
    void successfulAcceptPublishesEvent() {
        when(taskMapper.getById(1L)).thenReturn(task(1, "241250001", 0, 3));
        when(acceptanceMapper.tryAccept(1L, 3, "241250002")).thenReturn(1);
        when(acceptanceMapper.upsertAcceptance(1L, "241250002")).thenReturn(1);

        service.accept(1L, "241250002");

        verify(events).publishEvent(any());
    }
}
```

- [ ] **Step 2: Run test to verify it fails**

Run: `mvn -q -f backend/pom.xml -Dtest=TaskLifecycleServiceTest test`
Expected: FAIL — `TaskLifecycleService` does not exist.

- [ ] **Step 3: Implement `ScorePolicy` and events**

`ScorePolicy.java`:

```java
package com.campushelper.domain.task;

import com.campushelper.entity.Task;

import java.math.BigDecimal;

public final class ScorePolicy {

    private ScorePolicy() {
    }

    public static int rewardOf(Task task) {
        try {
            return new BigDecimal(task.getPrice().replace("￥", "").replace("¥", "").trim()).intValue();
        } catch (Exception e) {
            return 0;
        }
    }

    public static int onConfirm(Task task) {
        int base = 100 + Math.floorDiv(rewardOf(task) * 3, 10);
        return base + (Integer.valueOf(1).equals(task.getIsUrgent()) ? 30 : 0);
    }

    public static int onRatedAsAccepter(Task task, int rating) {
        int base = rewardOf(task) * 5 + (Integer.valueOf(1).equals(task.getIsUrgent()) ? 30 : 0);
        return (int) Math.floor(base * (rating - 5) * 0.1);
    }

    public static int onRatedAsPublisher(int rating) {
        return rating >= 7 ? 30 : 0;
    }
}
```

Events (all records, one file each):

```java
package com.campushelper.domain.task.event;

public record TaskAcceptedEvent(Long taskId, String taskTitle, String publisherStuId, String accepterStuId) {}
```

```java
package com.campushelper.domain.task.event;

public record TaskWithdrawnEvent(Long taskId, String taskTitle, String publisherStuId, String accepterStuId) {}
```

```java
package com.campushelper.domain.task.event;

public record TaskDeliveredEvent(Long taskId, String taskTitle, String publisherStuId, String accepterStuId) {}
```

```java
package com.campushelper.domain.task.event;

public record TaskCompletedEvent(Long taskId, String taskTitle, String accepterStuId, int scoreEarned) {}
```

```java
package com.campushelper.domain.task.event;

public record TaskRatedEvent(Long taskId, String taskTitle, String raterStuId, String rateeStuId,
                             String raterRole, int rating, String comment, int scoreEarned) {}
```

```java
package com.campushelper.domain.task.event;

public record TaskCancelledEvent(Long taskId, String taskTitle, String publisherStuId) {}
```

- [ ] **Step 4: Implement `TaskLifecycleService`**

```java
package com.campushelper.service;

import com.campushelper.domain.task.*;
import com.campushelper.domain.task.event.*;
import com.campushelper.domain.task.exception.*;
import com.campushelper.entity.Task;
import com.campushelper.entity.TaskRating;
import com.campushelper.mapper.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Slf4j
public class TaskLifecycleService {

    private final TaskAccepterMapper taskMapper;
    private final TaskAcceptanceMapper acceptanceMapper;
    private final TaskRatingMapper ratingMapper;
    private final ApplicationEventPublisher events;

    @Transactional
    public Task accept(Long taskId, String actorStuId) {
        Task task = requireTask(taskId);
        TaskState state = TaskState.of(task.getCompletionStatus());
        TaskStateMachine.next(state, TaskAction.ACCEPT);

        if (task.getPublisherStuId().equals(actorStuId)) {
            throw new PermissionDeniedException("不能接自己发布的任务");
        }

        int rows = acceptanceMapper.tryAccept(taskId, task.getVersion(), actorStuId);
        if (rows == 0) {
            throw new TaskConflictException("这个任务刚被其他同学接走了，去任务大厅看看别的吧");
        }
        acceptanceMapper.upsertAcceptance(taskId, actorStuId);
        events.publishEvent(new TaskAcceptedEvent(taskId, task.getTitle(), task.getPublisherStuId(), actorStuId));
        log.info("任务 {} 被 {} 接单", taskId, actorStuId);
        return taskMapper.getById(taskId);
    }

    @Transactional
    public Task withdraw(Long taskId, String actorStuId) {
        Task task = requireTask(taskId);
        TaskState state = TaskState.of(task.getCompletionStatus());
        TaskStateMachine.next(state, TaskAction.WITHDRAW);

        if (!actorStuId.equals(task.getAccepterStuId())) {
            throw new PermissionDeniedException("只有接单人才能取消接单");
        }
        int rows = acceptanceMapper.withdrawToPublished(taskId, task.getVersion());
        if (rows == 0) {
            throw new TaskConflictException("任务状态已变化，请刷新后重试");
        }
        acceptanceMapper.updateAcceptanceStatus(taskId, actorStuId, AcceptanceState.CANCELLED.code());
        events.publishEvent(new TaskWithdrawnEvent(taskId, task.getTitle(), task.getPublisherStuId(), actorStuId));
        return taskMapper.getById(taskId);
    }

    @Transactional
    public Task markDelivered(Long taskId, String actorStuId) {
        Task task = requireTask(taskId);
        TaskState state = TaskState.of(task.getCompletionStatus());
        TaskState next = TaskStateMachine.next(state, TaskAction.MARK_DELIVERED);

        if (!actorStuId.equals(task.getAccepterStuId())) {
            throw new PermissionDeniedException("只有接单人才能标记完成");
        }
        transition(task, state, next);
        acceptanceMapper.updateAcceptanceStatus(taskId, actorStuId, AcceptanceState.PENDING_CONFIRM.code());
        events.publishEvent(new TaskDeliveredEvent(taskId, task.getTitle(), task.getPublisherStuId(), actorStuId));
        return taskMapper.getById(taskId);
    }

    @Transactional
    public TaskCompletedEvent confirm(Long taskId, String actorStuId) {
        Task task = requireTask(taskId);
        TaskState state = TaskState.of(task.getCompletionStatus());
        TaskState next = TaskStateMachine.next(state, TaskAction.CONFIRM);

        if (!actorStuId.equals(task.getPublisherStuId())) {
            throw new PermissionDeniedException("只有发布人才能确认完成");
        }
        transition(task, state, next);
        String accepterStuId = task.getAccepterStuId();
        acceptanceMapper.updateAcceptanceStatus(taskId, accepterStuId, AcceptanceState.COMPLETED.code());

        int score = ScorePolicy.onConfirm(task);
        TaskCompletedEvent event = new TaskCompletedEvent(taskId, task.getTitle(), accepterStuId, score);
        events.publishEvent(event);
        return event;
    }

    @Transactional
    public int rateAccepter(Long taskId, String actorStuId, int rating, String comment) {
        Task task = requireCompletedTask(taskId);
        if (!actorStuId.equals(task.getPublisherStuId())) {
            throw new PermissionDeniedException("只有发布人才能评价接单人");
        }
        int score = ScorePolicy.onRatedAsAccepter(task, rating);
        saveRating(task, actorStuId, task.getAccepterStuId(), "publisher", rating, comment, score);
        return score;
    }

    @Transactional
    public int ratePublisher(Long taskId, String actorStuId, int rating, String comment) {
        Task task = requireCompletedTask(taskId);
        if (!actorStuId.equals(task.getAccepterStuId())) {
            throw new PermissionDeniedException("只有接单人才能评价发布人");
        }
        int score = ScorePolicy.onRatedAsPublisher(rating);
        saveRating(task, actorStuId, task.getPublisherStuId(), "accepter", rating, comment, score);
        return score;
    }

    @Transactional
    public void cancel(Long taskId, String actorStuId) {
        Task task = requireTask(taskId);
        TaskState state = TaskState.of(task.getCompletionStatus());
        TaskStateMachine.next(state, TaskAction.CANCEL);
        if (!actorStuId.equals(task.getPublisherStuId())) {
            throw new PermissionDeniedException("只有发布人才能撤销任务");
        }
        int rows = acceptanceMapper.transitionStatus(taskId, task.getVersion(), state.code(), TaskState.CANCELLED.code());
        if (rows == 0) {
            throw new TaskConflictException("任务状态已变化，请刷新后重试");
        }
        events.publishEvent(new TaskCancelledEvent(taskId, task.getTitle(), actorStuId));
    }

    private void saveRating(Task task, String rater, String ratee, String role, int rating, String comment, int score) {
        if (rating < 1 || rating > 10) {
            throw new IllegalArgumentException("评分必须在 1-10 之间");
        }
        if (ratingMapper.existsByTaskIdAndType(task.getId(), role)) {
            throw new TaskConflictException("你已经评价过这次互助了");
        }
        TaskRating ratingRow = new TaskRating();
        ratingRow.setTaskId(task.getId());
        ratingRow.setRaterStuId(rater);
        ratingRow.setRateeStuId(ratee);
        ratingRow.setRatingType(role);
        ratingRow.setRating(rating);
        ratingRow.setComment(comment);
        ratingMapper.insert(ratingRow);
        if (ratingMapper.countRaterRoles(task.getId()) == 2) {
            transition(task, TaskState.COMPLETED, TaskState.RATED);
            acceptanceMapper.updateAcceptanceStatus(task.getId(), task.getAccepterStuId(),
                    AcceptanceState.RATED.code());
        }
        events.publishEvent(new TaskRatedEvent(task.getId(), task.getTitle(), rater, ratee, role, rating, comment, score));
    }

    private void transition(Task task, TaskState from, TaskState to) {
        int rows = acceptanceMapper.transitionStatus(task.getId(), task.getVersion(), from.code(), to.code());
        if (rows == 0) {
            throw new TaskConflictException("任务状态已变化，请刷新后重试");
        }
    }

    private Task requireTask(Long taskId) {
        Task task = taskMapper.getById(taskId);
        if (task == null) {
            throw new TaskNotFoundException(taskId);
        }
        return task;
    }

    private Task requireCompletedTask(Long taskId) {
        Task task = requireTask(taskId);
        TaskState state = TaskState.of(task.getCompletionStatus());
        if (state != TaskState.COMPLETED && state != TaskState.RATED) {
            throw new IllegalTaskTransitionException(state, "任务尚未完成，无法评价");
        }
        return task;
    }
}
```

`TaskRatingMapper` already exposes `insert(TaskRating)` (writes `rater_role`), `existsByTaskIdAndType`, and `getByTaskIdAndType`. `countRaterRoles` is added in Task 4; this task only consumes it. `TaskRating` must have `setRatingType(...)`, `setRaterStuId(...)`, `setRateeStuId(...)`, `setRating(...)`, `setComment(...)` — verify the entity field names before implementing and adapt the setters if they differ.

- [ ] **Step 5: Run test to verify it passes**

Run: `mvn -q -f backend/pom.xml -Dtest=TaskLifecycleServiceTest test`
Expected: PASS, 4 tests. If `@Transactional` proxying causes `transitionStatus` not to be called in the "cannotDeliverBeforeAccepted" test, confirm the guard runs before any mapper call.

- [ ] **Step 6: Commit**

```bash
git add backend/src/main/java/com/campushelper/domain/task backend/src/main/java/com/campushelper/service/TaskLifecycleService.java backend/src/test/java/com/campushelper/service backend/src/main/java/com/campushelper/mapper/TaskRatingMapper.java
git commit -m "feat: add transactional task lifecycle service with events"
```

---

## Task 6: Facade rewiring, controllers, exception mapping

**Files:**
- Modify: `backend/src/main/java/com/campushelper/service/TaskCompletionService.java`
- Modify: `backend/src/main/java/com/campushelper/service/TaskRatingService.java`
- Modify: `backend/src/main/java/com/campushelper/controller/TaskAccepterController.java`
- Modify: `backend/src/main/java/com/campushelper/controller/TaskPublisherController.java`
- Modify: `backend/src/main/java/com/campushelper/controller/TaskCompletionController.java`
- Modify: `backend/src/main/java/com/campushelper/controller/TaskRatingController.java`
- Modify: `backend/src/main/java/com/campushelper/config/GlobalExceptionHandler.java`
- Create: `backend/src/main/java/com/campushelper/controller/StatsController.java`
- Create: `backend/src/main/java/com/campushelper/service/StatsService.java`

**Interfaces:**
- Consumes: `TaskLifecycleService` signatures from Task 5.
- Produces:
  - `POST /task/accepter/withdraw/{taskId}`
  - `GET /task/accepter/{id}` returns `Task` plus transient `viewerRelation` and masked `contactInfo`.
  - `GET /stats/summary` returns `{totalTasks, completedTasks, recentTasks, activeUsers, averageRating}`.

- [ ] **Step 1: Rewrite `TaskCompletionService` as a facade**

Replace its body with delegation; keep public signatures:

```java
@Service
@RequiredArgsConstructor
@Slf4j
public class TaskCompletionService {

    private final TaskLifecycleService lifecycleService;
    private final TaskAcceptanceMapper taskAcceptanceMapper;

    public Map<String, Object> acceptTask(Long taskId) {
        String stuId = UserContext.getCurrentId();
        lifecycleService.accept(taskId, stuId);
        return Map.of("success", true, "message", "接单成功");
    }

    public Map<String, Object> confirmTaskCompletion(Long taskId) {
        String publisher = UserContext.getCurrentId();
        TaskCompletedEvent event = lifecycleService.confirm(taskId, publisher);
        return Map.of("success", true, "message", "任务完成确认成功",
                "scoreEarned", event.scoreEarned(), "accepterStuId", event.accepterStuId());
    }

    public Map<String, Object> markTaskAsPendingConfirm(Long taskId) {
        lifecycleService.markDelivered(taskId, UserContext.getCurrentId());
        return Map.of("success", true, "message", "已标记为待确认，等待发布人确认");
    }

    public Map<String, Object> getLoginReminders(String stuId) {
        // keep existing implementation unchanged
    }

    public Map<String, Object> getTodoList(String stuId) {
        // keep existing implementation unchanged
    }
}
```

Keep the existing `getLoginReminders` and `getTodoList` code verbatim from the current file.

- [ ] **Step 2: Rewrite `TaskRatingService` as a facade**

```java
@Service
@RequiredArgsConstructor
public class TaskRatingService {

    private final TaskLifecycleService lifecycleService;

    public Map<String, Object> rateAccepter(Long taskId, Integer rating, String comment) {
        int score = lifecycleService.rateAccepter(taskId, UserContext.getCurrentId(), rating, comment);
        return Map.of("success", true, "message", "评价成功", "scoreEarned", score);
    }

    public Map<String, Object> ratePublisher(Long taskId, Integer rating, String comment) {
        int score = lifecycleService.ratePublisher(taskId, UserContext.getCurrentId(), rating, comment);
        return Map.of("success", true, "message", "评价成功", "scoreEarned", score);
    }
}
```

- [ ] **Step 3: Update `GlobalExceptionHandler`**

Add handlers:

```java
@ExceptionHandler(TaskNotFoundException.class)
@ResponseStatus(HttpStatus.NOT_FOUND)
public Result<?> handleNotFound(TaskNotFoundException ex) {
    return Result.error(404, ex.getMessage());
}

@ExceptionHandler(PermissionDeniedException.class)
@ResponseStatus(HttpStatus.FORBIDDEN)
public Result<?> handleForbidden(PermissionDeniedException ex) {
    return Result.error(403, ex.getMessage());
}

@ExceptionHandler({TaskConflictException.class, IllegalTaskTransitionException.class})
@ResponseStatus(HttpStatus.CONFLICT)
public Result<?> handleConflict(RuntimeException ex) {
    return Result.error(409, ex.getMessage());
}
```

Also change the existing 400 handlers so the response body code matches the HTTP status: replace every `return Result.error(message);` inside `handleValidationException`, `handleBindException`, `handleConstraintViolationException`, and `handleIllegalArgumentException` with `return Result.error(400, message);`.

- [ ] **Step 4: Update accept/detail? controllers and add withdraw**

In `TaskAccepterController`, `acceptTask` must let exceptions propagate (remove the success/message wrapping):

```java
@PostMapping("/accept-task/{taskId}")
public Result<Map<String, Object>> acceptTask(@PathVariable Long taskId) {
    return Result.success(taskCompletionService.acceptTask(taskId));
}

@PostMapping("/withdraw/{taskId}")
public Result<Map<String, Object>> withdrawTask(@PathVariable Long taskId) {
    taskCompletionService.withdrawTask(taskId);
    return Result.success(Map.of("message", "已取消接单"));
}
```

Add `withdrawTask` to the facade:

```java
public void withdrawTask(Long taskId) {
    lifecycleService.withdraw(taskId, UserContext.getCurrentId());
}
```

Replace the detail endpoint with identity-aware masking (Task 7 will delegate this to `TaskQueryService`):

```java
@GetMapping("/{id}")
public Result<Task> getTaskDetail(@PathVariable Long id) {
    Task task = taskAccepterService.getTaskById(id);
    String me = UserContext.getCurrentId();
    if (task == null || (task.getCompletionStatus() == 5
            && !task.getPublisherStuId().equals(me))) {
        return Result.error(404, "任务不存在或已下架");
    }
    boolean isPublisher = task.getPublisherStuId().equals(me);
    boolean isAccepter = me.equals(task.getAccepterStuId());
    task.setViewerRelation(isPublisher ? "publisher" : isAccepter ? "accepter" : "stranger");
    if (!isPublisher && !isAccepter) {
        task.setContactInfo(null);
    }
    return Result.success(task);
}
```

Add `import com.campushelper.common.UserContext;` and make sure `Task` has `viewerRelation`.

Add `viewerRelation` to `Task.java` as a transient field:

```java
private String viewerRelation;
```

- [ ] **Step 4b: Validate categories and replace generic publisher exceptions**

In `TaskPublisherService.publishTask` and `updateTask`, before writing:

```java
if (!TaskCategory.isValid(task.getCategory())) {
    throw new IllegalArgumentException("请选择有效的任务分类");
}
```

The valid list is the `TaskCategory` enum from Task 3.

In `TaskPublisherService.updateTask` and `deleteTask`, replace `throw new RuntimeException("任务不存在")` with `throw new TaskNotFoundException(task.getId())`, and `throw new RuntimeException("无权修改/删除此任务")` with `throw new PermissionDeniedException("只能操作自己发布的任务")`.

- [ ] **Step 5: Change publisher delete to soft cancel**

In `TaskPublisherController`, the delete endpoint calls:

```java
taskPublisherService.deleteTask(id, UserContext.getCurrentId());
```

Replace the service method implementation with delegation:

```java
public void deleteTask(Long id, String publisherStuId) {
    lifecycleService.cancel(id, publisherStuId);
}
```

Inject `TaskLifecycleService` into `TaskPublisherService` and remove the OSS image deletion from the cancel path (images stay for audit; admin can purge later).

- [ ] **Step 6: Add stats endpoint**

`StatsService.java`:

```java
@Service
@RequiredArgsConstructor
public class StatsService {
    private final StatsMapper statsMapper;

    public Map<String, Object> summary() {
        return Map.of(
                "totalTasks", statsMapper.countAllTasks(),
                "completedTasks", statsMapper.countCompletedTasks(),
                "recentTasks", statsMapper.countRecentTasks(),
                "activeUsers", statsMapper.countActiveUsers(),
                "averageRating", Math.round(statsMapper.averageRating() * 10) / 10.0
        );
    }
}
```

`StatsController.java`:

```java
@RestController
@RequiredArgsConstructor
@RequestMapping("/stats")
public class StatsController {
    private final StatsService statsService;

    @GetMapping("/summary")
    public Result<Map<String, Object>> summary() {
        return Result.success(statsService.summary());
    }
}
```

- [ ] **Step 7: Compile and smoke the endpoints**

Run:
```bash
mvn -q -f backend/pom.xml -DskipTests package
```
Start the app with the required secret (do this in a separate terminal and keep it running):

```bash
JWT_SECRET_KEY=local-dev-only mvn -f backend/pom.xml spring-boot:run
```

Then run:
```bash
curl -s -X POST localhost:8080/user/login -H 'Content-Type: application/json' \
  -d '{"stuID":"241250013","password":"nju123456"}'
```
Expected: JSON with `code:200` and a token. (If the seeded password differs, this step will be re-verified in Task 11.)

- [ ] **Step 8: Commit**

```bash
git add backend/src/main/java/com/campushelper
git commit -m "feat: route lifecycle through controllers, add withdraw and stats endpoints"
```

---

## Task 7: Redis caching, eviction and warmup

**Files:**
- Create: `backend/src/main/java/com/campushelper/config/CacheConfig.java`
- Create: `backend/src/main/java/com/campushelper/service/TaskQueryService.java`
- Create: `backend/src/main/java/com/campushelper/service/TaskDetailReader.java`
- Create: `backend/src/main/java/com/campushelper/service/CacheWarmupRunner.java`
- Create: `backend/src/main/java/com/campushelper/service/event/CacheEvictionListener.java`
- Delete: `backend/src/main/java/com/campushelper/service/TaskAccepterService.java`
- Modify: `backend/src/main/java/com/campushelper/service/LeaderboardService.java`
- Modify: `backend/src/main/java/com/campushelper/service/TaskPublisherService.java`
- Modify: `backend/src/main/java/com/campushelper/controller/TaskAccepterController.java`

**Interfaces:**
- Produces:
  - `TaskQueryService.getAvailableTasks(int pageNum, int pageSize)` → `Map<String,Object>`
  - `TaskQueryService.getTasksByCategory(String category, int pageNum, int pageSize)`
  - `TaskQueryService.searchTasks(String keyword, int pageNum, int pageSize)`
  - `TaskQueryService.getDetail(Long id, String viewerStuId)` → `Task`
  - `TaskDetailReader.getPublicDetail(Long id)` → cached `Task` (separate bean, because self-invocation bypasses the cache proxy)
  - `TaskQueryService.evictTaskCaches()` (annotated, no-op body)
  - Cache names: `taskList`, `taskCategory`, `taskSearch`, `taskDetail`, `leaderboard`, `profile`.

- [ ] **Step 1: Add `CacheConfig`**

```java
package com.campushelper.config;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.jsontype.impl.LaissezFaireSubTypeValidator;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.Cache;
import org.springframework.cache.annotation.EnableCaching;
import org.springframework.cache.interceptor.CacheErrorHandler;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.redis.cache.RedisCacheConfiguration;
import org.springframework.data.redis.cache.RedisCacheManager;
import org.springframework.data.redis.connection.RedisConnectionFactory;
import org.springframework.data.redis.serializer.GenericJackson2JsonRedisSerializer;
import org.springframework.data.redis.serializer.RedisSerializationContext;
import org.springframework.data.redis.serializer.StringRedisSerializer;

import java.time.Duration;
import java.util.Map;

@Configuration
@EnableCaching
@Slf4j
public class CacheConfig implements org.springframework.cache.annotation.CachingConfigurer {

    @Bean
    public RedisCacheManager cacheManager(RedisConnectionFactory factory) {
        ObjectMapper mapper = new ObjectMapper()
                .registerModule(new JavaTimeModule())
                .activateDefaultTyping(LaissezFaireSubTypeValidator.instance,
                        ObjectMapper.DefaultTyping.NON_FINAL);
        GenericJackson2JsonRedisSerializer serializer = new GenericJackson2JsonRedisSerializer(mapper);

        RedisCacheConfiguration base = RedisCacheConfiguration.defaultCacheConfig()
                .entryTtl(Duration.ofMinutes(5))
                .serializeKeysWith(RedisSerializationContext.SerializationPair
                        .fromSerializer(new StringRedisSerializer()))
                .serializeValuesWith(RedisSerializationContext.SerializationPair
                        .fromSerializer(serializer))
                .disableCachingNullValues();

        Map<String, RedisCacheConfiguration> configs = Map.of(
                "taskSearch", base.entryTtl(Duration.ofSeconds(60)),
                "taskList", base,
                "taskCategory", base,
                "taskDetail", base,
                "leaderboard", base,
                "profile", base.entryTtl(Duration.ofMinutes(2))
        );

        return RedisCacheManager.builder(factory)
                .cacheDefaults(base)
                .withInitialCacheConfigurations(configs)
                .build();
    }

    @Override
    public CacheErrorHandler errorHandler() {
        return new CacheErrorHandler() {
            @Override
            public void handleCacheGetError(RuntimeException e, Cache cache, Object key) {
                log.warn("缓存读取失败，降级到数据库 cache={} key={}", cache.getName(), key);
            }
            @Override
            public void handleCachePutError(RuntimeException e, Cache cache, Object key, Object value) {
                log.warn("缓存写入失败 cache={}", cache.getName());
            }
            @Override
            public void handleCacheEvictError(RuntimeException e, Cache cache, Object key) {
                log.warn("缓存清除失败 cache={}", cache.getName());
            }
            @Override
            public void handleCacheClearError(RuntimeException e, Cache cache) {
                log.warn("缓存清空失败 cache={}", cache.getName());
            }
        };
    }
}
```

- [ ] **Step 2: Create `TaskQueryService`**

Move the read methods from `TaskAccepterService` into this bean, annotate them, and add eviction:

```java
@Service
@RequiredArgsConstructor
@Slf4j
public class TaskQueryService {

    private final TaskAccepterMapper taskAccepterMapper;
    private final TaskDetailReader detailReader;

    @Cacheable(cacheNames = "taskList", key = "#pageNum + ':' + #pageSize")
    public Map<String, Object> getAvailableTasks(int pageNum, int pageSize) {
        return page(taskAccepterMapper.getAvailableTasks((pageNum - 1) * pageSize, pageSize),
                taskAccepterMapper.countAvailableTasks(), pageNum, pageSize);
    }

    @Cacheable(cacheNames = "taskCategory", key = "#category + ':' + #pageNum + ':' + #pageSize")
    public Map<String, Object> getTasksByCategory(String category, int pageNum, int pageSize) {
        return page(taskAccepterMapper.getTasksByCategory(category, (pageNum - 1) * pageSize, pageSize),
                taskAccepterMapper.countTasksByCategory(category), pageNum, pageSize);
    }

    @Cacheable(cacheNames = "taskSearch", key = "#keyword + ':' + #pageNum + ':' + #pageSize")
    public Map<String, Object> searchTasks(String keyword, int pageNum, int pageSize) {
        return page(taskAccepterMapper.searchTasks(keyword, (pageNum - 1) * pageSize, pageSize),
                taskAccepterMapper.countSearchResults(keyword), pageNum, pageSize);
    }

    public Map<String, Object> getUrgentTasks(int pageNum, int pageSize) {
        return page(taskAccepterMapper.getUrgentTasks((pageNum - 1) * pageSize, pageSize),
                taskAccepterMapper.countUrgentTasks(), pageNum, pageSize);
    }

    public Task getDetail(Long id, String viewerStuId) {
        Task cached = detailReader.getPublicDetail(id);
        if (cached == null) {
            return null;
        }
        Task task = new Task();
        org.springframework.beans.BeanUtils.copyProperties(cached, task);
        boolean isPublisher = viewerStuId != null && viewerStuId.equals(task.getPublisherStuId());
        boolean isAccepter = viewerStuId != null && viewerStuId.equals(task.getAccepterStuId());
        task.setViewerRelation(isPublisher ? "publisher" : isAccepter ? "accepter" : "stranger");
        if (!isPublisher && !isAccepter) {
            task.setContactInfo(null);
        }
        return task;
    }

    @CacheEvict(cacheNames = {"taskList", "taskCategory", "taskSearch", "taskDetail"}, allEntries = true)
    public void evictTaskCaches() {
        log.debug("任务缓存已失效");
    }

    private Map<String, Object> page(List<Task> list, int total, int pageNum, int pageSize) {
        Map<String, Object> result = new HashMap<>();
        result.put("list", list);
        result.put("total", total);
        result.put("pageNum", pageNum);
        result.put("pageSize", pageSize);
        result.put("totalPages", (total + pageSize - 1) / pageSize);
        return result;
    }
}
```

`TaskAccepterController` is the only consumer of `TaskAccepterService`. Replace its dependency with `TaskQueryService`: `getTaskList` → `getAvailableTasks`, `getUrgentTasks`, `getTasksByCategory`, `searchTasks`, and the detail endpoint → `getDetail(id, UserContext.getCurrentId())`. Then delete `TaskAccepterService.java`.

`TaskDetailReader` is a separate bean so the `@Cacheable` proxy is not bypassed by self-invocation:

```java
@Service
@RequiredArgsConstructor
public class TaskDetailReader {
    private final TaskAccepterMapper taskAccepterMapper;

    @Cacheable(cacheNames = "taskDetail", key = "#id")
    public Task getPublicDetail(Long id) {
        return taskAccepterMapper.getPublicById(id);
    }
}
```

`getDetail` copies the cached object before mutating it; never set `viewerRelation` or clear `contactInfo` on the instance returned by the cached method.

- [ ] **Step 3: Evict caches after commit via an event listener**

Create `backend/src/main/java/com/campushelper/service/event/CacheEvictionListener.java`:

```java
package com.campushelper.service.event;

import com.campushelper.domain.task.event.*;
import com.campushelper.service.LeaderboardService;
import com.campushelper.service.TaskQueryService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

@Component
@RequiredArgsConstructor
public class CacheEvictionListener {

    private final TaskQueryService taskQueryService;
    private final LeaderboardService leaderboardService;

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onTaskAccepted(TaskAcceptedEvent event) { evict(); }

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onTaskWithdrawn(TaskWithdrawnEvent event) { evict(); }

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onTaskDelivered(TaskDeliveredEvent event) { evict(); }

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onTaskCompleted(TaskCompletedEvent event) { evict(); }

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onTaskRated(TaskRatedEvent event) { evict(); }

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onTaskCancelled(TaskCancelledEvent event) { evict(); }

    private void evict() {
        taskQueryService.evictTaskCaches();
        leaderboardService.evictLeaderboards();
    }
}
```

This keeps `TaskLifecycleService` free of cache dependencies and guarantees eviction only after a successful commit.

Publishing and editing do not emit lifecycle events, so inject `TaskQueryService` into `TaskPublisherService` and call `taskQueryService.evictTaskCaches()` at the end of `publishTask`, `updateTask`, and `autoRemoveExpiredTasks` (when `count > 0`).

Add to `LeaderboardService`:

```java
@org.springframework.cache.annotation.CacheEvict(
        cacheNames = "leaderboard", allEntries = true)
public void evictLeaderboards() {
}
```

- [ ] **Step 4: Cache leaderboards**

Annotate:

```java
@Cacheable(cacheNames = "leaderboard", key = "'board:' + #type + ':' + #limit")
public Map<String, Object> getLeaderboard(String type, int limit) { ... }

@Cacheable(cacheNames = "leaderboard", key = "'top3'")
public List<Map<String, Object>> getTop3ForHome() { ... }
```

- [ ] **Step 5: Add `CacheWarmupRunner`**

```java
@Component
@RequiredArgsConstructor
@Slf4j
public class CacheWarmupRunner implements ApplicationRunner {

    private final TaskQueryService taskQueryService;
    private final LeaderboardService leaderboardService;
    private final TaskCategory[] categories = TaskCategory.values();

    @Override
    public void run(ApplicationArguments args) {
        try {
            for (int page = 1; page <= 3; page++) {
                taskQueryService.getAvailableTasks(page, 10);
            }
            for (TaskCategory category : categories) {
                taskQueryService.getTasksByCategory(category.label(), 1, 10);
            }
            leaderboardService.getLeaderboard("composite", 50);
            leaderboardService.getTop3ForHome();
            log.info("缓存预热完成");
        } catch (Exception e) {
            log.warn("缓存预热跳过：{}", e.getMessage());
        }
    }
}
```

- [ ] **Step 6: Verify cache behavior**

Run backend, then:

```bash
curl -s -H "Authorization: Bearer $TOKEN" "localhost:8080/task/accepter/list?pageNum=1&pageSize=10" > /dev/null
docker compose exec redis redis-cli --scan --pattern 'taskList*'
```
Expected: at least one key. Second identical request should be served without a DB query (check logs for absence of `查询可用任务`).

- [ ] **Step 7: Commit**

```bash
git add backend/src/main/java/com/campushelper
git commit -m "feat: add redis caching, eviction and warmup"
```

---

## Task 8: RBAC with JWT roles and admin endpoints

**Files:**
- Create: `backend/src/main/java/com/campushelper/annotation/RequireRole.java`
- Modify: `backend/src/main/java/com/campushelper/common/UserContext.java`
- Modify: `backend/src/main/java/com/campushelper/controller/UserController.java`
- Modify: `backend/src/main/java/com/campushelper/interceptor/JwtTokenAdminInterceptor.java`
- Create: `backend/src/main/java/com/campushelper/controller/AdminController.java`
- Modify: `backend/src/main/java/com/campushelper/service/StatsService.java`

**Interfaces:**
- Produces:
  - JWT claim `role`; `UserContext.getRole()`.
  - `@RequireRole("admin")` — 403 when the role does not match.
  - `GET /admin/stats`, `GET /admin/tasks?status=&pageNum=&pageSize=`, `POST /admin/tasks/{id}/offline`.

- [ ] **Step 1: Read the existing `UserContext` and extend it**

The file currently has `private static final ThreadLocal<String> THREAD_LOCAL`. Keep it and add a second ThreadLocal:

```java
private static final ThreadLocal<String> ROLE = new ThreadLocal<>();

public static void setRole(String role) { ROLE.set(role); }
public static String getRole() { return ROLE.get(); }
```

Update the existing `clear()` to remove both:

```java
public static void clear() {
    THREAD_LOCAL.remove();
    ROLE.remove();
}
```

- [ ] **Step 2: Put role in the token**

`UserRoleConstants` already defines `ADMIN = "admin"` and `USER = "user"`; no change needed there.

In `UserController.login`, after `claims.put(JWTConstants.USER_ID, user.getStuID())`:

```java
claims.put("role", user.getRole() == null ? UserRoleConstants.USER : user.getRole());
```

- [ ] **Step 3: Add `@RequireRole` and enforce it**

```java
package com.campushelper.annotation;

import java.lang.annotation.*;

@Target({ElementType.TYPE, ElementType.METHOD})
@Retention(RetentionPolicy.RUNTIME)
@Documented
public @interface RequireRole {
    String[] value();
}
```

In `JwtTokenAdminInterceptor.preHandle`, after `UserContext.setCurrentId(stuID)` and before `return true`:

```java
Object role = claims.get("role");
UserContext.setRole(role == null ? UserRoleConstants.USER : role.toString());

if (handler instanceof HandlerMethod handlerMethod) {
    RequireRole required = handlerMethod.getMethodAnnotation(RequireRole.class);
    if (required == null) {
        required = handlerMethod.getBeanType().getAnnotation(RequireRole.class);
    }
    if (required != null) {
        boolean allowed = java.util.Arrays.asList(required.value()).contains(UserContext.getRole());
        if (!allowed) {
            UserContext.clear();
            response.setStatus(403);
            return false;
        }
    }
}
```

Also delete the existing `log.info("jwt校验: {}", token)` line — never log raw JWTs. Add imports for `RequireRole` and `UserRoleConstants`.

In the `catch` block, call `UserContext.clear()` before `response.setStatus(401)`, because `afterCompletion` is not invoked when `preHandle` returns false.

- [ ] **Step 4: Add `AdminController`**

```java
@RestController
@RequestMapping("/admin")
@RequiredArgsConstructor
@RequireRole(UserRoleConstants.ADMIN)
public class AdminController {

    private final StatsService statsService;
    private final StatsMapper statsMapper;
    private final TaskQueryService taskQueryService;

    @GetMapping("/stats")
    public Result<Map<String, Object>> stats() {
        return Result.success(statsService.summary());
    }

    @GetMapping("/tasks")
    public Result<Map<String, Object>> tasks(@RequestParam(required = false) Integer status,
                                             @RequestParam(defaultValue = "1") int pageNum,
                                             @RequestParam(defaultValue = "20") int pageSize) {
        List<Task> list = statsMapper.listTasks(status, (pageNum - 1) * pageSize, pageSize);
        return Result.success(Map.of("list", list, "pageNum", pageNum, "pageSize", pageSize));
    }

    @PostMapping("/tasks/{id}/offline")
    public Result<String> offline(@PathVariable Long id) {
        statsMapper.offlineTask(id);
        taskQueryService.evictTaskCaches();
        return Result.success("任务已下架");
    }
}
```

Add imports for `com.campushelper.annotation.RequireRole`, `com.campushelper.common.constants.UserRoleConstants`, and `com.campushelper.service.TaskQueryService`.

- [ ] **Step 5: Verify RBAC**

Run:
```bash
# ordinary user token
curl -s -o /dev/null -w "%{http_code}\n" -H "Authorization: Bearer $USER_TOKEN" localhost:8080/admin/stats
# admin token
curl -s -o /dev/null -w "%{http_code}\n" -H "Authorization: Bearer $ADMIN_TOKEN" localhost:8080/admin/stats
```
Expected: `403` then `200`.

- [ ] **Step 6: Commit**

```bash
git add backend/src/main/java/com/campushelper
git commit -m "feat: add jwt-role rbac and admin endpoints"
```

---

## Task 9: Async notifications and points

**Files:**
- Create: `backend/src/main/java/com/campushelper/config/AsyncConfig.java`
- Create: `backend/src/main/java/com/campushelper/service/PointsService.java`
- Create: `backend/src/main/java/com/campushelper/service/event/NotificationListener.java`
- Create: `backend/src/main/java/com/campushelper/service/event/PointsListener.java`
- Modify: `backend/src/main/java/com/campushelper/service/NotificationService.java`
- Modify: `backend/src/main/java/com/campushelper/mapper/NotificationMapper.java`
- Modify: `backend/src/main/java/com/campushelper/entity/Notification.java` (only if a `type` setter is missing)

**Interfaces:**
- Produces:
  - `NotificationService.send(String type, String title, String content, String receiverStuId, String senderStuId, Long relatedId)`
  - `PointsService.award(String stuId, Long taskId, String reason, int amount, int tasksDelta)`
  - Async pool bean name `campusAsyncExecutor`.

- [ ] **Step 1: Add `AsyncConfig`**

```java
package com.campushelper.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.EnableAsync;
import org.springframework.scheduling.concurrent.ThreadPoolTaskExecutor;

import java.util.concurrent.ThreadPoolExecutor;

@Configuration
@EnableAsync
public class AsyncConfig {

    @Bean(name = "campusAsyncExecutor")
    public ThreadPoolTaskExecutor campusAsyncExecutor() {
        ThreadPoolTaskExecutor executor = new ThreadPoolTaskExecutor();
        executor.setCorePoolSize(4);
        executor.setMaxPoolSize(8);
        executor.setQueueCapacity(200);
        executor.setThreadNamePrefix("campus-async-");
        executor.setRejectedExecutionHandler(new ThreadPoolExecutor.CallerRunsPolicy());
        executor.initialize();
        return executor;
    }
}
```

- [ ] **Step 2: Add generic notification send**

In `NotificationService`:

```java
public void send(String type, String title, String content,
                 String receiverStuId, String senderStuId, Long relatedId) {
    try {
        Notification notification = new Notification();
        notification.setReceiverStuId(receiverStuId);
        notification.setSenderStuId(senderStuId);
        notification.setType(type);
        notification.setTitle(title);
        notification.setContent(content);
        notification.setRelatedId(relatedId);
        notification.setIsRead(false);
        notificationMapper.insert(notification);
    } catch (Exception e) {
        log.error("发送通知失败 type={} receiver={}", type, receiverStuId, e);
    }
}
```

Keep `sendRatingNotification` if referenced elsewhere; otherwise delete it.

- [ ] **Step 3: Add `PointsService`**

```java
@Service
@RequiredArgsConstructor
@Slf4j
public class PointsService {

    private final PointsLedgerMapper pointsLedgerMapper;

    @Transactional
    public void award(String stuId, Long taskId, String reason, int amount, int tasksDelta) {
        PointsLedger ledger = new PointsLedger();
        ledger.setStuId(stuId);
        ledger.setTaskId(taskId);
        ledger.setReason(reason);
        ledger.setAmount(amount);
        int rows = pointsLedgerMapper.insert(ledger);
        if (rows == 0) {
            log.info("积分已入账，跳过重复事件 task={} stu={} reason={}", taskId, stuId, reason);
            return;
        }
        pointsLedgerMapper.applyScore(stuId, amount, tasksDelta);
    }
}
```

- [ ] **Step 4: Add listeners**

`NotificationListener.java`:

```java
@Component
@RequiredArgsConstructor
@Slf4j
public class NotificationListener {

    private final NotificationService notificationService;

    @Async("campusAsyncExecutor")
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onAccepted(TaskAcceptedEvent e) {
        notificationService.send("TASK_ACCEPTED", "你的任务被接单了",
                e.accepterStuId() + " 接下了「" + e.taskTitle() + "」，可以和对方联系了。",
                e.publisherStuId(), e.accepterStuId(), e.taskId());
    }

    @Async("campusAsyncExecutor")
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onWithdrawn(TaskWithdrawnEvent e) {
        notificationService.send("TASK_WITHDRAWN", "接单方取消了接单",
                e.accepterStuId() + " 取消了「" + e.taskTitle() + "」的接单，任务已重新上架。",
                e.publisherStuId(), e.accepterStuId(), e.taskId());
    }

    @Async("campusAsyncExecutor")
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onDelivered(TaskDeliveredEvent e) {
        notificationService.send("TASK_DELIVERED", "接单方已标记完成",
                "「" + e.taskTitle() + "」等待你确认完成。",
                e.publisherStuId(), e.accepterStuId(), e.taskId());
    }

    @Async("campusAsyncExecutor")
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onCompleted(TaskCompletedEvent e) {
        notificationService.send("TASK_COMPLETED", "任务已确认完成",
                "「" + e.taskTitle() + "」已完成，你获得 " + e.scoreEarned() + " 积分。别忘了互相评价。",
                e.accepterStuId(), null, e.taskId());
    }

    @Async("campusAsyncExecutor")
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onRated(TaskRatedEvent e) {
        notificationService.send("RATING_RECEIVED", "收到新的评价",
                e.raterStuId() + " 给了你 " + e.rating() + "/10 分\n评价内容: "
                        + (e.comment() == null || e.comment().isBlank() ? "无" : e.comment()),
                e.rateeStuId(), e.raterStuId(), e.taskId());
    }
}
```

`PointsListener.java`:

```java
@Component
@RequiredArgsConstructor
public class PointsListener {

    private final PointsService pointsService;

    @Async("campusAsyncExecutor")
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onCompleted(TaskCompletedEvent e) {
        pointsService.award(e.accepterStuId(), e.taskId(), "TASK_COMPLETED", e.scoreEarned(), 1);
    }

    @Async("campusAsyncExecutor")
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onRated(TaskRatedEvent e) {
        String reason = "publisher".equals(e.raterRole()) ? "RATING_ACCEPTER" : "RATING_PUBLISHER";
        pointsService.award(e.rateeStuId(), e.taskId(), reason, e.scoreEarned(), 0);
    }
}
```

- [ ] **Step 5: Verify async behavior**

After completing a task:
```bash
docker compose exec mysql mysql -uroot -p123456 campus_helper -e "SELECT * FROM points_ledger ORDER BY id DESC LIMIT 5;"
```
Expected: rows; running the same event twice does not duplicate.

- [ ] **Step 6: Commit**

```bash
git add backend/src/main/java/com/campushelper
git commit -m "feat: offload notifications and points to async listeners"
```

---

## Task 10: File storage abstraction and security hardening

**Files:**
- Create: `backend/src/main/java/com/campushelper/storage/FileStorageService.java`
- Create: `backend/src/main/java/com/campushelper/storage/LocalFileStorage.java`
- Create: `backend/src/main/java/com/campushelper/storage/OssFileStorage.java`
- Create: `backend/src/main/java/com/campushelper/config/StorageConfig.java`
- Modify: `backend/src/main/java/com/campushelper/config/WebConfig.java`
- Modify: `backend/src/main/java/com/campushelper/controller/UserProfileController.java`
- Modify: `backend/src/main/java/com/campushelper/controller/TaskPublisherController.java`
- Modify: `backend/src/main/java/com/campushelper/service/UserService.java`
- Modify: `backend/src/main/java/com/campushelper/controller/UserController.java`

**Interfaces:**
- Produces: `FileStorageService.upload(MultipartFile file, String folder)` → public URL string; `delete(String url)`.
- Local files served at `/media/{filename}`.

- [ ] **Step 1: Define the interface and implementations**

```java
public interface FileStorageService {
    String upload(MultipartFile file, String folder);
    void delete(String url);
}
```

`LocalFileStorage`:

```java
@Slf4j
public class LocalFileStorage implements FileStorageService {

    private final Path root;

    public LocalFileStorage(String dir) {
        this.root = Paths.get(dir).toAbsolutePath().normalize();
        try {
            Files.createDirectories(root);
        } catch (IOException e) {
            throw new IllegalStateException("无法创建上传目录: " + root, e);
        }
    }

    @Override
    public String upload(MultipartFile file, String folder) {
        String ext = org.springframework.util.StringUtils.getFilenameExtension(file.getOriginalFilename());
        String name = UUID.randomUUID() + (ext == null ? "" : "." + ext);
        Path target = root.resolve(folder).resolve(name).normalize();
        if (!target.startsWith(root)) {
            throw new IllegalArgumentException("非法路径");
        }
        try {
            Files.createDirectories(target.getParent());
            file.transferTo(target);
            return "/media/" + folder + "/" + name;
        } catch (IOException e) {
            throw new IllegalStateException("文件保存失败", e);
        }
    }

    @Override
    public void delete(String url) {
        if (url == null || !url.startsWith("/media/")) {
            return;
        }
        Path target = root.resolve(url.substring("/media/".length())).normalize();
        if (!target.startsWith(root)) {
            return;
        }
        try {
            Files.deleteIfExists(target);
        } catch (IOException e) {
            log.warn("删除本地文件失败: {}", target);
        }
    }
}
```

`OssFileStorage` wraps `AliyunOssUtil`:

```java
@RequiredArgsConstructor
public class OssFileStorage implements FileStorageService {
    private final AliyunOssUtil aliyunOssUtil;

    @Override
    public String upload(MultipartFile file, String folder) {
        return aliyunOssUtil.upload(file);
    }

    @Override
    public void delete(String url) {
        aliyunOssUtil.deleteFile(url);
    }
}
```

Match the actual `AliyunOssUtil` method names; if `upload` is named differently, adapt the call, not the interface.

- [ ] **Step 2: Wire the bean by configuration**

```java
@Configuration
public class StorageConfig {

    @Bean
    public FileStorageService fileStorageService(AliyunOssUtil ossUtil,
                                                 @Value("${app.upload.dir:uploads}") String dir,
                                                 @Value("${aliyun.oss.access-key-id:}") String keyId,
                                                 @Value("${aliyun.oss.bucket-name:}") String bucket) {
        if (!keyId.isBlank() && !bucket.isBlank()) {
            return new OssFileStorage(ossUtil);
        }
        return new LocalFileStorage(dir);
    }
}
```

- [ ] **Step 3: Serve local media and update upload callers**

`WebConfig`:

```java
@Override
public void addResourceHandlers(ResourceHandlerRegistry registry) {
    registry.addResourceHandler("/media/**")
            .addResourceLocations("file:" + Paths.get(uploadDir).toAbsolutePath().normalize() + "/");
}
```

Inject `@Value("${app.upload.dir:uploads}") String uploadDir` into `WebConfig`.

Also exclude `/media/**` from the JWT interceptor:

```java
.excludePathPatterns("/user/login", "/user/register", "/media/**");
```

Replace every `AliyunOssUtil` injection with `FileStorageService`:
- `UserProfileController.uploadAvatar` → `fileStorageService.upload(file, "avatars")`.
- `TaskPublisherController` upload endpoint → `fileStorageService.upload(file, "tasks")`.
- `TaskPublisherService` → replaces `aliyunOssUtil.deleteFile(url)` with `fileStorageService.delete(url)` in `handleImageChanges` and `deleteTaskImages`.

Keep `AliyunOssUtil` itself and inject it only into `StorageConfig`, so the OSS path remains available when credentials are configured.

- [ ] **Step 4: Harden login and registration**

`UserService.login` returns null on miss; `UserController.login` changes the message to:

```java
return Result.error(401, "学号或密码错误");
```

`Result.error(int, String)` already exists in `entity/Result.java`; use it directly.

Add to `UserRegisterDTO` (if absent) `@Size(min = 8, max = 32)` on password and a pattern requiring letters + digits:

```java
@Pattern(regexp = "^(?=.*[A-Za-z])(?=.*\\d).{8,32}$", message = "密码需 8-32 位且同时包含字母和数字")
```

Registration email must end with `@smail.nju.edu.cn` or `@nju.edu.cn`:

```java
@Pattern(regexp = "^[\\w.+-]+@(smail\\.)?nju\\.edu\\.cn$", message = "请使用南京大学邮箱注册")
```

- [ ] **Step 4b: Align OSS property names and fail fast on a missing JWT secret**

`AliyunOssUtil` currently reads `@Value("${aliyun.oss.accessKeyId}")` / `accessKeySecret` / `bucketName`. `@Value` does not support relaxed binding, so change those three to:

```java
@Value("${aliyun.oss.access-key-id:}")
private String accessKeyId;

@Value("${aliyun.oss.access-key-secret:}")
private String accessKeySecret;

@Value("${aliyun.oss.bucket-name:}")
private String bucketName;

@Value("${aliyun.oss.endpoint:}")
private String endpoint;
```

In `JwtProperties`, add:

```java
@jakarta.annotation.PostConstruct
void validate() {
    if (adminSecretKey == null || adminSecretKey.isBlank()) {
        throw new IllegalStateException("缺少 JWT_SECRET_KEY 环境变量，无法启动");
    }
}
```

- [ ] **Step 5: Verify local upload works**

Start backend, then:
```bash
curl -s -X POST localhost:8080/user/profile/upload-avatar \
  -H "Authorization: Bearer $TOKEN" -F "file=@README.md;filename=avatar.png"
```
Expected: `code:200` with a `/media/avatars/...` URL; the URL opens in a browser.

- [ ] **Step 6: Commit**

```bash
git add backend/src/main/java/com/campushelper
git commit -m "feat: add local storage fallback and harden auth inputs"
```

---

## Task 11: Realistic seed data

**Files:**
- Create: `scripts/seed/data.mjs`
- Create: `scripts/seed/generate-seed.mjs`
- Modify: `campus_helper.sql`
- Create: `backend/src/main/resources/db/migration/V12__seed_points_ledger.sql`

**Interfaces:**
- Produces: a `campus_helper.sql` with 25 users (24 students + 1 admin), 50+ tasks, matching acceptances, ratings, notifications, and a consistent `user_profile`.

- [ ] **Step 1: Write the data module**

`scripts/seed/data.mjs` exports:

```js
export const users = [
  { stuId: '241250001', name: '林知夏', campus: '仙林校区', dept: '软件学院', bio: '大二，喜欢帮同学跑腿，也在找一起做项目的队友。' },
  { stuId: '241250002', name: '陈砚舟', campus: '鼓楼校区', dept: '计算机学院', bio: '经常泡在计算机系馆，顺手帮带饭。' },
  // ... 22 more entries with the same shape
];

export const tasks = [
  { title: '帮忙从菜鸟驿站取两个快递', category: '代取快递', location: '仙林校区三组团菜鸟驿站', price: 5, urgent: 1, desc: '两个件，其中一个有易碎标签，麻烦轻拿轻放，送到三组团 5 栋楼下。', detail: '取件码会私聊发你，晚上八点前都可以。' },
  { title: '打印一份 30 页的实验报告', category: '打印复印', location: '仙林校区图书馆一楼打印店', price: 4, urgent: 0, desc: '黑白双面，左上角订书钉装订，下午三点前放到计算机系馆 A302。', detail: '文件已经发到打印店邮箱，报我的手机号后四位 1201 即可。' },
  // ... 28 more templates
];
```

Include exactly 30 task templates across all 7 categories, and make sure `241250013` is one of the 24 students (it is the primary demo account used in README and smoke tests). The generator creates 50 tasks by using all 30 templates plus 20 more built from the same templates with different locations, prices, and dates; distinct titles are required, so write 20 additional title variants in `data.mjs` rather than suffixing at runtime.

- [ ] **Step 2: Write the generator**

`scripts/seed/generate-seed.mjs` must:

1. Read the existing `campus_helper.sql`. Remove every `INSERT INTO ...;` line plus the surrounding `LOCK TABLES` / `UNLOCK TABLES` lines, keeping all `CREATE TABLE`, `SET`, and `/*!...*/` statements unchanged. Then append the generated inserts at the end of the file in FK-safe order: `user` → `user_profile` → `task` → `task_acceptance` → `task_rating` → `notification`.
2. Generate deterministic data using a seeded PRNG (`let seed = 20261030; const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;`).
3. Emit:
   - `user` rows: 24 students + admin `241250000`, all with the BCrypt hash `$2a$10$Jh6MbE8u.ejuc.wMG1RsxOC2U73wsmGFoBxklC67eAG/3SmZiuCV.` (password `nju123456`).
   - `task` rows: 50 tasks, `created_at` within the last 14 days, `end_time` in the future for OPEN tasks and in the past for COMPLETED/RATED tasks.
   - Status distribution: 22 PUBLISHED, 8 ACCEPTED, 4 PENDING_CONFIRM, 10 COMPLETED, 6 RATED.
   - `task_acceptance` rows only for status >= 1, with status matching the task state (0/1/2/3); cancelled is not seeded.
   - `task_rating` rows for COMPLETED/RATED tasks, respecting `unique (task_id, rater_stu_id)`; `rater_role` is `publisher` or `accepter`.
   - `notification` rows for a subset of acceptances/ratings.
   - `user_profile` rows with `score = 0, tasks_completed = 0`; V12 fills them from the ledger.
4. Write the dump back to `campus_helper.sql`.
5. Emit points data to `backend/src/main/resources/db/migration/V12__seed_points_ledger.sql` (it cannot live in the dump, because `points_ledger` is created by V9, which runs after the dump is loaded). The file contains:
   - `INSERT INTO points_ledger (stu_id, task_id, reason, amount) VALUES ...` for every seeded `TASK_COMPLETED` and rating award, using the same `ScorePolicy` formulas (`100 + floor(price*0.3) + urgent30`; `floor((price*5 + urgent30) * (rating-5) * 0.1)`; `rating >= 7 ? 30 : 0`).
   - A reconciliation update:

```sql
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
```

Do not hardcode scores; derive them so the seed is internally consistent.

- [ ] **Step 3: Run the generator**

```bash
node scripts/seed/generate-seed.mjs
```

Then verify:
```bash
grep -c "INSERT INTO \`user\`" campus_helper.sql
grep -c "测试用户\|任务发布测试\|说明说明说明" campus_helper.sql
```
Expected: user insert count 1 (multi-row), banned strings count 0.

- [ ] **Step 4: Load into MySQL**

Back up the current demo database first, then recreate it:

```bash
docker compose exec mysql mysqldump -uroot -p123456 campus_helper > /tmp/campus_helper_backup.sql
docker compose down -v
docker compose up -d
```
Wait for healthy, then:
```bash
docker compose exec mysql mysql -uroot -p123456 campus_helper -e "SELECT COUNT(*) FROM task; SELECT COUNT(*) FROM user;"
```
Expected: at least 50 tasks, 25 users.

- [ ] **Step 5: Commit**

```bash
git add scripts/seed campus_helper.sql backend/src/main/resources/db/migration/V12__seed_points_ledger.sql
git commit -m "chore: seed realistic campus users and tasks"
```

---

# Phase 2 — Frontend

## Task 12: Design tokens and shared UI components

**Files:**
- Modify: `frontend/src/index.css`
- Create: `frontend/src/components/ui/Dialog.jsx`
- Create: `frontend/src/components/ui/Toast.jsx`
- Create: `frontend/src/components/ui/EmptyState.jsx`
- Create: `frontend/src/components/ui/ErrorState.jsx`
- Create: `frontend/src/components/ui/StatusPill.jsx`
- Create: `frontend/src/components/ui/Avatar.jsx`
- Create: `frontend/src/components/ui/Pagination.jsx`
- Create: `frontend/src/components/ui/RatingScale.jsx`
- Create: `frontend/src/components/AppHeader.jsx`
- Create: `frontend/src/hooks/useApi.js`
- Create: `frontend/src/hooks/useDebouncedValue.js`
- Create: `frontend/src/constants/categories.js`
- Create: `frontend/src/utils/format.js`
- Create: `frontend/public/images/campus/*` (6–8 campus photos + `nju-hero.jpg`)
- Create: `scripts/assets/fetch-campus-images.sh`
- Modify: `frontend/src/App.jsx`
- Modify: `frontend/src/utils/request.js`

**Interfaces:**
- Produces:
  - `<Dialog open title description tone="danger|default" confirmText cancelText onConfirm onCancel />`
  - `useToast()` → `{ success, error, info }`
  - `<AppHeader title backTo showUser />` (160px hero, sticky back button)
  - `useApi(fn, deps)` → `{ data, loading, error, reload }`
  - `formatDateTime`, `formatDate`, `formatPrice`, `STATUS_LABELS`

- [ ] **Step 0: Fetch self-hosted campus images**

Create `scripts/assets/fetch-campus-images.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
OUT="frontend/public/images/campus"
mkdir -p "$OUT"
base="https://www.nju.edu.cn"
curl -fsSL "$base/images/394.jpg"   -o "$OUT/nju-north-building.jpg"
curl -fsSL "$base/images/395.jpg"   -o "$OUT/nju-library.jpg"
curl -fsSL "$base/images/405-3.jpg" -o "$OUT/nju-xianlin.jpg"
curl -fsSL "$base/images/416.jpg"   -o "$OUT/nju-campus-1.jpg"
curl -fsSL "$base/images/417-1.jpg" -o "$OUT/nju-campus-2.jpg"
curl -fsSL "$base/images/418.png"   -o "$OUT/nju-campus-3.png"
curl -fsSL "$base/images/415-1.png" -o "$OUT/nju-campus-4.png"
echo "downloaded to $OUT"
```

Run it, then inspect each file with the Read tool (image mode). Keep only files that are actually campus photos; rename them to match their content and update the script accordingly. Produce 6–8 usable images plus `nju-hero.jpg` (copy the best wide shot). Record source URLs in `docs/architecture.md` (Task 18). If `www.nju.edu.cn` is unreachable, stop and report — do not substitute an external image host.

- [ ] **Step 1: Add tokens to `index.css`**

```css
@import "tailwindcss";

@theme {
  --color-brand: #5A2A83;
  --color-brand-hover: #431D63;
  --color-brand-soft: #F3EDF8;
  --color-ink: #1F1F1F;
  --color-muted: #666666;
  --color-line: #E8E5EC;
  --color-canvas: #F7F7F5;
  --radius-none: 0;
  --font-sans: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC",
    "Hiragino Sans GB", "Microsoft YaHei", sans-serif;
}

html, body, #root { height: 100%; }
body { background: var(--color-canvas); color: var(--color-ink); }

@keyframes fade-in { from { opacity: 0 } to { opacity: 1 } }
.animate-fade-in { animation: fade-in .15s ease-out; }
```

- [ ] **Step 2: Implement `Dialog`**

Requirements: renders `null` when closed; ESC closes only when `tone !== 'danger'` or when `onCancel` exists; backdrop click calls `onCancel`; confirm button uses brand color (red for `danger`); no rounded-lg.

```jsx
import { useEffect } from 'react';
import { X } from 'lucide-react';

export default function Dialog({ open, title, description, tone = 'default',
  confirmText = '确定', cancelText = '取消', onConfirm, onCancel, children }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => { if (e.key === 'Escape' && onCancel) onCancel(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onCancel]);

  if (!open) return null;
  const danger = tone === 'danger';

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center px-4 animate-fade-in" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-black/50" onClick={onCancel} />
      <div className="relative w-full max-w-md bg-white border border-line p-6 shadow-2xl space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="text-lg font-bold text-ink">{title}</h3>
            {description && <p className="mt-2 text-sm text-muted leading-relaxed">{description}</p>}
          </div>
          {onCancel && (
            <button onClick={onCancel} className="p-1 text-gray-400 hover:text-ink" aria-label="关闭">
              <X size={18} />
            </button>
          )}
        </div>
        {children}
        <div className="flex justify-end gap-3 text-sm font-bold">
          {onCancel && (
            <button onClick={onCancel} className="px-5 py-2.5 border border-line text-gray-600 hover:bg-gray-50">
              {cancelText}
            </button>
          )}
          {onConfirm && (
            <button onClick={onConfirm}
              className={danger ? 'px-5 py-2.5 bg-red-600 text-white hover:bg-red-700'
                               : 'px-5 py-2.5 bg-brand text-white hover:bg-brand-hover'}>
              {confirmText}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Implement `Toast`**

```jsx
import { createContext, useCallback, useContext, useState } from 'react';

const ToastContext = createContext(null);
export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }) {
  const [items, setItems] = useState([]);
  const push = useCallback((type, message) => {
    const id = Date.now() + Math.random();
    setItems((prev) => [...prev, { id, type, message }]);
    setTimeout(() => setItems((prev) => prev.filter((t) => t.id !== id)), 3000);
  }, []);
  const value = {
    success: (m) => push('success', m),
    error: (m) => push('error', m),
    info: (m) => push('info', m)
  };
  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[200] space-y-2" aria-live="polite">
        {items.map((t) => (
          <div key={t.id}
            className={`px-5 py-3 text-sm font-bold text-white shadow-lg ${t.type === 'error' ? 'bg-red-600' : t.type === 'success' ? 'bg-emerald-600' : 'bg-ink'}`}>
            {t.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
```

In `App.jsx`, wrap the router tree:

```jsx
<ToastProvider>
  <BrowserRouter>
    <Routes>{/* existing routes */}</Routes>
  </BrowserRouter>
</ToastProvider>
```

- [ ] **Step 4: Implement the remaining primitives**

```jsx
// EmptyState.jsx
import { Inbox } from 'lucide-react';
export default function EmptyState({ title, hint, action }) {
  return (
    <div className="py-20 flex flex-col items-center justify-center gap-3 text-center">
      <Inbox size={36} className="text-gray-300" />
      <div className="font-bold text-gray-700">{title}</div>
      {hint && <div className="text-sm text-muted max-w-md">{hint}</div>}
      {action}
    </div>
  );
}
```

```jsx
// ErrorState.jsx
import { AlertCircle, RotateCw } from 'lucide-react';
export default function ErrorState({ message = '加载失败，请稍后重试', onRetry }) {
  return (
    <div className="py-20 flex flex-col items-center gap-3 text-center">
      <AlertCircle size={36} className="text-red-400" />
      <div className="text-sm text-gray-600">{message}</div>
      {onRetry && (
        <button onClick={onRetry}
          className="mt-2 px-4 py-2 bg-brand text-white text-sm font-bold hover:bg-brand-hover inline-flex items-center gap-2">
          <RotateCw size={14} /> 重新加载
        </button>
      )}
    </div>
  );
}
```

```jsx
// StatusPill.jsx
import { STATUS_LABELS } from '../../utils/format';
const TONES = {
  0: 'bg-amber-50 text-amber-700 border-amber-200',
  1: 'bg-blue-50 text-blue-700 border-blue-200',
  2: 'bg-purple-50 text-purple-700 border-purple-200',
  3: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  4: 'bg-gray-100 text-gray-600 border-gray-200',
  5: 'bg-gray-100 text-gray-400 border-gray-200'
};
export default function StatusPill({ status }) {
  const code = Number(status);
  return (
    <span className={`inline-block px-2.5 py-0.5 text-xs font-bold border ${TONES[code] || TONES[0]}`}>
      {STATUS_LABELS[code] || '未知状态'}
    </span>
  );
}
```

```jsx
// Avatar.jsx
const PALETTE = ['bg-[#5A2A83]', 'bg-[#2F6F5E]', 'bg-[#8A4B2A]', 'bg-[#335C81]', 'bg-[#7A3550]', 'bg-[#4A4A4A]'];
export default function Avatar({ stuId = '', nickname = '', size = 40 }) {
  let hash = 0;
  for (const ch of stuId) hash = (hash * 31 + ch.charCodeAt(0)) % PALETTE.length;
  return (
    <div style={{ width: size, height: size }}
      className={`${PALETTE[hash]} text-white font-bold flex items-center justify-center shrink-0`}>
      {(nickname || '同').slice(0, 1)}
    </div>
  );
}
```

```jsx
// Pagination.jsx
export default function Pagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null;
  return (
    <div className="flex justify-center items-center gap-4 pt-6">
      <button disabled={page === 1} onClick={() => onChange(page - 1)}
        className="px-5 py-2.5 border border-line bg-white text-sm font-bold disabled:opacity-40 hover:bg-brand-soft">
        上一页
      </button>
      <span className="text-sm font-mono text-muted bg-white px-4 py-2 border border-line">
        {page} / {totalPages}
      </span>
      <button disabled={page === totalPages} onClick={() => onChange(page + 1)}
        className="px-5 py-2.5 border border-line bg-white text-sm font-bold disabled:opacity-40 hover:bg-brand-soft">
        下一页
      </button>
    </div>
  );
}
```

`RatingScale`:

```jsx
export default function RatingScale({ value, onChange }) {
  return (
    <div className="flex gap-1" role="radiogroup" aria-label="评分（1-10 分）">
      {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
        <button key={n} type="button" role="radio" aria-checked={value === n}
          aria-label={`${n} 分`} onClick={() => onChange(n)}
          className={`h-9 flex-1 text-xs font-bold border ${value >= n
            ? 'bg-brand text-white border-brand'
            : 'bg-white text-gray-400 border-line hover:border-brand'}`}>
          {n}
        </button>
      ))}
    </div>
  );
}
```

- [ ] **Step 5: Implement `AppHeader`**

```jsx
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import UserStatusBar from './UserStatusBar';

export default function AppHeader({ title, backTo = '/dashboard', showBack = true }) {
  const navigate = useNavigate();
  return (
    <header className="relative h-40 bg-ink overflow-hidden">
      <img src="/images/campus/nju-hero.jpg" alt=""
           className="absolute inset-0 w-full h-full object-cover opacity-60" />
      <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/50 to-transparent" />
      <div className="relative z-10 h-full px-6 md:px-16 flex flex-col justify-between py-4">
        <div className="flex items-center justify-between">
          {showBack ? (
            <button onClick={() => navigate(backTo)}
              className="flex items-center gap-2 px-3 py-1.5 bg-black/30 hover:bg-black/50 text-white text-xs font-bold border border-white/15">
              <ArrowLeft size={14} /> 返回
            </button>
          ) : <span />}
          <UserStatusBar />
        </div>
        <h1 className="text-white text-2xl font-black tracking-wide">{title}</h1>
      </div>
    </header>
  );
}
```

`UserStatusBar` must be adjusted to fit the 160px header (smaller avatar); do that in this task.

- [ ] **Step 6: Add hooks, constants and formatters**

`useApi.js`:

```js
import { useCallback, useEffect, useState } from 'react';

export default function useApi(fn, deps = []) {
  const [state, setState] = useState({ data: null, loading: true, error: null });
  const run = useCallback(async () => {
    setState((s) => ({ ...s, loading: true, error: null }));
    try {
      const data = await fn();
      setState({ data, loading: false, error: null });
    } catch (e) {
      setState({ data: null, loading: false, error: e });
    }
  }, deps);
  useEffect(() => { run(); }, [run]);
  return { ...state, reload: run };
}
```

`useDebouncedValue.js`:

```js
import { useEffect, useState } from 'react';
export default function useDebouncedValue(value, delay = 300) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return debounced;
}
```

`categories.js` exports the canonical array from Global Constraints.

`format.js`:

```js
export const formatDateTime = (v) => v ? new Date(v).toLocaleString('zh-CN', { hour12: false }) : '未设置';
export const formatDate = (v) => v ? new Date(v).toLocaleDateString('zh-CN') : '未设置';
export const formatPrice = (p) => {
  if (p === 0 || p === '0' || p === '免费') return '免费';
  const s = String(p);
  return s.startsWith('￥') ? s : `￥${s}`;
};
export const STATUS_LABELS = { 0: '待接单', 1: '进行中', 2: '待确认', 3: '待评价', 4: '已完成', 5: '已撤销' };
```

- [ ] **Step 6b: Remove `alert` from the axios interceptors**

`request.js` currently calls `alert(...)` for business errors and HTTP errors, which hides the message from the calling component. Replace the two interceptors with:

```js
request.interceptors.response.use(response => {
    const res = response.data;
    if (res.code === 200) {
        return res;
    }
    const error = new Error(res.msg || '请求失败');
    error.code = res.code;
    return Promise.reject(error);
}, error => {
    if (error.response) {
        const status = error.response.status;
        const message = error.response.data?.msg || {
            400: '提交的内容有误，请检查后重试',
            401: '登录已过期，请重新登录',
            403: '没有权限执行这个操作',
            404: '请求的内容不存在',
            409: '当前状态已变化，请刷新后重试',
            500: '服务器开小差了，请稍后重试'
        }[status] || '请求失败';

        if (status === 401) {
            localStorage.removeItem('nju_auth_token');
            localStorage.removeItem('current_stuId');
            localStorage.removeItem('nju_role');
            if (!window.location.pathname.startsWith('/login')) {
                window.location.href = '/login';
            }
        }

        error.status = status;
        error.message = message;
        return Promise.reject(error);
    }
    error.message = '网络连接失败，请检查网络';
    return Promise.reject(error);
});
```

No toast here: `useApi`/`try/catch` in pages owns user-facing feedback.

- [ ] **Step 7: Build**

Run: `cd frontend && npm run build`
Expected: exit 0.

- [ ] **Step 8: Commit**

```bash
git add frontend/src frontend/public/images scripts/assets
git commit -m "feat: add design tokens, shared ui primitives and campus imagery"
```

---

## Task 13: API client updates and TaskList rewrite

**Files:**
- Modify: `frontend/src/services/api.js`
- Rewrite: `frontend/src/pages/TaskList.jsx`

**Interfaces:**
- Consumes: `useApi`, `useDebouncedValue`, `AppHeader`, `EmptyState`, `ErrorState`, `StatusPill`, `Pagination`, `formatPrice`, `categories`.
- Produces: page behavior — debounced search, category-first filtering, sort, relation markers, retry.

- [ ] **Step 1: Extend `services/api.js`**

```js
withdrawTask: (taskId) => request.post(`/task/accepter/withdraw/${taskId}`),
getStatsSummary: () => request.get('/stats/summary'),
admin: {
  stats: () => request.get('/admin/stats'),
  tasks: (params) => request.get('/admin/tasks', { params }),
  offline: (id) => request.post(`/admin/tasks/${id}/offline`)
},
```

- [ ] **Step 2: Rewrite `TaskList.jsx`**

Requirements:

- `AppHeader title="任务大厅" backTo="/dashboard"`.
- Search input bound to `searchTerm`; fetch uses `useDebouncedValue(searchTerm, 300)`.
- Category click sets category **and clears the search term**.
- Sort select: `最新发布` (default), `报酬最高`, `截止最近`; sorting is client-side over the current page.
- Task row shows `StatusPill` and, when `task.publisherStuId === localStorage.current_stuId`, a `我发布的` tag; when `task.accepterStuId === localStorage.current_stuId`, a `我接的` tag.
- Three states: loading skeleton rows, `EmptyState`, `ErrorState onRetry={reload}`.
- Click row → `/taskhall/${id}`.
- Pagination component replaces the inline buttons.

Use this fetch shape:

```js
const { data, loading, error, reload } = useApi(async () => {
  const params = { pageNum, pageSize };
  if (selectedCategory !== '全部') return taskAPI.getTasksByCategory(selectedCategory, params);
  if (debouncedSearch) return taskAPI.searchTasks(debouncedSearch, params);
  return taskAPI.getTaskList(params);
}, [selectedCategory, debouncedSearch, pageNum]);
```

Note the order: category before search, matching the spec. `useApi` resolves to the backend envelope, so derive values with `const list = data?.data?.list ?? []` and `const total = data?.data?.total ?? 0`; every other page follows the same `data.data` access pattern.

- [ ] **Step 3: Verify**

Run `npm run build`, then `npm run dev`; check search debounce in the network tab and that clicking a category clears the search box.

- [ ] **Step 4: Commit**

```bash
git add frontend/src/pages/TaskList.jsx frontend/src/services/api.js
git commit -m "feat: rewrite task list with honest states and filters"
```

---

## Task 14: TaskDetail rewrite

**Files:**
- Rewrite: `frontend/src/pages/TaskDetail.jsx`

**Interfaces:**
- Consumes: `viewerRelation` and masked `contactInfo` from the API; `Dialog`, `Toast`, `StatusPill`, `formatDateTime`, `formatPrice`.
- Produces: accept / withdraw / publisher-progress views.

- [ ] **Step 1: Replace copy and layout**

- `AppHeader title="任务详情"`.
- Remove all `契约/凭证/节点` wording.
- Price label: `报酬`.
- Contact block renders only when `task.contactInfo` is non-null; otherwise a muted line: `接单后可以查看联系方式`.
- Status strip: `<StatusPill status={task.completionStatus} />` plus deadline text using `formatDateTime`.

- [ ] **Step 2: Implement role-based action area**

```jsx
const relation = task.viewerRelation; // 'publisher' | 'accepter' | 'stranger'
const status = task.completionStatus;

if (relation === 'stranger') {
  // accept button when status === 0, otherwise disabled explanation
} else if (relation === 'accepter' && status === 1) {
  // 标记为已完成 + 取消接单
} else if (relation === 'publisher') {
  // 等待接单 / 等待确认 / 去确认 / 已完成的说明
}
```

Buttons call `taskAPI.acceptTask`, `taskAPI.withdrawTask`, `taskCompletionAPI.markTaskAsPendingConfirm`, `taskCompletionAPI.confirmTaskCompletion`; each opens a `Dialog` and shows a `Toast` on success, then `reload()`.

- [ ] **Step 3: Error handling**

`useApi` for detail; on error render `ErrorState` with retry; on 404 render `EmptyState title="任务不存在或已下架"`. The task object is `data?.data`; guard before rendering.

- [ ] **Step 4: Build and commit**

```bash
cd frontend && npm run build
git add frontend/src/pages/TaskDetail.jsx
git commit -m "feat: rewrite task detail with role-aware actions"
```

---

## Task 15: TaskPublisher and Profile rewrite

**Files:**
- Rewrite: `frontend/src/pages/TaskPublisher.jsx`
- Rewrite: `frontend/src/pages/Profile.jsx`

**Interfaces:**
- Consumes: canonical `categories`, `Dialog`, `Toast`, `formatDateTime`, `formatDate`, `StatusPill`, `Avatar`.
- Produces: validated publish form, unsaved-change guard, cancelable edit, correct deadline formatting.

- [ ] **Step 1: TaskPublisher changes**

- Replace `alert` with `toast.*` and `Dialog` for submit confirmation.
- Price input `min="0"`; submit converts `0` to `免费`.
- Validate `endTime > startTime` when both set; show inline error under the end-time field.
- Beforeunload guard when any field differs from the initial snapshot:

```js
useEffect(() => {
  const dirty = JSON.stringify(taskForm) !== initialSnapshot.current;
  const handler = (e) => { if (dirty) { e.preventDefault(); e.returnValue = ''; } };
  if (dirty) window.addEventListener('beforeunload', handler);
  return () => window.removeEventListener('beforeunload', handler);
}, [taskForm]);
```

- Upload failures offer a retry (`toast.error` with an action button is optional; a visible inline error plus the upload button is sufficient).
- Use `AppHeader title={isEditMode ? '编辑任务' : '发布任务'}`.

- [ ] **Step 2: Profile changes**

- Remove the dead `修改` password button.
- Edit mode gets a `取消` button that restores a snapshot.
- `Avatar` component replaces the DiceBear `<img>`.
- Deadline renders `formatDateTime(task.endTime)` (date + time).
- Delete becomes `撤销任务`; button only rendered when `task.completionStatus === 0`; `Dialog tone="danger"` confirmation.
- All `alert`/`confirm` replaced.

- [ ] **Step 3: Build and commit**

```bash
cd frontend && npm run build
git add frontend/src/pages/TaskPublisher.jsx frontend/src/pages/Profile.jsx
git commit -m "feat: rewrite publisher and profile flows"
```

---

## Task 16: Dashboard, UserAuth, MonthlyRank, TodoList and ratings

**Files:**
- Rewrite: `frontend/src/pages/Dashboard.jsx`
- Rewrite: `frontend/src/pages/UserAuth.jsx`
- Rewrite: `frontend/src/pages/MonthlyRank.jsx`
- Modify: `frontend/src/components/TodoList.jsx`
- Modify: `frontend/src/components/RatingModal.jsx`
- Modify: `frontend/src/components/RatingDetailModal.jsx`
- Replace: `frontend/src/constants/campus_news.js`

**Interfaces:**
- Consumes: `/stats/summary`, `RatingScale`, `Toast`, `Avatar`, `Dialog`.
- Produces: one primary CTA, real stats, plain-language rankings.

- [ ] **Step 1: Dashboard**

- Hero stays; quick entries stay as navigation, but normalize every path to lowercase: `/taskhall`, `/taskpublisher`, `/profile`, `/monthly-rank` (no `/TaskHall` or `/MonthlyRank`).
- The task-list header has exactly one primary button `发布任务` (brand filled) and one text link `查看全部`.
- Replace the two fake stats with `stats.totalTasks` (= 累计任务) and `stats.completedTasks` (= 已完成), loaded via:

```js
const { data: statsResponse } = useApi(() => api.getStatsSummary(), []);
const stats = statsResponse?.data ?? {};
```
- Rank list labels: `积分` above `score`, `完成单数` above `tasksCompleted`, `综合得分` above `compositeScore`.
- Promo section: 4 cards using local images `/images/campus/nju-*.jpg` with honest captions (`图书馆自习区`, `仙林校区操场`, `敬文学生活动中心`, `鼓楼校区北大楼`), no repeated "开发组招募" text.
- `campus_news.js` content becomes platform announcements, e.g.:

```js
export const campusNewsData = [
  { id: 1, message: '互助积分规则更新：完成任务基础积分 100，加急任务额外 +30。', date: '2026-10-24' },
  { id: 2, message: '新增「打印复印」分类，打印店排队时可以顺手帮同学带一份。', date: '2026-10-21' },
  { id: 3, message: '提醒：请勿在任务标题中填写手机号，联系方式仅对接单后可见。', date: '2026-10-18' },
  { id: 4, message: '本月已有 63 次互助完成，感谢每一位愿意搭把手的同学。', date: '2026-10-15' }
];
```

- [ ] **Step 2: UserAuth**

- Remove the two duplicate `COMPLETED TASKS` stats; replace with a single honest line: `校园互助 · 实名认证`.
- All labels Chinese (`登录` / `注册`, `学号`, `邮箱`, `密码`, `确认密码`).
- Replace the old `#660874` / `#520450` colors with the brand tokens (`bg-brand`, `hover:bg-brand-hover`, `focus:border-brand`).
- Inline error box stays; add `aria-live="polite"`.
- Success registration uses a toast, not `alert`.
- On login, store the role for `AdminRoute`:

```js
const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
const payload = JSON.parse(atob(base64));
localStorage.setItem('nju_role', payload.role || 'user');
```

- [ ] **Step 3: MonthlyRank**

- Replace `综合加权算力` with `综合得分`, `契约解单` with `完成单数`, `用户积分账户` with `积分`.
- Replace the explanation block with:

```text
综合得分 = 积分 ÷ 10 × 0.3 + 完成单数
积分来自完成任务与收到的评价，完成单数只统计已确认完成的任务。
```

- Add `ErrorState` with retry.

- [ ] **Step 4: TodoList and rating modals**

- Replace all `alert` with `toast`.
- Notification detail becomes generic: render `notification.title` + `notification.content` (whitespace-pre-wrap) + timestamp; do not parse a rating from arbitrary text.
- `RatingModal` uses `RatingScale` and shows the label `评分（1-10 分）`; default 8.
- `RatingDetailModal` accepts notifications with or without a parseable rating; when no rating is present, render only title/content/time.

- [ ] **Step 5: Build and commit**

```bash
cd frontend && npm run build
git add frontend/src
git commit -m "feat: rewrite dashboard, auth, ranking and notification surfaces"
```

---

## Task 17: Admin page, routing and local campus images

**Files:**
- Create: `frontend/src/pages/Admin.jsx`
- Create: `frontend/src/components/AdminRoute.jsx`
- Modify: `frontend/src/App.jsx`
- Modify: `frontend/src/services/api.js`
- Delete: `frontend/src/components/PageHeader.jsx` (after all imports are migrated)

**Interfaces:**
- Produces: `/admin` route guarded by role; local image assets referenced by all pages.

- [ ] **Step 1: Verify campus images are present**

Images were downloaded in Task 12. Confirm `frontend/public/images/campus/nju-hero.jpg` and at least six other local images exist:

```bash
ls frontend/public/images/campus
```

If any are missing, re-run `bash scripts/assets/fetch-campus-images.sh` and re-inspect them. Do not fall back to an external image host.

- [ ] **Step 2: Add `AdminRoute` and page**

`AdminRoute` reads `localStorage.getItem('nju_role')`; if not `admin`, render a 403 panel. (Set `nju_role` at login from the JWT payload: decode `token.split('.')[1]` with `atob`, JSON.parse, read `role`.)

`Admin.jsx`: stat cards from `api.admin.stats()`, task table with status filter and `下架` action (Dialog confirm), `ErrorState`/`EmptyState`.

- [ ] **Step 3: Wire routes and remove old header**

`App.jsx`:

```jsx
<Route path="/admin" element={<ProtectedRoute><AdminRoute><Admin /></AdminRoute></ProtectedRoute>} />
```

Replace every `PageHeader` import with `AppHeader`; then delete `PageHeader.jsx`.

Standardize the ranking route to `/monthly-rank`: change the route in `App.jsx` and every `navigate('/MonthlyRank')` / `to="/MonthlyRank"` reference.

Delete `frontend/src/components/LoginReminderModal.jsx` after confirming it has no imports:

```bash
grep -rn "LoginReminderModal" frontend/src
```

- [ ] **Step 4: Remove external image hosts**

Search and replace:

```bash
grep -rnE "unsplash|picsum|dicebear|oss-cn-shanghai" frontend/src
```

Every hit must become a local `/images/campus/...` path or disappear. `Avatar` handles all user images.

- [ ] **Step 5: Build and commit**

```bash
cd frontend && npm run build
git add frontend/src frontend/public/images scripts/assets
git commit -m "feat: add admin console and self-hosted campus imagery"
```

---

# Phase 3 — Docs and verification

## Task 18: Documentation, resume wording and final verification

**Files:**
- Modify: `README.md`
- Create: `docs/architecture.md`
- Create: `docs/resume-bullets.md`

**Interfaces:**
- Produces: runnable instructions, architecture rationale, corrected resume text.

- [ ] **Step 1: Write `docs/architecture.md`**

Cover, with concrete file references:

1. Task state machine diagram and transition table.
2. Optimistic locking: the exact conditional UPDATE and why it prevents overselling.
3. Redis caching: cache names, TTLs, eviction, warmup, degradation.
4. Index list and the queries they serve; note the generated `composite_score` column.
5. RBAC: JWT claim → interceptor → `@RequireRole`.
6. Async: event → `AFTER_COMMIT` listener → thread pool → points ledger idempotency.
7. How to measure the three quantitative claims (method only; no results claimed).

- [ ] **Step 2: Rewrite README sections**

- Stack badges: Spring Boot 4.0.6, React 19, Redis 7, MySQL 8.
- Quick start: `docker compose up -d`, backend `mvn spring-boot:run`, frontend `npm install && npm run dev`, demo accounts table (`241250013` / `nju123456`, admin `241250000` / `nju123456`).
- Feature list matches reality; remove the old scoring formula duplication and document the actual `ScorePolicy` rules.
- Add an "Architecture" link to `docs/architecture.md`.

- [ ] **Step 3: Write `docs/resume-bullets.md`**

```markdown
# Resume bullets (corrected to match the code)

Campus Helper — Campus Mutual-Aid Platform (Mar 2026 – Jun 2026)
Project Lead & Full-Stack Developer | Nanjing University

- Built a full-stack campus task marketplace with task posting/acceptance, two-way reviews, points, and notifications using Spring Boot 4.0.6, MyBatis, MySQL 8, Redis 7, and React 19.
- Prevented overselling and duplicate accepts under concurrency with a conditional `UPDATE ... WHERE version = ? AND completion_status = 0` plus a `(task_id, accepter_stu_id)` unique index, enforcing one active order per task.
- Reduced repeated task-list and leaderboard reads with Redis cache warming, annotation-based `@Cacheable` caching, TTL-based invalidation, and composite indexes on `(completion_status, created_at)` and `(category, completion_status, created_at)`; front-end pagination is handled by the existing React list.
- Modeled the task lifecycle as an explicit state machine with JWT stateless auth, BCrypt, and a custom `@RequireRole` RBAC interceptor; offloaded notifications and points to a dedicated async thread pool with event-driven listeners.
```

Do not claim measured latency or percentage improvements; the plan intentionally excludes benchmarks.

- [ ] **Step 4: Full static verification**

```bash
cd frontend && npm run build
cd .. && mvn -q -f backend/pom.xml -DskipTests package
grep -rn "alert(" frontend/src || true
grep -rn "window.confirm" frontend/src || true
grep -rnE "unsplash|picsum|dicebear|oss-cn-shanghai" frontend/src || true
grep -rn "accessKeyId" backend/src/main/resources || true
```
Expected: builds pass; all greps return no matches. Note: the existing `request.js` may use `alert` — replace it with a thrown error consumed by `useApi`.

- [ ] **Step 5: End-to-end smoke**

With `docker compose up -d` and both apps running:

1. Login as `241250013` / `nju123456`.
2. Task list shows realistic tasks; `docker compose exec redis redis-cli --scan --pattern 'taskList*'` returns keys.
3. Log in as a second seeded user in a private window; both accept the same task; exactly one succeeds and the other sees `这个任务刚被其他同学接走了`.
4. Accepter marks complete, publisher confirms, both rate.
5. `SELECT * FROM points_ledger ORDER BY id DESC LIMIT 5;` shows rows.
6. Stranger opens the task detail; contact info is absent.
7. Admin opens `/admin`; ordinary user gets the 403 panel.

- [ ] **Step 6: Commit**

```bash
git add README.md docs
git commit -m "docs: document architecture, setup and corrected resume wording"
```

---

## Self-Review Notes

- Spec §4–§7 → Tasks 2, 5, 7, 8, 9.
- Spec §9 migrations → Task 3.
- Spec §11 API changes → Task 6 (withdraw, detail masking, stats) and Task 8 (admin).
- Spec §12 frontend → Tasks 12–17.
- Spec §12.5 data → Task 11.
- Spec §13 verification → Task 18.
- Placeholder scan: every code step includes concrete code or an exact shell command. No "TBD".
- Type consistency: `TaskLifecycleService.accept/withdraw/markDelivered/confirm/rateAccepter/ratePublisher/cancel` are used with the same argument order in Tasks 5, 6 and 9. `TaskQueryService.evictTaskCaches()` is named identically in the cache listener, publisher eviction (Task 7) and admin offline (Task 8). `PointsService.award(stuId, taskId, reason, amount, tasksDelta)` matches its call site in Task 9. `TaskDetailReader.getPublicDetail(Long)` is the only `@Cacheable` detail read, called from `TaskQueryService` (cross-bean, so the proxy applies).
