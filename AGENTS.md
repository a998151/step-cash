# StepCash - AGENTS.md

## 项目概述

**StepCash（步数激励）** 是一款步数记录与收益激励的 Web 应用，采用玻璃拟态（Glassmorphism）设计风格，配合流畅的弹簧动画效果。用户可以记录每日步数、根据步数目标计算收益金额、记录体重，并通过图表和热图可视化展示进度。

本项目界面和文档使用简体中文。

---

## 技术栈

### 前端
- **React 18** - UI 框架，使用 Hooks
- **TypeScript** - 类型安全的开发体验
- **Vite** - 构建工具和开发服务器
- **Tailwind CSS** - 原子化 CSS 样式
- **Framer Motion** - 动画库
- **Recharts** - 数据可视化图表
- **Lucide React** - 图标库
- **date-fns** - 日期处理
- **clsx** - 条件类名管理

### 后端（本地开发）
- **Node.js** - 运行时环境
- **Express** - Web 框架
- **SQLite3** + **sqlite** - 数据库
- **TypeScript** - 类型安全的开发体验
- **bcryptjs** - 密码哈希
- **jsonwebtoken** - JWT 认证
- **cors** - 跨域处理
- **tsx** - 开发环境 TypeScript 执行器

### Vercel 部署架构
- **Vercel Serverless Functions** - 无服务器 API 运行时
- **Vercel Postgres** - 托管 PostgreSQL 数据库
- **@vercel/postgres** - Postgres 客户端 SDK
- **@vercel/node** - Vercel Node.js 运行时类型
- **同域部署** - 前端 `/` 与 API `/api/*` 共享域名

---

## 项目结构

```
step-cash/
├── src/                          # 前端源代码
│   ├── api/
│   │   └── client.ts            # API 客户端，管理认证令牌
│   ├── components/              # 可复用的 React 组件
│   │   ├── AnimatedNumber.tsx
│   │   ├── FloatingShape.tsx
│   │   ├── GlassCard.tsx
│   │   ├── Heatmap.tsx
│   │   ├── MonthlyStatsCard.tsx
│   │   ├── StatCard.tsx
│   │   ├── StepInput.tsx
│   │   ├── TrendChart.tsx
│   │   ├── WeeklyCalendar.tsx
│   │   ├── WeightChart.tsx
│   │   └── WeightInput.tsx
│   ├── hooks/                   # 自定义 React Hooks
│   │   ├── useAuth.tsx          # 认证上下文
│   │   ├── useLocalStorage.ts
│   │   └── useMousePosition.ts
│   ├── pages/                   # 页面级组件
│   │   ├── Dashboard.tsx        # 主仪表盘视图
│   │   ├── Login.tsx            # 认证页面
│   │   ├── Settings.tsx         # 用户设置页面
│   │   └── Statistics.tsx       # 统计视图
│   ├── types/
│   │   └── index.ts             # TypeScript 类型定义
│   ├── utils/
│   │   ├── index.ts             # 工具函数
│   │   └── storage.ts           # 本地存储工具
│   ├── App.tsx                  # 根应用组件
│   ├── index.css                # 全局样式（Tailwind）
│   ├── main.tsx                 # 应用入口文件
│   └── vite-env.d.ts
├── server/                       # 后端源代码
│   ├── src/
│   │   ├── index.ts             # 服务器入口文件
│   │   ├── middleware/
│   │   │   └── auth.ts          # JWT 认证中间件
│   │   ├── models/
│   │   │   ├── record.ts        # 记录数据模型
│   │   │   └── user.ts          # 用户数据模型
│   │   ├── routes/
│   │   │   ├── auth.ts          # 认证路由
│   │   │   ├── records.ts       # 记录增删改查路由
│   │   │   └── settings.ts      # 用户设置路由
│   │   ├── types/
│   │   │   └── index.ts         # 服务端类型定义
│   │   └── utils/
│   │       ├── auth.ts          # 密码和令牌工具
│   │       ├── calculate.ts     # 收益计算逻辑
│   │       └── db.ts            # 数据库初始化
│   ├── data/
│   │   └── stepcash.db          # SQLite 数据库文件
│   ├── dist/                    # 编译后的 JavaScript 输出
│   ├── package.json
│   ├── tsconfig.json
│   └── .env                     # 服务器环境变量
├── public/                       # 静态资源
├── package.json                  # 前端依赖
├── tsconfig.json                 # 前端 TypeScript 配置
├── vite.config.ts               # Vite 配置
├── tailwind.config.js           # Tailwind CSS 配置
├── postcss.config.js            # PostCSS 配置
├── index.html                   # HTML 入口文件
└── start-all.ps1               # 同时启动前后端的 PowerShell 脚本
```

