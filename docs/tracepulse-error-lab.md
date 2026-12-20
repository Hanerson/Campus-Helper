# TracePulse 异常测试手册（tentative-error 分支）

本手册对应 CampusHelper 的 `tentative-error` 分支：在系统各处故意制造异常，用 TracePulse 检查
“哪些异常被采集、如何分组、如何脱敏、解决后如何重新打开”。

> 此分支专门用于测试，**不要合并回 main**。测试完成后执行 `git switch main` 返回。

## 1. 测试入口与安全边界

- 测试入口统一为后端 `/__error-lab/**`，实现位于
  `backend/src/main/java/com/campushelper/errorlab/` 和 `backend/src/main/java/com/campushelper/mapper/ErrorLabMapper.java`。
- `/__error-lab/**` 已在 `WebConfig` 中排除 JWT 拦截器，**不需要登录或携带 token**。
- 除 `db/bad-sql` 外，场景只在内存中抛异常，不修改任何数据库业务数据。
  `db/bad-sql` 只执行一条查询不存在表的 `SELECT`，同样不会写入数据。
- `/redaction` 使用假的 `SuperSecret123` / `tp_secret_abcdef` 字样。TracePulse 存储的快照应脱敏为
  `[redacted]`；CampusHelper 自己的 HTTP 响应仍会原样回显这个假字符串（现有全局异常处理器的行为），
  不要把这个测试字符串替换成真实密码。
- 不需要启动前端也可以做后端测试；前端 `http://localhost:5173` 仍可正常使用。

## 2. 服务准备

当前机器上后端运行在 **8081**：8080 已被 `codex-proxy` 占用。接口基地址为
`http://localhost:8081`。TracePulse Server 默认在 `http://127.0.0.1:17321`。

```powershell
git branch --show-current          # 应为 tentative-error
docker compose up -d               # MySQL 3306 + Redis 6379

# TracePulse Server（若尚未运行）
java -jar D:\projects\TracePulse\tracepulse-server\target\tracepulse-server.jar

# CampusHelper 后端；JWT_SECRET_KEY 必填，请换成自己的随机密钥
$env:JWT_SECRET_KEY = "<your-secret>"
java -jar backend\target\campusHelper-0.0.1-SNAPSHOT.jar --server.port=8081
```

改了后端代码后用 JDK 21 重新构建 JAR：`mvn -f backend/pom.xml -DskipTests clean package`。
项目自带的 `backend/vendor-repo` 会提供 TracePulse Starter，无需手动安装依赖。

快速确认：

```powershell
curl.exe -s http://localhost:8081/__error-lab/ping
# {"code":200,"data":"error-lab ready","msg":"操作成功"}
```

打开 TracePulse 仪表盘时请在**地址栏直接输入** `http://127.0.0.1:17321/` 后回车。
如果从其他页面（例如 DSH 的 `127.0.0.1:3080`）点击链接进入，浏览器会带
`Sec-Fetch-Site: same-site`，被 TracePulse 的本地访问过滤器返回 403。

## 3. 一键冒烟

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\tracepulse-error-lab.ps1
```

脚本逐个调用 21 个场景，打印 HTTP 状态并与预期对照；默认还会在调用前后查询 TracePulse
`campus-helper` 的 overview 并打印增量。可选参数：`-BaseUrl http://localhost:8081`、
`-TracePulseUrl http://127.0.0.1:17321`、`-ProjectId campus-helper`、`-SkipTracePulse`。

预期结果：

- `HTTP checks: 21/21 passed.`
- 在一个尚未包含这些 Issue 的项目上首次运行：`totalIssues`、`totalEvents` 各 **+18**。
- 再次运行：`totalIssues` **+0**，`totalEvents` **+18**（同一批问题只会累加事件数）。
- 日志里大量 `ERROR 系统异常` / `WARN ...` 堆栈是故意触发的，属于正常现象。
- 异步上报最多等一个刷新周期；脚本在调用后等待 2 秒再查 overview。

## 4. 场景清单

下表的路径都相对于 `http://localhost:8081`。完整路径例如
`http://localhost:8081/__error-lab/controller/runtime`。

