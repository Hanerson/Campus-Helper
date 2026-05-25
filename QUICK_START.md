# CampusHelper 快速启动指南

## 📋 前置要求

- Node.js >= 16.0.0
- Java JDK 17
- MySQL 8.0+
- Maven 3.6+

## 🚀 后端启动

### 1. 配置数据库
```bash
# 登录MySQL
mysql -u root -p

# 创建数据库（会自动创建表）
CREATE DATABASE IF NOT EXISTS campus_helper CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 2. 修改配置文件
编辑 `backend/src/main/resources/application.yml`：
```yaml
spring:
  datasource:
    url: jdbc:mysql://localhost:3306/campus_helper?createDatabaseIfNotExist=true&useSSL=false&serverTimezone=Asia/Shanghai
    username: root        # 修改为你的MySQL用户名
    password: 123456      # 修改为你的MySQL密码
```

### 3. 启动后端
```bash
cd backend
mvn spring-boot:run
```

后端将在 http://localhost:8080 启动

## 🎨 前端启动

### 1. 安装依赖
```bash
cd frontend
npm install
```

### 2. 启动前端
```bash
npm run dev
```

前端将在 http://localhost:5173 启动

## 🧪 测试流程

### 1. 注册账号
1. 访问 http://localhost:5173
2. 自动跳转到登录页
3. 点击"注册"标签
4. 填写信息：
   - 学号：20240001（纯数字）
   - 邮箱：test@nju.edu.cn
   - 密码：test123（至少6位，包含字母和数字）
   - 确认密码：test123
5. 点击"REGISTER"

### 2. 登录系统
1. 切换到"登录"标签
2. 输入学号和密码
3. 点击"SIGN IN"
4. 成功登录后进入Dashboard

### 3. 查看个人资料
1. 在Dashboard点击"个人主页"
2. 查看个人信息
3. 点击"编辑空间名片"修改资料
4. 修改后点击"保存空间修改"

### 4. 浏览任务大厅
1. 在Dashboard点击"任务大厅"
2. 查看模拟的任务列表
3. 使用筛选功能（全部/加急/普通）

## 🔑 环境变量（可选）

### 后端环境变量
```bash
# JWT密钥（生产环境必须设置）
export JWT_SECRET_KEY=your_secure_secret_key_here

# CORS允许的来源
export CORS_ALLOWED_ORIGIN=http://localhost:5173
```

## 📝 API测试

### 使用curl测试登录
```bash
curl -X POST http://localhost:8080/user/login \
  -H "Content-Type: application/json" \
  -d '{"stuID":"20240001","password":"test123"}'
```

### 使用curl测试注册
```bash
curl -X POST http://localhost:8080/user/register \
  -H "Content-Type: application/json" \
  -d '{"stuID":"20240002","password":"test123","email":"test2@nju.edu.cn"}'
```

### 使用curl获取个人资料
```bash
# 先登录获取token，然后：
curl -X GET http://localhost:8080/user/profile/me \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

## ⚠️ 常见问题

### 1. 前端无法连接后端
**问题**: 前端请求失败，显示网络错误

**解决**:
- 确认后端已启动（访问 http://localhost:8080）
- 检查后端CORS配置是否允许 http://localhost:5173
- 检查浏览器控制台是否有CORS错误

### 2. 登录失败
**问题**: 提示"wrong ID or password"

**解决**:
- 确认学号已注册
- 确认密码正确（注意大小写）
- 检查后端日志查看具体错误

### 3. 数据库连接失败
**问题**: 后端启动时报数据库连接错误

**解决**:
- 确认MySQL服务已启动
- 检查application.yml中的数据库配置
- 确认数据库用户有足够权限

### 4. Token失效
**问题**: 操作时突然被踢回登录页

**解决**:
- Token有效期为2小时（7200000毫秒）
- 重新登录即可
- 可在application.yml中调整jwt.admin-ttl

## 📊 项目结构

```
CampusHelper/
├── backend/                    # Spring Boot后端
│   ├── src/main/java/
│   │   └── com/campushelper/
│   │       ├── controller/    # 控制器层
│   │       ├── service/       # 服务层
│   │       ├── mapper/        # 数据访问层
│   │       ├── entity/        # 实体类
│   │       ├── DTO/           # 数据传输对象
│   │       ├── VO/            # 视图对象
│   │       ├── config/        # 配置类
│   │       ├── interceptor/   # 拦截器
│   │       └── common/        # 公共工具
│   └── src/main/resources/
│       └── application.yml    # 配置文件
│
└── frontend/                   # React前端
    ├── src/
    │   ├── pages/             # 页面组件
    │   ├── services/          # API服务
    │   ├── utils/             # 工具函数
    │   ├── router/            # 路由配置
    │   └── components/        # 通用组件
    └── package.json
```

## 🔗 相关文档

- [后端优化总结](../backend/OPTIMIZATION_SUMMARY.md)
- [前端重构总结](FRONTEND_REFACTORING_SUMMARY.md)

## 💡 开发建议

1. **前后端分离开发**: 前端和后端可以独立开发和测试
2. **API优先**: 先定义好API接口，再并行开发前后端
3. **错误处理**: 充分利用全局异常处理器和响应拦截器
4. **代码规范**: 遵循各自的代码规范（Java/Spring Boot 和 React）

## 🎯 下一步

1. 实现任务相关的后端接口
2. 实现排行榜功能
3. 实现消息通知功能
4. 添加更多表单验证
5. 集成UI组件库（antd）
6. 编写单元测试

---

**祝你开发顺利！** 🚀
