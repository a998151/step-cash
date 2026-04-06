# StepCash Backend

Node.js + Express + SQLite 后端服务

## 功能特性

- ✅ 用户注册/登录 (JWT 认证)
- ✅ 步数记录 CRUD
- ✅ 体重记录
- ✅ 月度统计
- ✅ 用户设置管理

## 快速开始

### 1. 安装依赖

```bash
cd server
npm install
```

### 2. 配置环境变量

```bash
cp .env.example .env
# 编辑 .env 文件（可选）
```

### 3. 启动开发服务器

```bash
npm run dev
```

服务器将在 http://localhost:3001 启动

## API 文档

### 认证

| 方法 | 路径 | 描述 |
|------|------|------|
| POST | /api/auth/register | 用户注册 |
| POST | /api/auth/login | 用户登录 |
| GET | /api/auth/me | 获取当前用户 |
| POST | /api/auth/refresh | 刷新 Token |

### 记录

| 方法 | 路径 | 描述 |
|------|------|------|
| GET | /api/records | 获取所有记录 |
| GET | /api/records/:date | 获取某日记录 |
| POST | /api/records/steps | 保存步数 |
| POST | /api/records/weight | 保存体重 |
| POST | /api/records | 保存完整记录 |
| GET | /api/records/stats/monthly | 月度统计 |
| GET | /api/records/stats/weight | 体重统计 |

### 设置

| 方法 | 路径 | 描述 |
|------|------|------|
| GET | /api/settings | 获取设置 |
| PATCH | /api/settings | 更新设置 |

## 数据库

使用 SQLite，数据库文件位于 `data/stepcash.db`

### 表结构

**users**
- id: TEXT PRIMARY KEY
- username: TEXT UNIQUE
- password_hash: TEXT
- nickname: TEXT
- target_weight: REAL
- height: REAL
- daily_goal: INTEGER
- basic_threshold: INTEGER
- premium_threshold: INTEGER
- basic_reward: INTEGER
- premium_reward: INTEGER

**daily_records**
- id: TEXT PRIMARY KEY
- user_id: TEXT (foreign key)
- date: TEXT
- steps: INTEGER
- reward: INTEGER
- achieved: BOOLEAN
- level: TEXT
- weight: REAL

## 生产部署

```bash
npm run build
npm start
```

## 环境变量

| 变量名 | 默认值 | 描述 |
|--------|--------|------|
| PORT | 3001 | 服务器端口 |
| JWT_SECRET | - | JWT 密钥 |
| DB_PATH | ./data/stepcash.db | 数据库路径 |
| NODE_ENV | development | 环境模式 |
