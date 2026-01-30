# 人生坐标 (Unfold Life)

一款基于 AI 大模型的 Web 端人生探索工具，通过用户输入的个人信息，智能拆解用户的人生维度，并提供"What If"和"我想要"两大核心功能，帮助用户探索不同人生可能性。

## 功能特点

- **AI 智能拆解**: 从8个维度分析用户的人生状态（职业发展、情感关系、财务状况、健康状态、兴趣爱好、个人成长、社交圈层、生活方式）
- **What If 平行时空**: 修改人生条件，探索不同选择带来的可能性
- **我想要**: 描述愿望，AI 生成实现目标的故事路径
- **游戏化面板**: 采用 RPG 游戏风格的人物面板展示

## 技术栈

### 前端
- React 18 + TypeScript
- Vite (构建工具)
- Tailwind CSS (样式)
- Zustand (状态管理)
- Framer Motion (动画)
- React Router (路由)

### 后端
- Node.js + Express
- TypeScript
- OpenAI API (AI 能力)

## 快速开始

### 环境要求
- Node.js 18+
- npm 或 yarn

### 安装依赖

```bash
# 安装所有依赖
npm run install:all

# 或分别安装
npm install
cd frontend && npm install
cd ../backend && npm install
```

### 配置环境变量

复制后端环境变量示例文件：

```bash
cd backend
cp .env.example .env
```

编辑 `.env` 文件，填入你的 OpenAI API Key：

```
OPENAI_API_KEY=your_openai_api_key_here
OPENAI_BASE_URL=https://api.openai.com/v1
```

**注意**: 如果没有配置 API Key，系统会自动使用 Mock 模式，生成模拟数据用于开发测试。

### 启动开发服务器

```bash
# 在根目录同时启动前后端
npm run dev

# 或分别启动
npm run dev:frontend  # 前端: http://localhost:3000
npm run dev:backend   # 后端: http://localhost:3001
```

### 访问应用

打开浏览器访问 http://localhost:3000

## 项目结构

```
unfold_life/
├── Docs/                    # 文档
│   ├── PRD.md              # 产品需求文档
│   └── 技术架构.md          # 技术架构设计
├── frontend/               # 前端项目
│   ├── src/
│   │   ├── components/     # 组件
│   │   ├── pages/          # 页面
│   │   ├── store/          # 状态管理
│   │   ├── services/       # API 服务
│   │   └── types/          # 类型定义
│   └── ...
├── backend/                # 后端项目
│   ├── src/
│   │   ├── routes/         # 路由
│   │   ├── services/       # 业务服务
│   │   ├── prompts/        # AI 提示词
│   │   └── types/          # 类型定义
│   └── ...
└── package.json
```

## API 接口

### 面板相关
- `POST /api/panels` - 创建面板
- `GET /api/panels/:id` - 获取面板详情
- `PUT /api/panels/:id` - 更新面板
- `DELETE /api/panels/:id` - 删除面板
- `POST /api/panels/:id/regenerate/:dimensionType` - 重新生成维度

### 故事相关
- `POST /api/stories/whatif` - 生成 What If 故事
- `POST /api/stories/wish` - 生成我想要故事
- `GET /api/stories/:id` - 获取故事详情

## 开发说明

- 前端使用 localStorage 持久化数据
- 后端使用内存存储（重启后数据会丢失）
- Mock 模式下无需配置 API Key 即可开发测试

## 许可证

MIT
