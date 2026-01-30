import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

// 必须在导入路由之前加载环境变量，否则 AI 服务初始化时获取不到 env
dotenv.config();

import panelsRouter from './routes/panels.js';
import storiesRouter from './routes/stories.js';

const app = express();
const PORT = process.env.PORT || 3001;

// 中间件
app.use(cors());
app.use(express.json());

// 请求日志
app.use((req, _res, next) => {
  console.log(`${new Date().toISOString()} ${req.method} ${req.path}`);
  next();
});

// 路由
app.use('/api/panels', panelsRouter);
app.use('/api/stories', storiesRouter);

// 健康检查
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// 错误处理
app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('服务器错误:', err);
  res.status(500).json({ error: '服务器内部错误' });
});

// 启动服务器
app.listen(PORT, () => {
  console.log(`
========================================
  人生坐标 - 后端服务启动成功
  
  端口: ${PORT}
  环境: ${process.env.NODE_ENV || 'development'}
  API: http://localhost:${PORT}/api
========================================
  `);
});
