/**
 * 数据验证工具
 */

const { validationResult } = require('express-validator');
const response = require('./response');
const helpers = require('./helpers');

/**
 * 处理验证错误
 * @param {*} req - Express请求对象
 * @param {*} res - Express响应对象
 * @param {*} next - Express下一步函数
 */
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    const errorMessages = errors.array().map(error => ({
      field: error.param,
      message: error.msg,
      value: error.value,
      location: error.location
    }));
    
    return response.validationErrorResponse(res, errorMessages);
  }
  
  next();
};

/**
 * 验证对象ID格式
 * @param {string} id - MongoDB ObjectId
 * @returns {boolean} 是否有效
 */
const isValidObjectId = (id) => {
  return /^[0-9a-fA-F]{24}$/.test(id);
};

/**
 * 验证游戏难度
 * @param {string} difficulty - 难度级别
 * @returns {boolean} 是否有效
 */
const isValidDifficulty = (difficulty) => {
  const validDifficulties = ['easy', 'medium', 'hard', 'expert'];
  return validDifficulties.includes(difficulty);
};

/**
 * 验证分数范围
 * @param {number} score - 分数
 * @param {number} min - 最小值
 * @param {number} max - 最大值
 * @returns {boolean} 是否在有效范围内
 */
const isValidScore = (score, min = 0, max = 100000) => {
  return Number.isInteger(score) && score >= min && score <= max;
};

/**
 * 验证WPM范围
 * @param {number} wpm - 每分钟字数
 * @returns {boolean} 是否在有效范围内
 */
const isValidWPM = (wpm) => {
  return typeof wpm === 'number' && wpm >= 0 && wpm <= 1000;
};

/**
 * 验证准确率范围
 * @param {number} accuracy - 准确率
 * @returns {boolean} 是否在有效范围内
 */
const isValidAccuracy = (accuracy) => {
  return typeof accuracy === 'number' && accuracy >= 0 && accuracy <= 100;
};

/**
 * 验证游戏时长
 * @param {number} duration - 游戏时长（秒）
 * @returns {boolean} 是否在有效范围内
 */
const isValidDuration = (duration) => {
  return typeof duration === 'number' && duration > 0 && duration <= 3600; // 最长1小时
};

/**
 * 清理用户输入
 * @param {string} input - 用户输入
 * @param {object} options - 选项
 * @returns {string} 清理后的输入
 */
const sanitizeInput = (input, options = {}) => {
  if (typeof input !== 'string') return input;
  
  const {
    maxLength = 1000,
    allowHtml = false,
    trim = true
  } = options;
  
  let sanitized = input;
  
  if (trim) {
    sanitized = sanitized.trim();
  }
  
  if (!allowHtml) {
    sanitized = sanitized
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#x27;')
      .replace(/\//g, '&#x2F;');
  }
  
  if (maxLength > 0) {
    sanitized = sanitized.substring(0, maxLength);
  }
  
  return sanitized;
};

/**
 * 验证分页参数
 * @param {number} page - 页码
 * @param {number} limit - 每页数量
 * @returns {object} 验证后的分页参数
 */
const validatePagination = (page = 1, limit = 10) => {
  const pageNum = Math.max(1, parseInt(page) || 1);
  const limitNum = Math.min(Math.max(1, parseInt(limit) || 10), 200); // 最大200条
  
  return {
    page: pageNum,
    limit: limitNum,
    skip: (pageNum - 1) * limitNum
  };
};

/**
 * 验证排序参数
 * @param {string} sort - 排序字段
 * @param {string} order - 排序方向
 * @param {Array} allowedFields - 允许的排序字段
 * @returns {object} 验证后的排序参数
 */
const validateSort = (sort = 'createdAt', order = 'desc', allowedFields = ['createdAt', 'updatedAt']) => {
  const sortField = allowedFields.includes(sort) ? sort : 'createdAt';
  const sortOrder = order.toLowerCase() === 'asc' ? 1 : -1;
  
  return {
    [sortField]: sortOrder
  };
};

/**
 * 验证搜索查询
 * @param {string} query - 搜索查询
 * @returns {object} 搜索条件
 */
const validateSearchQuery = (query) => {
  if (!query || typeof query !== 'string') {
    return {};
  }
  
  const sanitizedQuery = sanitizeInput(query, { maxLength: 100, allowHtml: false });
  
  return {
    $or: [
      { username: { $regex: sanitizedQuery, $options: 'i' } },
      { email: { $regex: sanitizedQuery, $options: 'i' } }
    ]
  };
};

/**
 * 验证日期范围
 * @param {string} startDate - 开始日期
 * @param {string} endDate - 结束日期
 * @returns {object} 验证后的日期范围
 */
const validateDateRange = (startDate, endDate) => {
  const range = {};
  
  if (startDate) {
    const start = new Date(startDate);
    if (!isNaN(start.getTime())) {
      range.$gte = start;
    }
  }
  
  if (endDate) {
    const end = new Date(endDate);
    if (!isNaN(end.getTime())) {
      range.$lte = end;
    }
  }
  
  return Object.keys(range).length > 0 ? range : null;
};

/**
 * 验证游戏统计数据
 * @param {object} stats - 游戏统计数据
 * @returns {object} 验证结果
 */
const validateGameStats = (stats) => {
  const errors = [];
  
  if (!helpers.isValidDifficulty(stats.difficulty)) {
    errors.push('无效的难度级别');
  }
  
  if (!helpers.isValidScore(stats.score)) {
    errors.push('分数必须在0-100000之间');
  }
  
  if (!helpers.isValidWPM(stats.wpm)) {
    errors.push('WPM必须在0-1000之间');
  }
  
  if (!helpers.isValidAccuracy(stats.accuracy)) {
    errors.push('准确率必须在0-100之间');
  }
  
  if (!helpers.isValidDuration(stats.duration)) {
    errors.push('游戏时长必须在1-3600秒之间');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
};

module.exports = {
  handleValidationErrors,
  isValidObjectId,
  isValidDifficulty,
  isValidScore,
  isValidWPM,
  isValidAccuracy,
  isValidDuration,
  sanitizeInput,
  validatePagination,
  validateSort,
  validateSearchQuery,
  validateDateRange,
  validateGameStats
};