---

## 构建与开发命令

### 前端（项目根目录）
```bash
# 安装依赖
npm install

# 启动开发服务器（端口 5173）
npm run dev

# 生产环境构建
npm run build

# 预览生产构建
npm run preview

# 同时启动前端和后端
npm run dev:all
```

### 后端（server/ 目录）
```bash
cd server

# 安装依赖
npm install

# 启动开发服务器，支持热重载（端口 3001）
npm run dev

# TypeScript 编译为 JavaScript
npm run build

# 启动生产服务器
npm start

# 初始化数据库
npm run db:init
```

### 使用 PowerShell 脚本（Windows）
```powershell
# 同时启动前后端，带颜色输出
.\start-all.ps1
```

---

## 环境配置

### 前端（.env 或 .env.local）
```env
VITE_API_URL=http://localhost:3001/api
```

### 后端（server/.env）
```env
PORT=3001
NODE_ENV=development
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
DB_PATH=./data/stepcash.db
```

**重要提示**：生产环境请修改 `JWT_SECRET`！

---

## 数据库结构

### SQLite（本地开发）
数据库文件位于 `server/data/stepcash.db`

### PostgreSQL（Vercel 部署）
使用 Vercel Postgres，表结构与 SQLite 基本一致，语法略有不同：
- `DATETIME` → `TIMESTAMP`
- `BOOLEAN` 使用原生布尔类型

### users 表
```sql
CREATE TABLE users (
  id TEXT PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  nickname TEXT,
  avatar TEXT,
  target_weight REAL,
  height REAL,
  daily_goal INTEGER DEFAULT 7000,
  basic_threshold INTEGER DEFAULT 7000,
  premium_threshold INTEGER DEFAULT 10000,
  basic_reward INTEGER DEFAULT 20,
  premium_reward INTEGER DEFAULT 50,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
)
```

### daily_records 表
```sql
CREATE TABLE daily_records (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  date TEXT NOT NULL,
  steps INTEGER DEFAULT 0,
  reward INTEGER DEFAULT 0,
  achieved BOOLEAN DEFAULT FALSE,
  level TEXT DEFAULT 'none',
  weight REAL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE(user_id, date)
)
```

---

## API 接口

### 认证相关
- `POST /api/auth/register` - 用户注册
- `POST /api/auth/login` - 用户登录
- `GET /api/auth/me` - 获取当前用户信息（需要认证）
- `POST /api/auth/refresh` - 刷新 JWT 令牌（需要认证）

### 记录相关
- `GET /api/records` - 获取所有记录（支持查询参数：startDate, endDate, limit, offset）
- `GET /api/records/:date` - 获取指定日期的记录
- `POST /api/records/steps` - 保存/更新步数
- `POST /api/records/weight` - 保存/更新体重
- `POST /api/records` - 同时保存步数和体重
- `GET /api/records/stats/monthly?month=YYYY-MM` - 获取月度统计
- `GET /api/records/stats/weight?days=30` - 获取体重统计

### 设置相关
- `GET /api/settings` - 获取用户设置
- `PATCH /api/settings` - 更新用户设置

### 健康检查
- `GET /health` - 服务器健康状态

---

## 代码风格规范

