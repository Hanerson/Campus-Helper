# CampusHelper - 南京大学校园互助平台

<div align="center">

![Java](https://img.shields.io/badge/Java-17-orange)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-4.0.6-brightgreen)
![React](https://img.shields.io/badge/React-18-blue)
![MySQL](https://img.shields.io/badge/MySQL-8.0-blue)
![License](https://img.shields.io/badge/License-MIT-yellow)

**诚朴雄伟 · 励学敦行 — 展现南大学子的互助风采**

[功能特性](#-功能特性) • [技术栈](#-技术栈) • [快速开始](#-快速开始) • [项目结构](#-项目结构) • [API文档](#-api文档)

</div>

---

## 📖 项目简介

CampusHelper 是一个面向南京大学学生的校园互助平台，旨在构建一个安全、高效、透明的校园任务互助生态系统。通过实名认证和积分激励机制，促进同学之间的互帮互助，营造温暖和谐的校园文化氛围。

### 🎯 核心价值

- **安全可靠**：基于南京大学统一身份认证系统，确保用户真实身份
- **透明公正**：公开的评价体系和积分算法，建立信任机制
- **高效便捷**：智能化的任务匹配和通知系统，提升互助效率
- **激励成长**：完善的积分排行榜，激励学生积极参与互助活动

---

## ✨ 功能特性

### 🔐 用户系统
- ✅ 南京大学邮箱认证注册/登录
- ✅ JWT Token 身份验证
- ✅ 个人资料管理（头像、昵称、院系等）
- ✅ 实时用户状态展示

### 📋 任务管理
- ✅ 任务发布与编辑（支持多图上传）
- ✅ 任务分类浏览（代取快递、打印资料、寻找队友等）
- ✅ 智能搜索与筛选
- ✅ 加急任务标识
- ✅ 任务详情查看与接单

### 🤝 互助流程
- ✅ 一键接单机制
- ✅ 任务状态流转（未接单 → 已接单 → 待确认 → 已完成 → 已评价）
- ✅ 任务完成确认
- ✅ 双向评价体系（发布人评接单人、接单人评发布人）

### ⭐ 评价系统
- ✅ 10分制评分机制
- ✅ 评价内容展示
- ✅ 评价通知推送
- ✅ 动态积分计算：
  - 接单人获得积分：`(任务报酬 × 5 + 是否紧急?30:0) × (评分 - 5) × 10%`
  - 发布人获得积分：评分 ≥ 7 时增加 30 分

### 📊 待办系统
- ✅ 右下角固定待办入口
- ✅ 四类待办分类：
  - 待确认（发布人视角）
  - 进行中（接单人视角）
  - 待评价（发布人评价接单人）
  - 待评价（接单人评价发布人）
- ✅ 实时数量徽章提示

### 🔔 通知中心
- ✅ 评价通知推送
- ✅ 未读通知标记
- ✅ 通知详情查看
- ✅ 一键全部已读

### 🏆 排行榜系统
- ✅ 积分排行榜
- ✅ 完成任务数排行榜
- ✅ 综合得分排行榜（加权算法）
- ✅ TOP3 首页展示
- ✅ 月度排行统计

### 💾 数据存储
- ✅ 阿里云 OSS 图片存储
- ✅ MySQL 数据库持久化
- ✅ Flyway 数据库版本管理

---

## 🛠️ 技术栈

### 后端技术
| 技术 | 版本 | 说明 |
|------|------|------|
| Java | 17 | 开发语言 |
| Spring Boot | 4.0.6 | 核心框架 |
| MyBatis | Latest | ORM 框架 |
| MySQL | 8.0 | 关系型数据库 |
| Flyway | Latest | 数据库迁移工具 |
| JWT | Latest | 身份认证 |
| Lombok | Latest | 代码简化 |
| Aliyun OSS SDK | Latest | 对象存储 |

### 前端技术
| 技术 | 版本 | 说明 |
|------|------|------|
| React | 18.x | UI 框架 |
| Vite | 5.x | 构建工具 |
| React Router | 6.x | 路由管理 |
| Axios | Latest | HTTP 客户端 |
| Lucide React | Latest | 图标库 |
| Tailwind CSS | 3.x | 样式框架 |

### 开发工具
- **IDE**: IntelliJ IDEA / VS Code
- **API 测试**: Postman / Swagger
- **版本控制**: Git
- **包管理**: Maven (后端) / npm (前端)

---

## 🚀 快速开始

### 前置要求

- JDK 17+
- Node.js 18+
- MySQL 8.0+
- Maven 3.6+

### 1️⃣ 克隆项目

```bash
git clone https://gitlab.example.com/campushelper.git
cd CampusHelper
```

### 2️⃣ 数据库配置

#### 方式一：使用 SQL 文件初始化（推荐）

项目根目录提供了完整的数据库脚本 `campus_helper.sql`，可以直接导入：

```bash
# 使用 MySQL 命令行导入
mysql -u root -p < campus_helper.sql
```

或者在 MySQL 客户端中执行：

```sql
source /path/to/CampusHelper/campus_helper.sql;
```

#### 方式二：手动创建数据库

如果你希望手动创建数据库并让 Flyway 自动迁移，可以执行：

```sql
CREATE DATABASE campus_helper CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

修改后端配置文件 `backend/src/main/resources/application.yml`：

```yaml
spring:
  datasource:
    url: jdbc:mysql://localhost:3306/campus_helper?createDatabaseIfNotExist=true&useSSL=false&serverTimezone=Asia/Shanghai&allowPublicKeyRetrieval=true
    username: root
    password: your_password
```

### 3️⃣ 启动后端服务

```bash
cd backend
mvn clean install
mvn spring-boot:run
```

后端服务将在 `http://localhost:8080` 启动，Flyway 会自动执行数据库迁移脚本。

### 4️⃣ 启动前端服务

```bash
cd frontend
npm install
npm run dev
```

前端服务将在 `http://localhost:5173` 启动。

### 5️⃣ 访问应用

打开浏览器访问 `http://localhost:5173`，使用南京大学邮箱注册并登录即可开始使用。

---

## 📁 项目结构

```
CampusHelper/
├── backend/                          # 后端项目
│   ├── src/main/java/com/campushelper/
│   │   ├── controller/               # REST API 控制器
│   │   │   ├── UserController.java
│   │   │   ├── UserProfileController.java
│   │   │   ├── TaskPublisherController.java
│   │   │   ├── TaskAccepterController.java
│   │   │   ├── TaskCompletionController.java
│   │   │   ├── TaskRatingController.java
│   │   │   └── NotificationController.java
│   │   ├── service/                  # 业务逻辑层
│   │   │   ├── UserService.java
│   │   │   ├── UserProfileService.java
│   │   │   ├── TaskPublisherService.java
│   │   │   ├── TaskAccepterService.java
│   │   │   ├── TaskCompletionService.java
│   │   │   ├── TaskRatingService.java
│   │   │   └── NotificationService.java
│   │   ├── mapper/                   # MyBatis Mapper 接口
│   │   │   ├── UserMapper.java
│   │   │   ├── UserProfileMapper.java
│   │   │   ├── TaskPublisherMapper.java
│   │   │   ├── TaskAccepterMapper.java
│   │   │   ├── TaskAcceptanceMapper.java
│   │   │   ├── TaskRatingMapper.java
│   │   │   └── NotificationMapper.java
│   │   ├── entity/                   # 实体类
│   │   │   ├── User.java
│   │   │   ├── UserProfile.java
│   │   │   ├── Task.java
│   │   │   ├── TaskAcceptance.java
│   │   │   ├── TaskRating.java
│   │   │   └── Notification.java
│   │   ├── DTO/                      # 数据传输对象
│   │   ├── VO/                       # 视图对象
│   │   ├── common/                   # 通用组件
│   │   │   ├── constants/            # 常量定义
│   │   │   ├── utils/                # 工具类
│   │   │   └── UserContext.java      # ThreadLocal 用户上下文
│   │   ├── config/                   # 配置类
│   │   │   ├── CorsConfig.java
│   │   │   ├── JwtProperties.java
│   │   │   ├── WebConfig.java
│   │   │   └── GlobalExceptionHandler.java
│   │   ├── interceptor/              # 拦截器
│   │   │   └── JwtTokenAdminInterceptor.java
│   │   └── CampusHelperApplication.java
│   ├── src/main/resources/
│   │   ├── db/migration/             # Flyway 迁移脚本
│   │   │   ├── V1__init_schema.sql
│   │   │   ├── V2__add_task_table.sql
│   │   │   ├── V3__add_task_acceptance.sql
│   │   │   ├── V4__add_rating_system.sql
│   │   │   ├── V5__create_notification_table.sql
│   │   │   └── V6__optimize_rating_table.sql
│   │   └── application.yml           # 应用配置
│   └── pom.xml
│
├── frontend/                         # 前端项目
│   ├── src/
│   │   ├── components/               # React 组件
│   │   │   ├── ProtectedRoute.jsx    # 路由守卫
│   │   │   ├── TodoList.jsx          # 待办列表组件
│   │   │   ├── RatingModal.jsx       # 评价弹窗
│   │   │   ├── RatingDetailModal.jsx # 评价详情弹窗
│   │   │   ├── PageHeader.jsx        # 页面头部
│   │   │   └── UserStatusBar.jsx     # 用户状态栏
│   │   ├── pages/                    # 页面组件
│   │   │   ├── UserAuth.jsx          # 登录/注册页
│   │   │   ├── Dashboard.jsx         # 主页
│   │   │   ├── TaskList.jsx          # 任务大厅
│   │   │   ├── TaskDetail.jsx        # 任务详情
│   │   │   ├── TaskPublisher.jsx     # 发布任务
│   │   │   ├── Profile.jsx           # 个人中心
│   │   │   └── MonthlyRank.jsx       # 月度排行榜
│   │   ├── services/                 # API 服务
│   │   │   └── api.js
│   │   ├── utils/                    # 工具函数
│   │   │   └── request.js            # Axios 封装
│   │   ├── constants/                # 常量
│   │   ├── App.jsx                   # 应用入口
│   │   ├── main.jsx                  # 渲染入口
│   │   └── index.css                 # 全局样式
│   ├── public/
│   │   └── favicon.svg
│   ├── package.json
│   └── vite.config.js
│
└── docs/                             # 项目文档
    ├── P0/                           # 初始阶段文档
    └── P1/                           # 需求分析文档
```

---

## 📡 API 文档

### 认证接口

| 方法 | 路径 | 说明 | 认证 |
|------|------|------|------|
| POST | `/api/user/register` | 用户注册 | ❌ |
| POST | `/api/user/login` | 用户登录 | ❌ |

### 用户资料接口

| 方法 | 路径 | 说明 | 认证 |
|------|------|------|------|
| GET | `/api/user/profile/me` | 获取当前用户资料 | ✅ |
| PUT | `/api/user/profile/update` | 更新用户资料 | ✅ |
| POST | `/api/user/profile/upload-avatar` | 上传头像 | ✅ |

### 任务接口

| 方法 | 路径 | 说明 | 认证 |
|------|------|------|------|
| GET | `/api/task/accepter/list` | 获取任务列表（分页） | ✅ |
| GET | `/api/task/accepter/{id}` | 获取任务详情 | ✅ |
| POST | `/api/task/accepter/accept-task/{id}` | 接受任务 | ✅ |
| GET | `/api/task/accepter/urgent` | 获取加急任务 | ✅ |
| GET | `/api/task/accepter/category/{category}` | 按分类获取任务 | ✅ |
| GET | `/api/task/accepter/search` | 搜索任务 | ✅ |
| POST | `/api/task/publisher/publish` | 发布任务 | ✅ |
| GET | `/api/task/publisher/my-tasks` | 获取我发布的任务 | ✅ |
| PUT | `/api/task/publisher/update/{id}` | 更新任务 | ✅ |
| DELETE | `/api/task/publisher/delete/{id}` | 删除任务 | ✅ |
| POST | `/api/task/publisher/upload-images` | 批量上传图片 | ✅ |

### 任务完成接口

| 方法 | 路径 | 说明 | 认证 |
|------|------|------|------|
| GET | `/api/task/completion/todo-list` | 获取待办列表 | ✅ |
| POST | `/api/task/completion/confirm/{id}` | 确认任务完成 | ✅ |
| POST | `/api/task/completion/mark-completed/{id}` | 标记任务为待确认 | ✅ |

### 评价接口

| 方法 | 路径 | 说明 | 认证 |
|------|------|------|------|
| POST | `/api/task/rating/rate-accepter/{id}` | 发布人评价接单人 | ✅ |
| POST | `/api/task/rating/rate-publisher/{id}` | 接单人评价发布人 | ✅ |

### 通知接口

| 方法 | 路径 | 说明 | 认证 |
|------|------|------|------|
| GET | `/api/notifications/unread-count` | 获取未读通知数量 | ✅ |
| GET | `/api/notifications` | 获取通知列表 | ✅ |
| PUT | `/api/notifications/{id}/read` | 标记通知为已读 | ✅ |
| PUT | `/api/notifications/read-all` | 全部标记为已读 | ✅ |

### 排行榜接口

| 方法 | 路径 | 说明 | 认证 |
|------|------|------|------|
| GET | `/api/leaderboard/list` | 获取排行榜数据 | ✅ |
| GET | `/api/leaderboard/top3` | 获取首页TOP3 | ✅ |

---

## 🗄️ 数据库设计

### 核心表结构

#### user (用户表)
```sql
- stuID (VARCHAR, PK): 学号
- email (VARCHAR): 邮箱
- password (VARCHAR): 密码（BCrypt加密）
- role (VARCHAR): 角色
```

#### user_profile (用户资料表)
```sql
- id (BIGINT, PK): 主键
- stu_id (VARCHAR, FK): 学号
- nickname (VARCHAR): 昵称
- avatar_url (VARCHAR): 头像URL
- campus (VARCHAR): 校区
- department (VARCHAR): 院系
- bio (TEXT): 个人简介
- contact_wex (VARCHAR): 联系方式
- score (INT): 积分
- tasks_completed (INT): 完成任务数
```

#### task (任务表)
```sql
- id (BIGINT, PK): 主键
- publisher_stuID (VARCHAR, FK): 发布人学号
- accepter_stuID (VARCHAR, FK): 接单人学号
- title (VARCHAR): 标题
- description (TEXT): 描述
- category (VARCHAR): 分类
- location (VARCHAR): 地点
- price (VARCHAR): 报酬
- is_urgent (TINYINT): 是否加急
- completion_status (TINYINT): 完成状态 (0-4)
- start_time (DATETIME): 开始时间
- end_time (DATETIME): 结束时间
- images (TEXT): 图片URL数组（JSON）
- created_at (DATETIME): 创建时间
```

#### task_acceptance (接单记录表)
```sql
- id (BIGINT, PK): 主键
- task_id (BIGINT, FK): 任务ID
- accepter_stu_id (VARCHAR, FK): 接单人学号
- status (TINYINT): 状态 (0-3)
- accepted_at (DATETIME): 接单时间
- completed_at (DATETIME): 完成时间
```

#### task_rating (评价表)
```sql
- id (BIGINT UNSIGNED, PK): 主键
- task_id (BIGINT, FK): 任务ID
- rater_stu_id (VARCHAR, FK): 评价人学号
- ratee_stu_id (VARCHAR, FK): 被评价人学号
- rater_role (VARCHAR): 评价人角色 ('publisher' 或 'accepter')
- rating (INT): 评分 (1-10)
- comment (TEXT): 评价内容
- created_at (TIMESTAMP): 评价时间
- UNIQUE KEY: (task_id, rater_stu_id)
```

#### notification (通知表)
```sql
- id (BIGINT UNSIGNED, PK): 主键
- receiver_stu_id (VARCHAR, FK): 接收人学号
- sender_stu_id (VARCHAR, FK): 发送人学号
- type (VARCHAR): 通知类型
- title (VARCHAR): 标题
- content (TEXT): 内容
- related_id (BIGINT): 关联ID
- is_read (TINYINT): 是否已读
- created_at (TIMESTAMP): 创建时间
```

---

## 🔒 安全机制

### JWT 认证
- 采用 Bearer Token 方式传递
- Token 有效期：2小时
- 自动刷新机制
- 请求拦截器统一注入

### 密码安全
- BCrypt 加密存储
- 盐值自动生成
- 防止彩虹表攻击

### CORS 配置
- 跨域资源共享控制
- 允许指定域名访问
- 生产环境需调整配置

### 输入验证
- 前后端双重验证
- SQL 注入防护（MyBatis 预编译）
- XSS 攻击防护

---

## 🧪 测试

### 后端测试
```bash
cd backend
mvn test
```

### 前端测试
```bash
cd frontend
npm run test
```

---

## 📦 部署

### 后端部署

#### Docker 部署
```dockerfile
FROM openjdk:17-jdk-slim
WORKDIR /app
COPY target/*.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
```

#### 生产环境配置
修改 `application.yml`：
```yaml
server:
  port: 8080
  
spring:
  datasource:
    url: jdbc:mysql://your-db-host:3306/campus_helper
    username: ${DB_USERNAME}
    password: ${DB_PASSWORD}
    
campushelper:
  jwt:
    admin-secret-key: ${JWT_SECRET_KEY}
```

### 前端部署

#### 构建生产版本
```bash
cd frontend
npm run build
```

生成的静态文件在 `frontend/dist` 目录，可部署到 Nginx 或其他静态服务器。

#### Nginx 配置示例
```nginx
server {
    listen 80;
    server_name your-domain.com;
    
    root /var/www/campushelper;
    index index.html;
    
    location / {
        try_files $uri $uri/ /index.html;
    }
    
    location /api {
        proxy_pass http://localhost:8080;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

---

## 🤝 贡献指南

欢迎贡献代码！请遵循以下步骤：

1. Fork 本仓库
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启 Pull Request

### 代码规范
- 遵循 Java 代码规范（后端）
- 遵循 ESLint 规范（前端）
- 编写清晰的注释
- 保持代码风格一致


---

## 👥 团队信息

**开发团队**: Gemini 
**项目名称**: CampusHelper  
**课程**: 软件工程与计算 II  
**指导教师**: 67

---

## 📞 联系方式

如有问题或建议，请联系：
- 📧 Email: campushelper@nju.edu.cn
- 🐛 Issues: [GitLab Issues](https://gitlab.example.com/campushelper/issues)

---

<div align="center">


[⬆ 回到顶部](#campushelper---南京大学校园互助平台)

</div>
