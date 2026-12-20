> [!CAUTION]
> **⚠️ tentative-error 故障实验分支 · 禁止部署到生产环境或合入主线**
>
> 本分支故意保留业务错误和免登录异常接口。仅限本机使用模拟数据，启动时指定 `--server.address=127.0.0.1`。关闭 benchmark profile 仍会保留原异常实验室。
> [TracePulse 盲测操作与评分（含答案，仅评测者阅读）](docs/settlement-benchmark.md)

# CampusHelper - 南京大学校园互助平台

<div align="center">

[![CI](https://github.com/Hanerson/Campus-Helper/actions/workflows/ci.yml/badge.svg)](https://github.com/Hanerson/Campus-Helper/actions/workflows/ci.yml)
[![License](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)
![Java](https://img.shields.io/badge/Java-21-orange)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-4.0.6-brightgreen)
![React](https://img.shields.io/badge/React-19-blue)
![Vite](https://img.shields.io/badge/Vite-8-purple)
![MySQL](https://img.shields.io/badge/MySQL-8.4-blue)
![Redis](https://img.shields.io/badge/Redis-7-red)

**诚朴雄伟 · 励学敦行 — 展现南大学子的互助风采**

简体中文 | [English](README.en.md)

</div>

---

## 目录

- [1. 项目简介](#1-项目简介)
- [2. 功能特性](#2-功能特性)
- [3. 技术栈](#3-技术栈)
- [4. 架构说明](#4-架构说明)
- [5. 快速开始](#5-快速开始)
- [6. 核心规则](#6-核心规则)
- [7. API 概览](#7-api-概览)
- [8. 项目结构](#8-项目结构)
- [9. 配置](#9-配置)
- [10. 构建、测试与 CI](#10-构建测试与-ci)
- [11. 文档](#11-文档)
- [12. 贡献](#12-贡献)
- [13. 许可证](#13-许可证)

## 1. 项目简介

CampusHelper 是面向南京大学学生的校园互助平台。同学可以发布代取快递、代买代办、打印复印、学习互助、技术求助、寻找队友等任务，其他同学接单完成，双方互相评价，并累计积分与排行榜。

平台提供任务状态机、并发接单保护、联系方式脱敏、通知、待办和管理后台。

## 2. 功能特性

### 用户系统

- 学号 + 密码注册与登录，登录后签发 JWT，密码以 BCrypt 存储
- 个人资料查看与更新、头像上传
- 普通用户与管理员两种角色，管理端接口由 `@RequireRole` 控制

### 任务管理

- 发布任务，支持最多 9 张图片（单张不超过 5 MB），图片默认存本地磁盘，配置 OSS 后可切换
- 任务大厅按分类浏览、关键词搜索，并显示加急任务标识
- 服务端分页；前端任务列表提供 300 ms 防抖搜索、分类筛选和当前页排序（最新发布 / 报酬最高 / 截止最近）
- 发布人可编辑、撤销自己的任务（`DELETE /task/publisher/delete/{id}` 是撤销接口的历史路径）；接单人可撤回接单

### 互助流程

- 接单使用乐观锁条件更新，避免同一任务被重复接单
- 显式任务状态机：待接单 → 已接单 → 待确认 → 已完成 → 已评价，另有已撤销分支
- 接单人标记完成，发布人确认完成
- 双向评价：发布人评接单人、接单人评发布人，各 1–10 分

### 待办与通知

- 四类待办：待确认（发布人）、进行中（接单人）、待评价（发布人）、待评价（接单人）
- 接单、撤回、标记完成、确认完成、收到评价时生成通知
- 未读数量、单条已读、全部已读

### 排行榜

- 积分排行、接单数量排行、综合排行
- 首页 TOP3 展示
- 综合得分由数据库生成列 `score / 10.0 * 0.3 + tasks_completed` 计算

### 管理后台

- 平台统计摘要（累计任务、已完成、活跃用户、平均评分）
- 按完成状态筛选任务列表，支持强制下架
- 非管理员访问 `/admin` 会进入前端 403 面板，后端接口返回 403

### 数据与安全

- MySQL 持久化，Flyway 管理迁移（`V6`–`V12`）
- Redis 缓存任务列表、分类、搜索、详情和排行榜
- 任务详情与列表中的 `contactInfo` 仅对发布人或接单人可见
- 已撤销任务仅发布人可见

## 3. 技术栈

### 后端

| 技术 | 版本 | 说明 |
|------|------|------|
| Java | 17 | 开发语言 |
| Spring Boot | 4.0.6 | 核心框架 |
| MyBatis | 4.0.1 starter | 注解 Mapper |
| MySQL | 8.4 | 关系型数据库（Docker 镜像 `mysql:8.4`） |
| Redis | 7 | 缓存（Docker 镜像 `redis:7-alpine`） |
| Flyway | Spring Boot 管理 | 数据库迁移 |
| JJWT | 0.9.1 | JWT 签发与解析 |
| Spring Security Crypto | Spring Boot 管理 | BCrypt 密码哈希 |
| Aliyun OSS SDK | 3.15.1 | 可选的对象存储 |
| Lombok | Spring Boot 管理 | 代码简化 |

### 前端

| 技术 | 版本 | 说明 |
|------|------|------|
| React | 19.2.5 | UI 框架 |
| Vite | 8.0 | 构建工具 |
| React Router | 6.22 | 路由 |
| Tailwind CSS | 4.2.4 | 样式框架 |
| Axios | 1.16 | HTTP 客户端 |
| Lucide React | 1.16 | 图标 |
| ESLint | 10.2 | 代码检查 |

## 4. 架构说明

关键设计文档见 [`docs/architecture.md`](docs/architecture.md)，包含：

- 任务状态机与转移表
- 乐观锁条件更新与唯一索引如何阻止重复接单
- Redis 缓存名、TTL、提交后清理、预热与降级
- 数据库索引及其服务的查询，`composite_score` 生成列
- JWT → 拦截器 → `@RequireRole` 的权限链路
- 事务提交后的异步通知与积分流水幂等

## 5. 快速开始

### 前置要求

- JDK 21+（TracePulse Starter 要求 Java 21）
- Node.js 20.19+ 或 22.12+（Vite 8 要求）
- Docker（用于 MySQL 8.4 与 Redis 7）
- Maven 3.6+（或使用仓库自带的 `backend/mvnw`）

### 1️⃣ 启动 MySQL 与 Redis

在仓库根目录执行：

```bash
docker compose up -d
```

`docker compose` 会启动 MySQL（root 密码 `123456`，数据库 `campus_helper`）与 Redis，并把根目录的 `campus_helper.sql` 作为初始化脚本导入（50 条示例任务、用户、评价、积分流水等）。等待两个容器的健康检查通过（约 30 秒）。

> 如果之前已经初始化过数据卷，种子不会重新导入。需要恢复最新种子时执行 `docker compose down -v && docker compose up -d`，这会删除并重建 MySQL 数据卷（只影响本地示例数据）。修复中文乱码请使用下方的无损修复方式，无需重建数据卷。

#### 已有数据库的中文乱码修复

旧版种子脚本在追加 INSERT 前恢复了导入连接的原字符集，连接为 Latin-1 时会将中文存成 `å¹³...` 一类乱码。新版生成器为数据段显式设置 `utf8mb4`。已有数据可在仓库根目录执行：

```bash
# 先预览受影响字段数量
node scripts/seed/repair-encoding.mjs
# 保存备份和回滚 SQL，然后在事务中修复
node scripts/seed/repair-encoding.mjs --apply
```

脚本通过 Docker 访问本地 MySQL，默认容器名 `campushelper-mysql-1`、数据库 `campus_helper`、root 密码 `123456`；可用 `MYSQL_CONTAINER`、`MYSQL_DATABASE`、`MYSQL_PASSWORD` 覆盖。备份保存在 `backups/encoding-*.json.bak` 和 `backups/encoding-*.sql.bak`，包含原始业务数据，请妥善保管。回滚时通过 UTF-8 MySQL 客户端在同一数据库中执行对应 `.sql.bak` 文件。

修复保留正常中文和英文，并处理通知中夹杂的乱码标题；不重新导入种子，不修改任务状态或积分。重复运行无额外变化。修复后刷新页面；已有 Redis 任务和排行榜缓存最多等待 5 分钟过期。

编码回归测试（包括在独立临时数据库中模拟 Latin-1 客户端导入，需运行本地 MySQL 容器）：

```powershell
$env:MYSQL_TEST_CONTAINER = 'campushelper-mysql-1'
node --test scripts/seed/encoding.test.mjs scripts/seed/repair-encoding.test.mjs
```

### 2️⃣ 启动后端

`JwtProperties` 要求必须提供 `JWT_SECRET_KEY`，否则启动失败。在仓库根目录执行：

```bash
export JWT_SECRET_KEY="$(openssl rand -base64 32)"
mvn -q -f backend/pom.xml spring-boot:run
```

后端监听 `http://localhost:8080`，Flyway 会自动应用迁移。默认连接 `localhost:3306`（`root` / `123456`）与 `localhost:6379`，可通过环境变量覆盖（见[配置](#9-配置)）。

### 3️⃣ 启动前端

```bash
cd frontend
npm install
npm run dev
```

前端监听 `http://localhost:5173`，通过 axios 直接请求 `http://localhost:8080`。

### 4️⃣ 登录

打开 `http://localhost:5173`，使用下方演示账号登录。

### 演示账号

所有种子用户的密码都是 `nju123456`。

| 学号 | 角色 | 说明 |
|------|------|------|
| `241250013` | 普通用户 | 种子任务 1 的发布人，可用于接单、评价等演示 |
| `241250014` | 普通用户 | 第二个普通账号，可用于并发接单演示 |
| `241250000` | 管理员 | 可访问 `/admin` 管理后台 |

其余 `241250001`–`241250024` 也是普通用户（密码相同）。

### 5️⃣ 异常追踪（TracePulse）

后端已接入 TracePulse Starter（`io.tracepulse:tracepulse-spring-boot-starter:0.1.0-SNAPSHOT`），它会把同步 Spring MVC 控制器抛出的异常上报到本机工作台。

1. 在单独终端启动 TracePulse Server（需要 JDK 21）：

```powershell
java -jar D:\projects\TracePulse\tracepulse-server\target\tracepulse-server.jar
```

2. 启动后端并触发一个会从 MVC 控制器抛出异常的请求，打开 `http://127.0.0.1:17321` 查看问题与事件。

`application.yml` 中已设置 `tracepulse.project-id=campus-helper`，上报地址默认为 `http://127.0.0.1:17321`。临时停用可在配置或命令行设置 `tracepulse.enabled=false` 后重启。Starter 尚未发布到 Maven Central，仓库内的 `backend/vendor-repo` 已随项目带一份 Maven 本地仓库（含 Spring Boot 4 的 `ErrorController` 兼容修复，同时兼容 Boot 3.5），`backend/pom.xml` 会自动从这里解析依赖，CI 无需额外安装。更新 TracePulse 后按 `backend/vendor-repo/README.md` 同步即可。工作台数据保存在 `~/.tracepulse/data`，无认证且未加密，只在本机使用；更多说明见 TracePulse 仓库的 `docs/user-guide.md`。

## 6. 核心规则

### 任务状态码

| 值 | 状态 |
|----|------|
| 0 | 待接单 |
| 1 | 已接单 |
| 2 | 待确认 |
| 3 | 已完成 |
| 4 | 已评价 |
| 5 | 已撤销 |

### 积分规则

实现在 `backend/src/main/java/com/campushelper/domain/task/ScorePolicy.java`。记 `price` 为任务报酬的数字部分，非数字（如“免费”）按 0 计算：

| 场景 | 积分 |
|------|------|
| 发布人确认完成 | 接单人获得 `100 + floor(price * 3 / 10)`；加急任务再 +30 |
| 发布人评价接单人 | 接单人获得 `floor((price * 5 + 加急 ? 30 : 0) * (rating - 5) * 0.1)`，评分低于 5 时为负 |
| 接单人评价发布人 | 评分 ≥ 7 时发布人获得 30 分，否则 0 |

积分流水写入 `points_ledger`，唯一键 `(task_id, stu_id, reason)` 保证重复事件不会重复加分。

## 7. API 概览

后端接口默认不带统一前缀（通知接口除外）。除登录、注册和 `/media/**` 外，请求都需要 `Authorization: Bearer <token>`。

| 分组 | 方法与路径 | 说明 |
|------|-----------|------|
| 认证 | `POST /user/login` / `POST /user/register` | 登录 / 注册 |
| 资料 | `GET /user/profile/me`、`PUT /user/profile/update`、`POST /user/profile/upload-avatar` | 个人资料 |
| 任务大厅 | `GET /task/accepter/list`、`/urgent`、`/category/{category}`、`/search` | 列表、加急、分类、搜索 |
| 任务详情 | `GET /task/accepter/{id}` | 详情（按查看者脱敏） |
| 接单 | `POST /task/accepter/accept-task/{id}`、`POST /task/accepter/withdraw/{id}` | 接单 / 撤回 |
| 发布 | `POST /task/publisher/publish`、`GET /task/publisher/my-tasks`、`PUT /task/publisher/update/{id}`、`DELETE /task/publisher/delete/{id}`、`POST /task/publisher/upload-images` | 发布与管理 |
| 完成 | `POST /task/completion/mark-completed/{id}`、`POST /task/completion/confirm/{id}`、`GET /task/completion/todo-list`、`GET /task/completion/login-reminders` | 标记 / 确认 / 待办 |
| 评价 | `POST /task/rating/rate-accepter/{id}`、`POST /task/rating/rate-publisher/{id}` | 双向评价，请求体 `{ "rating": 1-10, "comment": "..." }` |
| 通知 | `GET /api/notifications`、`GET /api/notifications/unread-count`、`PUT /api/notifications/{id}/read`、`PUT /api/notifications/read-all` | 通知中心 |
| 排行榜 | `GET /leaderboard/list?type=score&limit=50`（`type` 可取 `score`、`tasks`、`composite`）、`GET /leaderboard/top3` | 排行榜 |
| 统计 | `GET /stats/summary` | 平台统计 |
| 管理 | `GET /admin/stats`、`GET /admin/tasks`、`POST /admin/tasks/{id}/offline` | 仅管理员 |

## 8. 项目结构

```
CampusHelper/
├── .github/workflows/ci.yml       # CI：后端打包 + 前端 lint/build
├── backend/
│   ├── src/main/java/com/campushelper/
│   │   ├── controller/            # REST 控制器（含 AdminController）
│   │   ├── service/               # 业务服务、缓存预热线、事件监听器
│   │   │   └── event/             # CacheEvictionListener / NotificationListener / PointsListener
│   │   ├── domain/task/           # 状态机、ScorePolicy、领域事件
│   │   ├── mapper/                # MyBatis 注解 Mapper
│   │   ├── interceptor/           # JWT 与角色拦截器
│   │   ├── config/                # Cache / Async / Web / Storage 等配置
│   │   └── storage/               # 本地与 OSS 文件存储
│   ├── src/main/resources/
│   │   ├── db/migration/          # Flyway 迁移 V6–V12
│   │   └── application.yml
│   ├── src/test/java/             # 单元测试与集成测试
│   └── pom.xml
├── frontend/
│   ├── public/images/campus/      # 自托管校园照片
│   ├── src/
│   │   ├── pages/                 # Dashboard / TaskList / TaskDetail / Admin 等
│   │   ├── components/            # 通用组件
│   │   ├── hooks/                 # useApi / useDebouncedValue
│   │   └── services/api.js
│   └── vite.config.js
├── scripts/
│   ├── assets/fetch-campus-images.sh   # 校园图片来源与下载
│   └── seed/                           # 种子数据生成
├── docs/
│   ├── architecture.md            # 架构说明
│   └── plans/                     # 实现计划与设计提案
├── campus_helper.sql              # 初始化种子
├── docker-compose.yml
├── LICENSE
├── README.md
└── README.en.md
```

## 9. 配置

后端配置在 `backend/src/main/resources/application.yml`，常用环境变量：

| 变量 | 默认值 | 说明 |
|------|--------|------|
| `JWT_SECRET_KEY` | 无（必填） | JWT 签名密钥，未设置时启动失败 |
| `MYSQL_USER` / `MYSQL_PASSWORD` | `root` / `123456` | 数据库账号 |
| `REDIS_HOST` / `REDIS_PORT` | `localhost` / `6379` | Redis 地址 |
| `CORS_ALLOWED_ORIGIN` | `http://localhost:5173` | 允许的前端来源 |
| `UPLOAD_DIR` | `uploads` | 本地上传目录，经 `/media/**` 对外提供 |
| `ALIYUN_OSS_ENDPOINT` / `ALIYUN_OSS_ACCESS_KEY_ID` / `ALIYUN_OSS_ACCESS_KEY_SECRET` / `ALIYUN_OSS_BUCKET` | 空 | 配置后启用 OSS 存储，否则使用本地磁盘 |

## 10. 构建、测试与 CI

```bash
# 前端生产构建
cd frontend && npm run build

# 前端代码检查
cd frontend && npm run lint

# 后端打包（跳过测试）
mvn -q -f backend/pom.xml -DskipTests package

# 后端单元测试
mvn -f backend/pom.xml test
```

后端的一部分测试是 `@SpringBootTest` 集成测试（如 `TaskAcceptanceMapperTest`），会连接真实的 MySQL 与 Redis，读取 `campus_helper.sql` 里的种子数据。本地跑全量测试前先执行 `docker compose up -d`；纯单元测试（状态机、服务层、拦截器、存储校验）不依赖外部服务。

CI 在 GitHub Actions 上执行两件事：

- `backend`：JDK 21 + Maven 缓存，`mvn -B clean package -DskipTests`（编译主代码与测试代码并打包）
- `frontend`：Node 22 + npm 缓存，`npm ci` → `npm run lint` → `npm run build`

## 11. 文档

| 文档 | 内容 |
|---|---|
| [docs/README.md](docs/README.md) | 文档索引 |
| [docs/architecture.md](docs/architecture.md) | 架构说明：状态机、并发接单、缓存、索引、权限、异步事件 |
| [docs/plans/](docs/plans/) | 收尾阶段的实现计划与设计提案 |
| [README.en.md](README.en.md) | English README |

## 12. 贡献

1. Fork 本仓库
2. 创建特性分支（`git checkout -b feature/your-feature`）
3. 提交更改并推送
4. 发起 Pull Request

提交前请确认 `npm run lint`、`npm run build` 与 `mvn -f backend/pom.xml -DskipTests package` 均通过（与 CI 一致）。

## 13. 许可证

[MIT](LICENSE) © 2026 CampusHelper Contributors

---

<div align="center">

**CampusHelper** · 软件工程与计算 II · 南京大学

[⬆ 回到顶部](#campushelper---南京大学校园互助平台)

</div>