| 编号 | 方法与路径 | 故意做什么 | HTTP | TracePulse 应看到 |
|---|---|---|---|---|
| S00 | `GET /__error-lab/ping` | 正常返回，不抛异常 | 200 | 不新增 Issue |
| S01 | `GET /__error-lab/controller/runtime` | Controller 直接抛 `IllegalStateException` | 500 | 新 Issue：`java.lang.IllegalStateException`，位置 `ErrorLabController#runtimeException` |
| S02 | `GET /__error-lab/controller/checked` | 抛受检异常 `java.lang.Exception` | 500 | 新 Issue：`java.lang.Exception`，位置 `ErrorLabController#checkedException` |
| S03 | `GET /__error-lab/business/not-found` | 抛 `TaskNotFoundException(999999)` | 404 | 新 Issue：`TaskNotFoundException`，位置 `ErrorLabController#notFound` |
| S04 | `GET /__error-lab/business/forbidden` | 抛 `PermissionDeniedException` | 403 | 新 Issue：`PermissionDeniedException`，位置 `ErrorLabController#forbidden` |
| S05 | `GET /__error-lab/business/conflict` | 抛 `TaskConflictException` | 409 | 新 Issue：`TaskConflictException`，位置 `ErrorLabController#conflict` |
| S06 | `GET /__error-lab/business/invalid-transition` | 待接单状态直接“确认完成” | 409 | 新 Issue：`IllegalTaskTransitionException`，位置 `ErrorLabController#invalidTransition` |
| S07 | `GET /__error-lab/bad-argument` | 抛 `IllegalArgumentException` | 400 | 新 Issue：`IllegalArgumentException`，位置 `ErrorLabController#badArgument` |
| S08 | `GET /__error-lab/validation/type-mismatch?count=abc` | `count=abc` 绑定到 `int` 失败 | 500 | 新 Issue：`MethodArgumentTypeMismatchException`（2 层链，根因 `NumberFormatException`） |
| S09 | `GET /__error-lab/validation/missing-param` | 缺少必填 `@RequestParam("required")` | 500 | 新 Issue：`MissingServletRequestParameterException` |
| S10 | `POST /__error-lab/validation/body`，JSON `{"name":"","count":0}` | `@Valid` 校验失败 | 400 | 新 Issue：`MethodArgumentNotValidException`；响应 msg 包含两条字段错误 |
| S11 | `POST /__error-lab/json/malformed`，正文 `{"name":` | 不完整 JSON，触发消息读取失败 | 500 | 新 Issue：`HttpMessageNotReadableException`（2 层链，根因 `UnexpectedEndOfInputException`） |
| S12 | `GET /__error-lab/service/nested` | 连续两层包装后再抛根因 | 500 | 新 Issue：3 层异常链 `IllegalStateException → IllegalStateException → IllegalArgumentException`；业务帧包含 `ErrorLabService#outer/#middle/#inner` |
| S13 | `GET /__error-lab/db/bad-sql` | MyBatis 查询不存在的表 | 500 | 新 Issue：`BadSqlGrammarException`（2 层链，根因 `java.sql.SQLSyntaxErrorException`） |
| S14 | `GET /__error-lab/response/unserializable` | 返回自引用 `Map`，序列化失败 | 500 | 新 Issue：`HttpMessageNotWritableException`（2 层链，根因 `StreamConstraintsException`） |
| S15 | `GET /__error-lab/redaction` | 异常消息里带假密码/假 token | 400 | 新 Issue：`IllegalArgumentException`；TracePulse 中 `exceptionMessage` 为 `[redacted]`，查不到 `SuperSecret123`、`tp_secret_abcdef`；HTTP 响应体仍会回显假字符串 |
| S16 | `GET /__error-lab/deep-stack?depth=40` | 递归 40 层后抛 `IllegalStateException` | 500 | 新 Issue：`IllegalStateException`，业务位置 `ErrorLabService#recurse`；约 97 个栈帧，`truncated=false` |
| S17 | `GET /__error-lab/handled/200` | 抛自定义异常，被本 Controller 的 `@ExceptionHandler` 接住并返回 200 | 200 | **仍记录**：`ErrorLabHandledException`，位置 `ErrorLabController#handledWithHttp200`。说明 TracePulse 在异常解析前就采集，不受 HTTP 200 / `@ExceptionHandler` 影响 |
| S18 | `GET /__error-lab/swallowed` | Controller 里 `try/catch` 后吞掉，不重新抛出 | 200 | **不新增 Issue**：异常没有进入 MVC 异常解析链，TracePulse 看不到 |
| S19 | `GET /__error-lab/interceptor` | `HandlerInterceptor.preHandle` 中抛 `IllegalStateException` | 500 | 新 Issue：`IllegalStateException`，最前业务帧为 `ErrorLabInterceptor#preHandle`（`handler` 字段仍是 `ErrorLabController#interceptor`） |
| S20 | `GET /__error-lab/filter` | Servlet Filter 在进入 DispatcherServlet 前抛 `IllegalStateException` | **401** | **不新增 Issue**。Filter 异常不是 `HandlerExceptionResolver` 能看到的；容器转发 `/error` 时又被 JWT 拦截器变成 401。看到 401 不是脚本失败，脚本预期就是 401 |

**一次完整脚本应新增 18 个 Issue**：S01–S17 加上 S19（S00、S18、S20 不产生 Issue）。
脚本中的 21 个 HTTP 检查应全部 PASS。

可选的截断验证：

```powershell
curl.exe -s -o NUL -w "%{http_code}`n" "http://localhost:8081/__error-lab/deep-stack?depth=200"
```

实测该事件 `stackTrace` 被截到 128 帧（全部是业务帧），`truncated=true`，并且因为截断标记参与指纹，
TracePulse 会**新建**一个 Issue，而不是并入 `depth=40` 的旧 Issue。若只需要看长栈，不要求新建 Issue，
可以直接忽略这一步。

## 5. 手工验证流程

### 5.1 看一次完整结果

1. 打开 `http://127.0.0.1:17321/`（地址栏手动输入）。
2. 选择项目 `campus-helper`，记录 overview 的 `totalIssues` / `totalEvents`。
3. 执行第 3 节的脚本，再刷新页面或调用：