### TypeScript
- 启用严格模式
- 函数参数和返回值优先使用显式类型
- 使用接口（interface）定义对象结构
- 使用类型别名（type alias）定义联合类型和复杂类型

### React 组件
- 使用函数组件和 Hooks
- 使用命名导出（named exports）
- Props 接口建议内联定义或在类型文件中定义
- 使用 `clsx` 处理条件类名
- 使用 Framer Motion 实现弹簧物理动画

### 命名规范
- 组件：大驼峰命名（如 `Dashboard.tsx`）
- Hooks：小驼峰命名，以 `use` 开头（如 `useAuth.tsx`）
- 工具函数：小驼峰命名（如 `calculate.ts`）
- 类型/接口：大驼峰命名（如 `DailyRecord`）
- CSS 类名：短横线连接（kebab-case）用于自定义类

### 样式
- 主要使用 Tailwind CSS 原子类
- 自定义 CSS 放在 `index.css`，用于全局样式和 CSS 变量
- 玻璃拟态效果通过 `.glass` 和 `.glass-dark` 类实现
- 配色方案使用 `:root` 中的 CSS 自定义属性

---

## 测试说明

目前项目未配置自动化测试套件，采用手动测试：

1. **启动后端**：`cd server && npm run dev`
2. **启动前端**：`npm run dev`（在项目根目录）
3. **访问应用**：http://localhost:5173
4. **测试 API**：http://localhost:3001/health

### 手动测试清单
- 用户注册和登录
- 步数记录及收益计算
- 体重记录及 BMI 计算
- 日期选择和历史查看
- 月度统计和热图展示
- 设置更新和数据持久化
- 数据导出功能

---

## 安全注意事项

### 认证
- JWT 令牌存储在 localStorage 中
- 令牌通过 `Authorization` 头部以 `Bearer <token>` 形式发送
- 密码使用 bcryptjs 进行哈希处理
- 令牌未设置显式过期时间（建议添加）

### 跨域（CORS）
- 开发环境：允许 `localhost:5173`
- 生产环境：需在 `server/src/index.ts` 中配置允许的源

### 环境变量
- 切勿提交 `.env` 文件到版本控制
- 生产环境使用强密码作为 JWT_SECRET
- 生产环境数据库路径应使用绝对路径

### 输入验证
- 服务端验证用户名（3-20 字符）和密码（最少 6 字符）
- 所有认证路由使用 `authenticateToken` 中间件
- 建议为认证接口添加速率限制

---

## 开发流程

1. **首次设置**：
   ```bash
   npm install
   cd server && npm install
   cp .env.example .env.local  # 前端
   cp server/.env.example server/.env  # 后端
   ```

2. **日常开发**：
   ```bash
   npm run dev:all  # 或在 Windows 上使用 start-all.ps1
   ```

3. **提交前检查**：
   - 确保 TypeScript 编译无错误
   - 测试前后端变更
   - 检查数据库结构是否最新

---

## 部署说明

### Vercel 部署（推荐）

项目已适配为可在 Vercel 上部署的全栈应用，使用 Vercel Serverless Functions + Vercel Postgres。

#### 项目结构（Vercel 版本）
```
step-cash/
├── api/                          # Vercel Serverless Functions
│   ├── auth/                    # 认证相关 API
│   ├── records/                 # 记录相关 API
│   ├── settings/                # 设置 API
│   └── health.ts                # 健康检查
├── lib/                          # 共享代码（数据库、模型、工具）
├── src/                          # 前端源代码
├── vercel.json                   # Vercel 配置
└── package.json                  # 依赖（包含 @vercel/postgres）
```

#### 部署步骤
1. 在 Vercel Dashboard 中导入项目
2. 创建 Vercel Postgres 数据库（Storage → Create Database）
3. 配置环境变量 `JWT_SECRET`
4. 部署（Postgres 环境变量会自动配置）

详细指南请查看 [VERCEL_DEPLOY.md](./VERCEL_DEPLOY.md)

