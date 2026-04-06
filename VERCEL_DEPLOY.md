# Vercel 部署指南

## 概述

本项目已适配为可在 Vercel 上部署的全栈应用：
- **前端**: React + Vite (静态部署)
- **后端**: Vercel Serverless Functions
- **数据库**: Vercel Postgres (Serverless Postgres)

## 部署步骤

### 1. 准备工作

#### 安装 Vercel CLI (可选)
```bash
npm i -g vercel
```

#### 安装依赖
```bash
npm install
```

### 2. 创建 Vercel 项目

#### 方式一: 通过 Vercel Dashboard (推荐)
1. 访问 [vercel.com](https://vercel.com) 并登录
2. 点击 "Add New Project"
3. 导入你的 GitHub/GitLab/Bitbucket 仓库
4. 选择项目根目录

#### 方式二: 通过 Vercel CLI
```bash
vercel login
vercel
```

### 3. 配置环境变量

在 Vercel Dashboard 的项目设置中，添加以下环境变量：

```
# JWT 密钥 (必填，生产环境请使用强密码)
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production

# PostgreSQL 连接字符串 (创建 Vercel Postgres 后自动生成)
POSTGRES_URL=postgres://...
POSTGRES_PRISMA_URL=postgres://...
POSTGRES_URL_NON_POOLING=postgres://...
POSTGRES_USER=...
POSTGRES_HOST=...
POSTGRES_PASSWORD=...
POSTGRES_DATABASE=...
```

### 4. 创建 Vercel Postgres 数据库

1. 在 Vercel Dashboard 中，进入你的项目
2. 点击 "Storage" 标签
3. 点击 "Create Database"
4. 选择 "Postgres" → "Create"
5. 连接到你的项目
6. 环境变量会自动添加到项目中

### 5. 部署

#### 自动部署
每次推送到主分支会自动触发部署。

#### 手动部署
```bash
vercel --prod
```

## 项目结构说明

```
step-cash/
├── api/                          # Vercel Serverless Functions
│   ├── auth/
│   │   ├── register.ts          # 用户注册
│   │   ├── login.ts             # 用户登录
│   │   ├── me.ts                # 获取当前用户
│   │   └── refresh.ts           # 刷新 Token
│   ├── records/
│   │   ├── index.ts             # 记录列表/创建
│   │   ├── steps.ts             # 保存步数
│   │   ├── weight.ts            # 保存体重
│   │   ├── [date].ts            # 获取/删除指定日期记录
│   │   └── stats/
│   │       ├── monthly.ts       # 月度统计
│   │       └── weight.ts        # 体重统计
│   ├── settings/
│   │   └── index.ts             # 用户设置
│   └── health.ts                # 健康检查
├── lib/                          # 共享代码
│   ├── db.ts                    # 数据库连接
│   ├── auth.ts                  # 认证工具
│   ├── types.ts                 # TypeScript 类型
│   ├── calculate.ts             # 收益计算
│   ├── models/
│   │   ├── user.ts              # 用户模型
│   │   └── record.ts            # 记录模型
│   └── utils/
│       └── auth-middleware.ts   # 认证中间件
├── src/                          # 前端源代码
├── vercel.json                   # Vercel 配置
└── package.json                  # 依赖配置
```

## API 端点

| 方法 | 路径 | 描述 |
|------|------|------|
| GET | `/api/health` | 健康检查 |
| POST | `/api/auth/register` | 用户注册 |
| POST | `/api/auth/login` | 用户登录 |
| GET | `/api/auth/me` | 获取当前用户 |
| POST | `/api/auth/refresh` | 刷新 Token |
| GET | `/api/records` | 获取记录列表 |
| POST | `/api/records` | 创建/更新记录 |
| POST | `/api/records/steps` | 保存步数 |
| POST | `/api/records/weight` | 保存体重 |
| GET | `/api/records/:date` | 获取指定日期记录 |
| DELETE | `/api/records/:date` | 删除指定日期记录 |
| GET | `/api/records/stats/monthly` | 月度统计 |
| GET | `/api/records/stats/weight` | 体重统计 |
| GET | `/api/settings` | 获取用户设置 |
| PATCH | `/api/settings` | 更新用户设置 |

## 本地开发

### 使用 Vercel CLI (推荐)

```bash
# 启动本地开发服务器，模拟 Vercel 环境
vercel dev
```

### 单独开发前端

```bash
npm run dev
```

注意：此时需要单独启动后端服务，或使用 Vercel CLI 的完整开发环境。

## 注意事项

### 数据库迁移
- 首次部署时，数据库表会自动创建
- 如需手动初始化，可以调用任意 API 端点，会自动执行 `initDatabase()`

### 冷启动
- Serverless Functions 可能会有冷启动延迟
- 可以通过配置 Vercel 的 "Function Regions" 优化

### 免费额度
- Vercel Hobby Plan: 每月 100GB 带宽，1000 分钟构建时间
- Vercel Postgres Hobby Plan: 每月 60 小时计算时间，256MB 存储

## 故障排除

### 数据库连接失败
检查环境变量是否正确设置，特别是 `POSTGRES_URL`。

### API 404 错误
检查 `vercel.json` 的 rewrites 配置是否正确。

### CORS 错误
API 端点已配置 CORS 头，如仍有问题请检查浏览器网络请求。

## 从原架构迁移

如果你之前使用 SQLite 版本，数据需要手动迁移：

1. 导出 SQLite 数据为 JSON
2. 部署新版本到 Vercel
3. 编写迁移脚本将数据导入 Vercel Postgres

或者重新开始，注册用户即可使用新系统。
