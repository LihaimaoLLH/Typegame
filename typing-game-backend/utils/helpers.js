/**
 * 通用工具函数集合
 */

const crypto = require('crypto');

/**
 * 生成随机字符串
 * @param {number} length - 字符串长度
 * @param {string} type - 字符类型：'numeric', 'alpha', 'alphanumeric', 'hex'
 * @returns {string} 随机字符串
 */
const generateRandomString = (length = 8, type = 'alphanumeric') => {
  let chars = '';
  
  switch (type) {
    case 'numeric':
      chars = '0123456789';
      break;
    case 'alpha':
      chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
      break;
    case 'alphanumeric':
      chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
      break;
    case 'hex':
      chars = '0123456789abcdef';
      break;
    default:
      chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  }

  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
};

/**
 * 生成唯一ID
 * @param {string} prefix - ID前缀
 * @returns {string} 唯一ID
 */
const generateUniqueId = (prefix = '') => {
  const timestamp = Date.now().toString(36);
  const randomStr = Math.random().toString(36).substr(2, 9);
  return `${prefix}${timestamp}${randomStr}`;
};

/**
 * 格式化日期
 * @param {Date|string|number} date - 日期
 * @param {string} format - 格式类型
 * @returns {string} 格式化后的日期字符串
 */
const formatDate = (date, format = 'YYYY-MM-DD HH:mm:ss') => {
  const d = new Date(date);
  
  if (isNaN(d.getTime())) {
    return 'Invalid Date';
  }
  
  const pad = (num) => num.toString().padStart(2, '0');
  const pad3 = (num) => num.toString().padStart(3, '0');
  
  const replacements = {
    'YYYY': d.getFullYear(),
    'YY': d.getFullYear().toString().substr(-2),
    'MM': pad(d.getMonth() + 1),
    'DD': pad(d.getDate()),
    'HH': pad(d.getHours()),
    'hh': pad(d.getHours() % 12 || 12),
    'mm': pad(d.getMinutes()),
    'ss': pad(d.getSeconds()),
    'SSS': pad3(d.getMilliseconds()),
    'A': d.getHours() < 12 ? 'AM' : 'PM',
    'a': d.getHours() < 12 ? 'am' : 'pm'
  };

  return format.replace(/YYYY|YY|MM|DD|HH|hh|mm|ss|SSS|A|a/g, (match) => replacements[match]);
};

/**
 * 计算相对时间（如：2小时前）
 * @param {Date} date - 日期
 * @returns {string} 相对时间字符串
 */
const timeAgo = (date) => {
  const now = new Date();
  const past = new Date(date);
  const diffInSeconds = Math.floor((now - past) / 1000);
  
  if (diffInSeconds < 60) {
    return `${diffInSeconds}秒前`;
  }
  
  const diffInMinutes = Math.floor(diffInSeconds / 60);
  if (diffInMinutes < 60) {
    return `${diffInMinutes}分钟前`;
  }
  
  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) {
    return `${diffInHours}小时前`;
  }
  
  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays < 30) {
    return `${diffInDays}天前`;
  }
  
  const diffInMonths = Math.floor(diffInDays / 30);
  if (diffInMonths < 12) {
    return `${diffInMonths}个月前`;
  }
  
  const diffInYears = Math.floor(diffInMonths / 12);
  return `${diffInYears}年前`;
};

/**
 * 计算打字准确率
 * @param {string} original - 原始文本
 * @param {string} typed - 输入的文本
 * @returns {number} 准确率百分比
 */
const calculateAccuracy = (original, typed) => {
  if (!original || !typed) return 0;
  
  const minLength = Math.min(original.length, typed.length);
  let correctChars = 0;
  
  for (let i = 0; i < minLength; i++) {
    if (original[i] === typed[i]) {
      correctChars++;
    }
  }
  
  const accuracy = (correctChars / original.length) * 100;
  return Math.round(accuracy * 100) / 100; // 保留两位小数
};

/**
 * 计算WPM（每分钟字数）
 * @param {number} wordsCount - 单词数量
 * @param {number} timeInSeconds - 时间（秒）
 * @returns {number} WPM值
 */
