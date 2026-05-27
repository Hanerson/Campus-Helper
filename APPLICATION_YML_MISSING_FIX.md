# 🔧 配置文件丢失修复

## ❌ 错误信息

```
org.springframework.beans.factory.BeanCreationException: Error creating bean with name 'aliyunOssUtil'
Caused by: org.springframework.util.PlaceholderResolutionException: 
Could not resolve placeholder 'aliyun.oss.endpoint' in value "${aliyun.oss.endpoint}"
```

## 🔍 问题原因

**`application.yml` 配置文件丢失！**

Spring Boot 启动时无法找到配置文件，导致：
1. 无法读取数据库配置
2. 无法读取阿里云OSS配置
3. 无法读取JWT配置
4. 所有使用 `@Value` 注解的配置项都无法解析

## ✅ 修复内容

### 创建的文件

**文件：** `backend/src/main/resources/application.yml`

**内容：**
```yaml
server:
  port: 8080

mybatis:
  mapper-locations: classpath:mapper/*.xml
  configuration:
    map-underscore-to-camel-case: true

spring:
  servlet:
    multipart:
      max-file-size: 10MB
      max-request-size: 10MB

  application:
    name: campusHelper

  # 数据库配置
  datasource:
    url: jdbc:mysql://localhost:3306/campus_helper?createDatabaseIfNotExist=true&useSSL=false&serverTimezone=Asia/Shanghai&allowPublicKeyRetrieval=true
    username: root
    password: 123456
    driver-class-name: com.mysql.cj.jdbc.Driver
    hikari:
      minimum-idle: 5
      maximum-pool-size: 20
      idle-timeout: 300000
      connection-timeout: 20000

# JWT配置
campushelper:
  jwt:
    admin-secret-key: ${JWT_SECRET_KEY}
    admin-ttl: 7200000
    admin-token-name: Authorization

# 应用配置
app:
  cors:
    allowed-origin: ${CORS_ALLOWED_ORIGIN:http://localhost:5173}

# 阿里云OSS配置
aliyun:
  oss:
    endpoint: oss-cn-shanghai.aliyuncs.com
    accessKeyId: ${ALIYUN_OSS_ACCESS_KEY_ID:}
    accessKeySecret: ${ALIYUN_OSS_ACCESS_KEY_SECRET:}
    bucketName: campus-helper-oss
```

## 📋 配置项说明

### 1. 服务器配置
- `server.port: 8080` - 后端服务端口

### 2. MyBatis配置
- `mapper-locations` - Mapper XML文件位置
- `map-underscore-to-camel-case: true` - 自动转换数据库下划线命名为Java驼峰命名

### 3. 数据库配置
- `url` - MySQL连接地址（数据库名：campus_helper）
- `username` - 数据库用户名（root）
- `password` - 数据库密码（123456）
- `driver-class-name` - MySQL驱动

### 4. 文件上传配置
- `max-file-size: 10MB` - 单个文件最大大小
- `max-request-size: 10MB` - 整个请求最大大小

### 5. JWT配置
- `admin-secret-key` - JWT密钥（可通过环境变量JWT_SECRET_KEY覆盖）
- `admin-ttl: 7200000` - Token有效期（2小时）
- `admin-token-name: Authorization` - Token请求头名称

### 6. CORS配置
- `allowed-origin` - 允许的前端域名（可通过环境变量CORS_ALLOWED_ORIGIN覆盖）

### 7. 阿里云OSS配置
- `endpoint` - OSS服务端点
- `accessKeyId` - 访问密钥ID
- `accessKeySecret` - 访问密钥Secret
- `bucketName` - OSS存储桶名称

##  下一步操作

### 1. 重启后端服务

```bash
cd backend
mvn spring-boot:run
```

### 2. 验证启动成功

检查控制台输出，应该看到类似：
```
Started CampusHelperApplication in X.XXX seconds
```

### 3. 测试功能

- ✅ 访问 http://localhost:8080
- ✅ 测试用户登录/注册
- ✅ 测试任务发布
- ✅ 测试图片上传（OSS功能）
- ✅ 测试接单功能

## ⚠️ 注意事项

### 1. 数据库配置

如果你的数据库密码不是 `123456`，请修改 `application.yml` 中的 `password` 字段。

### 2. 安全建议

**生产环境不应该硬编码敏感信息！** 建议使用：

#### 方式A：环境变量
```yaml
spring:
  datasource:
    password: ${DB_PASSWORD}
```

然后在启动时设置环境变量：
```bash
export DB_PASSWORD=your_secure_password
mvn spring-boot:run
```

#### 方式B：使用 Spring Cloud Config
集中管理配置文件，避免敏感信息泄露。

#### 方式C：使用 Jasypt 加密
加密配置文件中的敏感信息。

### 3. 阿里云OSS密钥安全

当前配置中的OSS密钥是硬编码的，**不建议提交到Git仓库**！

建议：
1. 将 `application.yml` 添加到 `.gitignore`
2. 使用环境变量或配置中心管理密钥
3. 创建 `application-local.yml` 用于本地开发，不提交到Git

## 🔒 安全加固建议

### 创建 .gitignore 规则

在 `backend/.gitignore` 中添加：
```
# 配置文件（包含敏感信息）
src/main/resources/application.yml

# 本地配置文件
src/main/resources/application-*.yml
```

### 使用示例配置文件

创建 `application-example.yml`（可以提交到Git）：
```yaml
# 示例配置 - 请复制为 application.yml 并填写实际值
spring:
  datasource:
    url: jdbc:mysql://localhost:3306/campus_helper
    username: root
    password: YOUR_PASSWORD_HERE

aliyun:
  oss:
    endpoint: YOUR_ENDPOINT
    accessKeyId: YOUR_ACCESS_KEY_ID
    accessKeySecret: YOUR_ACCESS_KEY_SECRET
    bucketName: YOUR_BUCKET_NAME
```

## 📁 相关文件

### 新增的文件
- `backend/src/main/resources/application.yml` - 应用配置文件

### 相关代码
- `AliyunOssUtil.java` - 使用 `@Value` 读取OSS配置
- `JwtProperties.java` - 读取JWT配置
- `CorsConfig.java` - 读取CORS配置
- `CampusHelperApplication.java` - Spring Boot启动类

## ❓ 常见问题

### Q1: 为什么配置文件会丢失？
**A:** 可能是以下原因：
- 误删除
- Git操作失误
- IDE同步问题
- 文件系统错误

### Q2: 如何避免配置文件丢失？
**A:** 建议：
1. 使用Git版本控制
2. 定期备份重要文件
3. 使用配置中心管理配置

### Q3: 数据库连接失败怎么办？
**A:** 检查：
1. MySQL服务是否启动
2. 数据库 `campus_helper` 是否存在
3. 用户名和密码是否正确
4. 端口号是否正确（3306）

### Q4: OSS上传失败怎么办？
**A:** 检查：
1. 阿里云OSS密钥是否正确
2. Bucket是否存在
3. Endpoint是否正确
4. 网络连接是否正常

## 📝 配置验证清单

启动前确认：
- [ ] `application.yml` 文件存在
- [ ] 数据库MySQL服务正在运行
- [ ] 数据库 `campus_helper` 已创建
- [ ] 数据库用户名密码正确
- [ ] 阿里云OSS配置正确（如果使用图片上传功能）
- [ ] 8080端口未被占用

---

**修复完成时间：** 2026-05-26  
**修复类型：** 配置文件重建  
**影响范围：** 全局配置  
**需要重启：** 是
