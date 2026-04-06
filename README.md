# StepCash - 步数激励应用

一个精美的步数记录与收益激励 Web 应用，采用玻璃拟态设计风格，配合流畅的弹簧动画效果。

![首页演示](./images/001.png)

## ✨ 功能特性

### 核心功能
- **步数记录**: 支持手动输入今日步数，快速添加按钮 (+1000, +2000, +5000)
- **智能收益计算**: 自动根据步数档位计算收益
  - 基础档: ≥7000步 = ¥20
  - 高级档: ≥10000步 = ¥50
- **历史补录**: 支持补录过去7天的步数数据
- **步数修改**: 可随时修改历史记录，收益自动重新计算
- **体重追踪**: 每日体重记录，BMI 计算，变化趋势图表
- **用户系统**: 支持注册/登录，数据云端存储

### 数据可视化
- **月度热力图**: 直观展示整月步数达标情况
  - 🔴 深红: ≥10000步 (高收益日)
  - 🟠 橙黄: 7000-9999步 (基础达标日)
  - 🟢 浅绿: 3000-6999步 (活跃日)
  - ⚪ 灰色: <3000步 (低活跃日)
- **趋势图表**: 近7天步数变化曲线 + 收益累积曲线
- **体重图表**: 30天体重变化趋势，目标线标注
- **统计卡片**: 实时展示今日步数、今日收益、本月累计、连续达标天数

### 用户账户
- **账号系统**: 注册/登录，JWT 认证
- **云端存储**: 数据存储在 SQLite 数据库中
- **数据导出**: 支持 CSV 格式导出
- **个性化设置**: 目标体重、身高(BMI计算)、步数目标、收益档位

## 📸 界面演示

### 首页看板
月度统计、本周日历、体重趋势一目了然：

![首页看板](./images/001.png)

### 记录详情
轻松记录每日步数和体重，追踪健康数据：

![记录详情](./images/002.png)

### 统计页面
详细的月度统计数据和趋势分析：

![统计页面](./images/003.png)

### 设置页面
个性化设置目标和健康参数：

![设置页面](./images/004.png)

## 🎨 设计特点

- **玻璃拟态 (Glassmorphism)**: 半透明磨砂玻璃效果卡片
- **鼠标跟随效果**: 背景光晕跟随鼠标移动
- **弹簧动画**: 所有交互动画采用弹簧物理曲线
- **3D 卡片倾斜**: 鼠标悬停时卡片产生3D倾斜效果
- **浮动装饰元素**: 背景中的动态几何形状

## 🛠 技术栈

### 前端
- **React 18** - UI 框架
- **TypeScript** - 类型安全
- **Tailwind CSS** - 样式系统
- **Framer Motion** - 动画库
- **Recharts** - 图表组件
- **Lucide React** - 图标库
- **date-fns** - 日期处理

### 后端 (本地开发)
- **Node.js** - 运行时
- **Express** - Web 框架
- **SQLite** - 数据库
- **JWT** - 认证
- **bcryptjs** - 密码加密

### Vercel 部署架构
- **Vercel Serverless Functions** - 无服务器 API
- **Vercel Postgres** - 托管 PostgreSQL 数据库
- **同域部署** - 前端和后端共享域名

## 📦 安装与运行

### 1. 安装前端依赖

```bash
# 项目根目录
npm install
```

### 2. 安装后端依赖

```bash
cd server
npm install
```

### 3. 配置环境变量

```bash
# 前端（如果需要修改 API 地址）
cp .env.example .env.local

# 后端
cd server
cp .env.example .env
# 编辑 .env 文件（可选）
```

### 4. 启动服务

**方式一：同时启动前后端**

```bash
# 终端 1 - 启动后端
cd server
npm run dev

# 终端 2 - 启动前端（项目根目录）
npm run dev
```

**方式二：只启动前端（使用本地存储模式）**

```bash
npm run dev
```

访问地址：
- 前端: http://localhost:5173
- 后端 API: http://localhost:3001

## 📱 页面结构

```
登录/注册页 (Login)
├── 登录表单
├── 注册表单
└── 自动跳转（已登录）

首页 (Dashboard)
├── 当前体重卡片（如有记录）
├── 本月统计看板
├── 本周日历（显示每日步数）
├── 选中日期详情（步数+体重）
├── 体重趋势图表
└── 近7天步数趋势

统计页 (Statistics)
├── 月度切换器
├── 月度概览卡片
├── 详细步数热力图
├── 趋势图表
└── 每日明细表格

设置页 (Settings)
├── 每日目标设置
├── 收益档位自定义
├── 健康设置（目标体重、身高）
├── 数据导出
└── 退出登录
```

## 🔌 API 接口

### 认证
- `POST /api/auth/register` - 注册
- `POST /api/auth/login` - 登录
- `GET /api/auth/me` - 获取当前用户

### 记录
- `GET /api/records` - 获取所有记录
- `POST /api/records/steps` - 保存步数
- `POST /api/records/weight` - 保存体重
- `GET /api/records/stats/monthly` - 月度统计
- `GET /api/records/stats/weight` - 体重统计