const calculateWPM = (wordsCount, timeInSeconds) => {
  if (!timeInSeconds || timeInSeconds === 0) return 0;
  const minutes = timeInSeconds / 60;
  const wpm = wordsCount / minutes;
  return Math.round(wpm * 100) / 100; // 保留两位小数
};

/**
 * 计算打字分数
 * @param {number} wpm - 每分钟字数
 * @param {number} accuracy - 准确率
 * @param {string} difficulty - 难度
 * @returns {number} 分数
 */
const calculateScore = (wpm, accuracy, difficulty = 'medium') => {
  const difficultyMultipliers = {
    easy: 1,
    medium: 1.5,
    hard: 2,
    expert: 3
  };
  
  const multiplier = difficultyMultipliers[difficulty] || 1;
  const score = wpm * (accuracy / 100) * multiplier;
  return Math.round(score);
};

/**
 * 验证邮箱格式
 * @param {string} email - 邮箱地址
 * @returns {boolean} 是否有效
 */
const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * 验证用户名格式
 * @param {string} username - 用户名
 * @returns {boolean} 是否有效
 */
const isValidUsername = (username) => {
  const usernameRegex = /^[a-zA-Z0-9_]{3,20}$/;
  return usernameRegex.test(username);
};

/**
 * 验证密码强度
 * @param {string} password - 密码
 * @returns {object} 密码强度信息
 */
const checkPasswordStrength = (password) => {
  const checks = {
    length: password.length >= 8,
    hasLower: /[a-z]/.test(password),
    hasUpper: /[A-Z]/.test(password),
    hasNumber: /\d/.test(password),
    hasSpecial: /[!@#$%^&*(),.?":{}|<>]/.test(password)
  };
  
  const score = Object.values(checks).filter(Boolean).length;
  let strength = 'weak';
  
  if (score >= 4) strength = 'strong';
  else if (score >= 3) strength = 'medium';
  
  return {
    strength,
    score,
    checks
  };
};

/**
 * 深度克隆对象
 * @param {object} obj - 要克隆的对象
 * @returns {object} 克隆后的对象
 */
const deepClone = (obj) => {
  if (obj === null || typeof obj !== 'object') return obj;
  if (obj instanceof Date) return new Date(obj);
  if (obj instanceof Array) return obj.map(item => deepClone(item));
  
  const cloned = {};
  for (const key in obj) {
    if (obj.hasOwnProperty(key)) {
      cloned[key] = deepClone(obj[key]);
    }
  }
  return cloned;
};

/**
 * 对象深度合并
 * @param {object} target - 目标对象
 * @param {object} source - 源对象
 * @returns {object} 合并后的对象
 */
const deepMerge = (target, source) => {
  const output = Object.assign({}, target);
  
  if (isObject(target) && isObject(source)) {
    Object.keys(source).forEach(key => {
      if (isObject(source[key])) {
        if (!(key in target)) {
          Object.assign(output, { [key]: source[key] });
        } else {
          output[key] = deepMerge(target[key], source[key]);
        }
      } else {
        Object.assign(output, { [key]: source[key] });
      }
    });
  }
  
  return output;
};

/**
 * 检查是否为对象
 * @param {*} item - 要检查的值
 * @returns {boolean} 是否为对象
 */
const isObject = (item) => {
  return item && typeof item === 'object' && !Array.isArray(item);
};

/**
 * 防抖函数
 * @param {Function} func - 要防抖的函数
 * @param {number} wait - 等待时间（毫秒）
 * @param {boolean} immediate - 是否立即执行
 * @returns {Function} 防抖后的函数
 */
const debounce = (func, wait, immediate = false) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      timeout = null;
      if (!immediate) func(...args);
    };
    const callNow = immediate && !timeout;
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
    if (callNow) func(...args);
  };
};

/**
 * 节流函数
 * @param {Function} func - 要节流的函数
 * @param {number} limit - 时间限制（毫秒）
 * @returns {Function} 节流后的函数
 */