---

### 前端（静态部署）
- 构建：`npm run build`
- 输出：`dist/` 目录
- 可部署到任何静态托管服务（Vercel、Netlify 等）

### 后端（Node.js）
- 构建：`cd server && npm run build`
- 输出：`server/dist/` 目录
- 启动：`npm start`
- 确保 `data/` 目录可写
- 设置 `NODE_ENV=production`
- 生产环境建议使用 PM2 等进程管理器

### CentOS 服务器部署（PM2 + SQLite）

**部署路径示例：** `/usr/local/step-cash/server`

#### 环境准备
```bash
# 安装 Node.js 18+
curl -fsSL https://rpm.nodesource.com/setup_18.x | sudo bash -
sudo yum install -y nodejs

# 安装 PM2
sudo npm install -g pm2
```

#### 部署步骤
```bash
cd /usr/local/step-cash/server

# 1. 安装依赖
npm install

# 2. 配置环境变量
cp .env.example .env
# 编辑 .env，设置 JWT_SECRET 和绝对路径 DB_PATH

# 3. 创建数据目录
mkdir -p data
chmod 755 data

# 4. 编译
npm run build

# 5. PM2 启动
pm2 start dist/index.js --name stepcash-api
pm2 save
pm2 startup
```

#### 生产环境 .env 配置
```env
PORT=3001
NODE_ENV=production
JWT_SECRET=your-strong-secret-key
DB_PATH=/usr/local/step-cash/server/data/stepcash.db
```

#### 防火墙配置
```bash
sudo firewall-cmd --permanent --add-port=3001/tcp
sudo firewall-cmd --reload
```

#### 常见问题

**跨平台兼容性问题（Windows → Linux）**
- 现象：`invalid ELF header` 错误
- 原因：SQLite3 二进制模块是 Windows 版本
- 解决：删除 `node_modules` 和 `package-lock.json`，重新 `npm install`

**权限问题**
```bash
# tsc 无执行权限
chmod +x node_modules/.bin/tsc
# 或直接使用 npx
npx tsc
```

#### 运维命令
```bash
pm2 status              # 查看状态
pm2 logs stepcash-api   # 查看日志
pm2 restart stepcash-api
pm2 stop stepcash-api
pm2 monit               # 监控面板
```

### 数据库
- SQLite 文件应定期备份
- 结构变更需考虑迁移策略
- 生产环境建议使用绝对路径配置 `DB_PATH`

---

## 核心业务逻辑

### 收益计算
- **基础档**：≥7000 步 = ¥20
- **高级档**：≥10000 步 = ¥50
- 阈值和收益金额可由用户自定义

### 热图颜色
- 🔴 深红色：≥10000 步（高级达标）
- 🟠 橙色：7000-9999 步（基础达标）
- 🟢 浅绿色：3000-6999 步（活跃）
- ⚪ 灰色：<3000 步（低活跃）

### BMI 计算
- 公式：`体重(kg) / (身高(m))²`
- 身高以厘米存储，计算时转换为米

---

## 已知限制

1. 未配置自动化测试套件
2. 无深色模式切换（UI 已准备但未实现）
3. 无 PWA 离线支持
4. 无数据导入功能（仅支持导出）
5. ~~SQLite 可能无法满足高流量生产环境~~（Vercel 版本使用 PostgreSQL 已解决）
6. API 接口未配置速率限制
7. JWT 令牌未设置显式过期时间

## Vercel 部署注意事项

### 冷启动延迟
- Serverless Functions 在长时间未使用后会有冷启动时间
- 首次访问 API 可能会有 1-3 秒的延迟

### 数据库限制
- Vercel Postgres Hobby Plan：256MB 存储，60 小时计算时间/月
- 如需更多资源，需升级到 Pro Plan

### 从 SQLite 迁移
- SQLite 数据不会自动迁移到 Vercel Postgres
- 需要手动导出/导入或使用迁移脚本

---

## 开源协议

MIT License