```powershell
curl.exe -s "http://127.0.0.1:17321/api/projects/campus-helper/overview"
curl.exe -s "http://127.0.0.1:17321/api/projects/campus-helper/issues?size=100&sort=lastSeenAt"
```

4. 点开几个典型 Issue：
   - S12 的嵌套链：详情应显示 3 层异常，能展开看到业务栈帧 `ErrorLabService#outer` 等。
   - S15 的脱敏：异常消息为 `[redacted]`，搜索不到假密码。
   - S14 的响应序列化失败：最外层是 `HttpMessageNotWritableException`。
   - S19 的拦截器异常：Issue 标题中的位置在 `ErrorLabInterceptor#preHandle`。

### 5.2 重复触发与聚合

```powershell
curl.exe -s -o NUL -w "%{http_code}`n" http://localhost:8081/__error-lab/controller/runtime
```

再次调用 S01 的 URL，`totalIssues` 不变，`java.lang.IllegalStateException at ...ErrorLabController#runtimeException`
这个 Issue 的 `eventCount` 应 +1。因为异常消息统一变成 `[redacted]`，消息不同但类型和位置相同的
错误也会归并到同一个 Issue。

### 5.3 标记解决 → 再次出现 → 重新打开

在 Issue 详情页点击标记已解决；或者用原生 curl 调 API（本地无浏览器来源头的 POST 合法）：

```powershell
curl.exe -s -X POST "http://127.0.0.1:17321/api/projects/campus-helper/issues/2/resolve" -H "Content-Type: application/json" -d "{}"
```

确认该 Issue 的 `status` 变为 `Resolved` 后，再触发一次对应 URL：

```powershell
curl.exe -s -o NUL -w "%{http_code}`n" http://localhost:8081/__error-lab/controller/runtime
```

预期同一个 Issue 重新变为 `Unresolved`，`eventCount` 再 +1，`resolvedAt` 清空；
`totalIssues` 不会增加。本次交付时已对 Issue #2 验证过：现在的 `eventCount=4`，状态 `Unresolved`。

### 5.4 对照负向用例

- S18 `/__error-lab/swallowed` 返回 200，TracePulse 不应新增 Issue。
- S20 `/__error-lab/filter` 返回 401，TracePulse 不应新增 Issue。
- S00 `/__error-lab/ping` 返回 200，不新增 Issue。

如果这三条也出现了 Issue，说明测试的不是当前分支或脚本被改过。

## 6. 当前数据基线（交付时）

本地 TracePulse 的 `campus-helper` 项目当前状态：**totalIssues=20、unresolvedIssues=20、
totalEvents=40**。其中：

- Issue #1 是之前调试登录请求产生的一条噪声记录，不属于异常实验室。
- Issue #2–#19 来自 18 个异常实验室场景（其中 #2 做过重复触发和解决→重开验证）。
- Issue #20 是 `deep-stack?depth=200` 的截断指纹 Issue。
- 所有 Issue 当前都是 `Unresolved`，可以直接继续手工测试。

## 7. 重置与清理

- 异常实验室不会写入业务表，也不需要清理 MySQL/Redis。
- 如需清空 TracePulse 历史后重测：先停止 TracePulse Server，把整个
  `%USERPROFILE%\.tracepulse\data` 目录移到备份位置（不要只删除 `-wal` / `-shm` / 锁文件），
  再重启 Server 会生成空库。此操作会丢失全部 TracePulse 数据，执行前请自行确认。
- 测试结束切回：`git switch main`。

## 8. 已知边界与排障

- TracePulse 只采集从 Spring MVC 控制器 / HandlerMethod 进入异常解析链的异常：业务内部 catch 掉的
  （S18）和 Filter 层的异常（S20）看不到；异步线程、WebFlux 也不在支持范围。
- TracePulse 会把异常消息脱敏为 `[redacted]`，不会保存原始消息；CampusHelper 自己的日志和响应
  仍可能包含原始消息，这是两套不同的输出。
- 某些框架异常（参数类型不匹配、缺少参数、JSON 解析失败等）在 CampusHelper 里被
  `GlobalExceptionHandler` 的兜底 `@ExceptionHandler(Exception.class)` 转成了 500，上表是实际状态。
- S20 看到 401 是因为异常后容器转发 `/error`，而 `/error` 仍经过 JWT 拦截器；这是分支的现有行为，
  重点是该请求不产生 TracePulse Issue。
- 仪表盘 403：从地址栏直接输入 `http://127.0.0.1:17321/`，不要从 DSH 页面点击链接。
- 脚本报连接失败：确认后端在 8081、TracePulse 在 17321；TracePulse 的 `campus-helper` 项目 ID
  来自 `backend/src/main/resources/application.yml` 的 `tracepulse.project-id`。
- TracePulse 异步上报最多等一个轮询周期；刚调用完看不到时刷新或等 2–3 秒。