const throttle = (func, limit) => {
  let inThrottle;
  return function(...args) {
    if (!inThrottle) {
      func.apply(this, args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
};

/**
 * 生成文件大小的人类可读格式
 * @param {number} bytes - 字节数
 * @returns {string} 格式化后的文件大小
 */
const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

/**
 * 生成分页信息
 * @param {number} page - 当前页码
 * @param {number} limit - 每页数量
 * @param {number} total - 总数
 * @returns {object} 分页信息
 */
const generatePagination = (page, limit, total) => {
  const pageNum = Math.max(1, parseInt(page) || 1);
  const limitNum = Math.min(Math.max(1, parseInt(limit) || 10), 100);
  const totalPages = Math.ceil(total / limitNum);
  const hasNext = pageNum < totalPages;
  const hasPrev = pageNum > 1;
  
  return {
    page: pageNum,
    limit: limitNum,
    total,
    totalPages,
    hasNext,
    hasPrev,
    nextPage: hasNext ? pageNum + 1 : null,
    prevPage: hasPrev ? pageNum - 1 : null
  };
};

/**
 * 数组去重
 * @param {Array} array - 要去重的数组
 * @param {string} key - 对象数组的键名（可选）
 * @returns {Array} 去重后的数组
 */
const uniqueArray = (array, key = null) => {
  if (key) {
    const seen = new Set();
    return array.filter(item => {
      const value = item[key];
      if (seen.has(value)) {
        return false;
      }
      seen.add(value);
      return true;
    });
  }
  return [...new Set(array)];
};

/**
 * 数组分组
 * @param {Array} array - 要分组的数组
 * @param {Function} keyGetter - 分组键获取函数
 * @returns {object} 分组后的对象
 */
const groupBy = (array, keyGetter) => {
  return array.reduce((result, item) => {
    const key = keyGetter(item);
    if (!result[key]) {
      result[key] = [];
    }
    result[key].push(item);
    return result;
  }, {});
};

/**
 * 睡眠函数
 * @param {number} ms - 睡眠时间（毫秒）
 * @returns {Promise} Promise对象
 */
const sleep = (ms) => {
  return new Promise(resolve => setTimeout(resolve, ms));
};

/**
 * 生成MD5哈希
 * @param {string} data - 要哈希的数据
 * @returns {string} MD5哈希值
 */
const md5 = (data) => {
  return crypto.createHash('md5').update(data).digest('hex');
};

/**
 * 生成SHA256哈希
 * @param {string} data - 要哈希的数据
 * @returns {string} SHA256哈希值
 */
const sha256 = (data) => {
  return crypto.createHash('sha256').update(data).digest('hex');
};

/**
 * 简单的模板引擎
 * @param {string} template - 模板字符串
 * @param {object} data - 数据对象
 * @returns {string} 渲染后的字符串
 */
const renderTemplate = (template, data) => {
  return template.replace(/\{\{(\w+)\}\}/g, (match, key) => {
    return data[key] !== undefined ? data[key] : match;
  });
};

/**
 * 首字母大写
 * @param {string} str - 字符串
 * @returns {string} 首字母大写的字符串
 */
const capitalize = (str) => {
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
};

/**
 * 驼峰命名转下划线命名
 * @param {string} str - 驼峰命名字符串
 * @returns {string} 下划线命名字符串
 */
const camelToSnake = (str) => {
  return str.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`);
};

/**
 * 下划线命名转驼峰命名
 * @param {string} str - 下划线命名字符串
 * @returns {string} 驼峰命名字符串
 */
const snakeToCamel = (str) => {
  return str.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());
};

module.exports = {
  generateRandomString,
  generateUniqueId,
  formatDate,
  timeAgo,
  calculateAccuracy,
  calculateWPM,
  calculateScore,
  isValidEmail,
  isValidUsername,
  checkPasswordStrength,
  deepClone,
  deepMerge,
  isObject,
  debounce,
  throttle,
  formatFileSize,
  generatePagination,
  uniqueArray,
  groupBy,
  sleep,
  md5,
  sha256,
  renderTemplate,
  capitalize,
  camelToSnake,
  snakeToCamel
};