const express = require('express');
const connectDB = require('./config/database');
const corsOptions = require('./config/cors');
const { helmetConfig, securityHeaders } = require('./config/security');
const { generalLimiter, authLimiter } = require('./config/rateLimit');
const { requestLogger } = require('./utils/logger');
require('dotenv').config();

const app = express();

// 连接数据库
connectDB();

// 安全中间件
app.use(helmetConfig);
app.use(securityHeaders);

// 速率限制
app.use(generalLimiter);

// CORS
app.use(require('cors')(corsOptions));

// 日志中间件
app.use(requestLogger);

// 解析请求体
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// 路由
app.use('/api/auth', authLimiter, require('./routes/auth'));
app.use('/api/users', require('./routes/users'));
app.use('/api/games', require('./routes/games'));
app.use('/api/achievements', require('./routes/achievements'));

// 健康检查
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
    version: '1.0.0'
  });
});

// 错误处理中间件
app.use(require('./utils/response').serverErrorResponse);

// 404处理
app.use('*', (req, res) => {
  require('./utils/response').notFoundResponse(res);
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 服务器运行在端口 ${PORT}`);
  console.log(`📊 环境: ${process.env.NODE_ENV || 'development'}`);
});