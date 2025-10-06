/**
 * 日志工具
 */

const fs = require('fs');
const path = require('path');
const { formatDate } = require('./helpers');

// 确保日志目录存在
const logDir = path.join(__dirname, '../logs');
if (!fs.existsSync(logDir)) {
  fs.mkdirSync(logDir, { recursive: true });
}

// 日志级别
const LOG_LEVELS = {
  ERROR: 0,
  WARN: 1,
  INFO: 2,
  DEBUG: 3
};

// 当前日志级别
const CURRENT_LEVEL = process.env.LOG_LEVEL ? 
  LOG_LEVELS[process.env.LOG_LEVEL.toUpperCase()] : 
  LOG_LEVELS.INFO;

/**
 * 获取当前时间戳
 * @returns {string} 格式化的时间戳
 */
const getTimestamp = () => {
  return formatDate(new Date(), 'YYYY-MM-DD HH:mm:ss.SSS');
};

/**
 * 写入日志文件
 * @param {string} level - 日志级别
 * @param {string} message - 日志消息
 * @param {object} meta - 元数据
 */
const writeLog = (level, message, meta = {}) => {
  if (LOG_LEVELS[level.toUpperCase()] > CURRENT_LEVEL) {
    return;
  }

  const timestamp = getTimestamp();
  const logEntry = {
    timestamp,
    level: level.toUpperCase(),
    message,
    ...meta
  };

  const logString = JSON.stringify(logEntry) + '\n';
  
  try {
    // 根据日志级别写入不同文件
    const logFile = path.join(logDir, `${level}.log`);
    
    fs.appendFileSync(logFile, logString);
    
    // 同时写入综合日志文件
    const combinedLogFile = path.join(logDir, 'combined.log');
    fs.appendFileSync(combinedLogFile, logString);
    
  } catch (error) {
    console.error('写入日志文件失败:', error);
  }

  // 同时在控制台输出
  outputToConsole(level, message, meta, timestamp);
};

/**
 * 控制台输出
 * @param {string} level - 日志级别
 * @param {string} message - 日志消息
 * @param {object} meta - 元数据
 * @param {string} timestamp - 时间戳
 */
const outputToConsole = (level, message, meta, timestamp) => {
  if (process.env.NODE_ENV === 'test') return;

  const colors = {
    error: '\x1b[31m', // 红色
    warn: '\x1b[33m',  // 黄色
    info: '\x1b[36m',  // 青色
    debug: '\x1b[35m', // 紫色
    reset: '\x1b[0m'   // 重置
  };

  const color = colors[level] || colors.reset;
  const levelStr = level.toUpperCase().padEnd(5);
  
  let consoleMessage = `${color}[${timestamp}] ${levelStr}: ${message}${colors.reset}`;
  
  if (Object.keys(meta).length > 0) {
    consoleMessage += ` ${JSON.stringify(meta)}`;
  }

  if (level === 'error') {
    console.error(consoleMessage);
  } else if (level === 'warn') {
    console.warn(consoleMessage);
  } else {
    console.log(consoleMessage);
  }
};

/**
 * 信息日志
 * @param {string} message - 日志消息
 * @param {object} meta - 元数据
 */
const info = (message, meta = {}) => {
  writeLog('info', message, meta);
};

/**
 * 警告日志
 * @param {string} message - 日志消息
 * @param {object} meta - 元数据
 */
const warn = (message, meta = {}) => {
  writeLog('warn', message, meta);
};

/**
 * 错误日志
 * @param {string} message - 日志消息
 * @param {object} meta - 元数据
 */
const error = (message, meta = {}) => {
  writeLog('error', message, meta);
};

/**
 * 调试日志
 * @param {string} message - 日志消息
 * @param {object} meta - 元数据
 */
const debug = (message, meta = {}) => {
  writeLog('debug', message, meta);
};

/**
 * 请求日志中间件
 */
const requestLogger = (req, res, next) => {
  const start = Date.now();
  
  // 记录请求开始
  debug('收到请求', {
    method: req.method,
    url: req.url,
    ip: req.ip,
    userAgent: req.get('User-Agent')
  });

  res.on('finish', () => {
    const duration = Date.now() - start;
    const logMeta = {
      method: req.method,
      url: req.url,
      status: res.statusCode,
      duration: `${duration}ms`,
      ip: req.ip,
      userAgent: req.get('User-Agent'),
      contentLength: res.get('Content-Length') || '0'
    };

    if (res.statusCode >= 500) {
      error(`HTTP ${req.method} ${req.url}`, logMeta);
    } else if (res.statusCode >= 400) {
      warn(`HTTP ${req.method} ${req.url}`, logMeta);
    } else {
      info(`HTTP ${req.method} ${req.url}`, logMeta);
    }
  });

  next();
};

/**
 * 数据库操作日志
 * @param {string} operation - 操作类型
 * @param {string} collection - 集合名称
 * @param {object} query - 查询条件
 * @param {number} duration - 执行时间
 * @param {string} result - 执行结果
 */
const dbLogger = (operation, collection, query, duration, result = 'success') => {
  debug(`数据库操作: ${operation}`, {
    collection,
    query: JSON.stringify(query),
    duration: `${duration}ms`,
    result
  });
};

/**
 * 性能监控日志
 * @param {string} name - 监控名称
 * @param {number} startTime - 开始时间
 * @param {object} meta - 元数据
 */
const performanceLogger = (name, startTime, meta = {}) => {
  const duration = Date.now() - startTime;
  info(`性能监控: ${name}`, {
    ...meta,
    duration: `${duration}ms`
  });
};

/**
 * 安全日志
 * @param {string} event - 安全事件
 * @param {object} details - 事件详情
 */
const securityLogger = (event, details = {}) => {
  warn(`安全事件: ${event}`, details);
};

/**
 * 业务日志
 * @param {string} module - 模块名称
 * @param {string} action - 操作名称
 * @param {object} data - 业务数据
 */
const businessLogger = (module, action, data = {}) => {
  info(`业务日志: ${module}.${action}`, data);
};

/**
 * 清理旧日志文件
 * @param {number} days - 保留天数
 */
const cleanupOldLogs = (days = 7) => {
  const cutoffTime = Date.now() - (days * 24 * 60 * 60 * 1000);
  
  try {
    const files = fs.readdirSync(logDir);
    
    files.forEach(file => {
      if (file.endsWith('.log')) {
        const filePath = path.join(logDir, file);
        const stats = fs.statSync(filePath);
        
        if (stats.mtimeMs < cutoffTime) {
          fs.unlinkSync(filePath);
          info(`删除旧日志文件: ${file}`);
        }
      }
    });
  } catch (error) {
    error('清理旧日志文件失败', { error: error.message });
  }
};

module.exports = {
  info,
  warn,
  error,
  debug,
  requestLogger,
  dbLogger,
  performanceLogger,
  securityLogger,
  businessLogger,
  cleanupOldLogs,
  LOG_LEVELS
};