### 设置
- `GET /api/settings` - 获取设置
- `PATCH /api/settings` - 更新设置

## 💡 使用技巧

1. **快速添加步数**: 点击 +1000、+2000、+5000 按钮快速累加步数
2. **查看历史**: 在日历中点击任意日期查看详情
3. **记录体重**: 点击体重按钮添加每日体重，自动计算 BMI
4. **设置目标**: 在设置中调整目标体重和身高，追踪健康进度

## 🗄 数据库

使用 SQLite，数据库文件位于 `server/data/stepcash.db`

**表结构:**
- `users` - 用户表
- `daily_records` - 每日记录表（步数、体重）

## 📝 开发计划

- [x] 用户注册/登录
- [x] 云端数据存储
- [x] 体重追踪
- [x] BMI 计算
- [ ] 数据导入/导出完整备份
- [ ] PWA 离线支持
- [ ] 深色模式
- [ ] 步数目标提醒
- [ ] 成就系统

## 🚀 部署

### Vercel 一键部署（推荐）

本项目已适配为可在 [Vercel](https://vercel.com) 上零配置部署。

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new)

#### 部署步骤

1. **Fork 或克隆仓库到 GitHub**

2. **在 Vercel Dashboard 中导入项目**
   - 访问 [vercel.com/new](https://vercel.com/new)
   - 导入你的仓库
   - 框架预设选择 "Vite"

3. **创建 Vercel Postgres 数据库**
   - 在项目中点击 "Storage" → "Create Database"
   - 选择 "Postgres" 类型
   - 数据库会自动连接到你的项目

4. **配置环境变量**
   ```
   JWT_SECRET=your-super-secret-jwt-key-change-this
   ```
   
   Postgres 相关的环境变量会自动配置。

5. **部署**
   - 点击 "Deploy"
   - 等待构建完成

详细部署指南请查看 [VERCEL_DEPLOY.md](./VERCEL_DEPLOY.md)

---

### 传统服务器部署（CentOS）

### 后端部署到 CentOS 服务器

#### 1. 服务器环境准备

```bash
# 更新系统
sudo yum update -y

# 安装必要工具
sudo yum install -y git vim wget curl

# 安装 Node.js 18+
curl -fsSL https://rpm.nodesource.com/setup_18.x | sudo bash -
sudo yum install -y nodejs

# 验证安装
node -v
npm -v
```

#### 2. 安装 PM2 进程管理器

```bash
sudo npm install -g pm2
```

#### 3. 上传并部署后端代码

假设将 `server` 目录上传到服务器的 `/usr/local/step-cash/server`：

```bash
cd /usr/local/step-cash/server

# 安装依赖
npm install

# 创建生产环境配置
cp .env.example .env
vim .env
```

**.env 配置示例：**
```env
PORT=3001
NODE_ENV=production
JWT_SECRET=your-super-secret-key-change-this-to-random-string
DB_PATH=/usr/local/step-cash/server/data/stepcash.db
```

#### 4. 创建数据目录

```bash
mkdir -p data
chmod 755 data
```

#### 5. 编译并启动服务

```bash
# 编译 TypeScript
npm run build

# 使用 PM2 启动
pm2 start dist/index.js --name stepcash-api

# 设置开机自启
pm2 save
pm2 startup
```

执行 `pm2 startup` 后，复制输出的命令并执行（类似）：
```bash
sudo env PATH=$PATH:/usr/bin /usr/lib/node_modules/pm2/bin/pm2 startup systemd -u root --hp /root
```

#### 6. 开放防火墙端口

```bash
sudo firewall-cmd --permanent --add-port=3001/tcp
sudo firewall-cmd --reload
```

#### 7. 验证部署

```bash
# 查看服务状态
pm2 status

# 查看日志
pm2 logs stepcash-api

# 测试 API
curl http://localhost:3001/health
```

#### 常见问题处理

**问题1：SQLite3 二进制模块不兼容（invalid ELF header）**

原因：Windows 上安装的 sqlite3 不能在 Linux 上运行

解决：
```bash
# 停止服务
pm2 delete stepcash-api

# 删除旧依赖并重新安装
rm -rf node_modules package-lock.json
npm install

# 重新编译和启动
npm run build
pm2 start dist/index.js --name stepcash-api
```

**问题2：tsc 权限不足**

```bash
chmod +x node_modules/.bin/tsc
# 或使用 npx
npx tsc
```

#### 常用运维命令

```bash
# 重启服务
pm2 restart stepcash-api

# 停止服务
pm2 stop stepcash-api

# 查看实时日志
pm2 logs stepcash-api --lines 100

# 监控面板
pm2 monit
```

#### 配置 Nginx 反向代理（可选）

```bash
sudo yum install -y nginx
sudo systemctl start nginx
sudo systemctl enable nginx
```

创建配置文件 `/etc/nginx/conf.d/stepcash.conf`：

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location /api/ {
        proxy_pass http://localhost:3001/api/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }

    location /health {
        proxy_pass http://localhost:3001/health;
    }
}
```

```bash
sudo nginx -t
sudo systemctl reload nginx
```

## 📄 许可证

MIT License
