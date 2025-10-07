/**
 * 简单的内存缓存工具
 */

const logger = require('./logger');

class Cache {
  constructor() {
    this.store = new Map();
    this.timeouts = new Map();
  }

  /**
   * 设置缓存
   * @param {string} key - 缓存键
   * @param {*} value - 缓存值
   * @param {number} ttl - 存活时间（毫秒）
   */
  set(key, value, ttl = 60000) {
    this.store.set(key, {
      value,
      expires: Date.now() + ttl
    });

    // 清除之前的超时
    if (this.timeouts.has(key)) {
      clearTimeout(this.timeouts.get(key));
    }

    // 设置新的超时
    const timeout = setTimeout(() => {
      this.delete(key);
    }, ttl);

    this.timeouts.set(key, timeout);

    logger.debug('缓存设置', { key, ttl });
  }

  /**
   * 获取缓存
   * @param {string} key - 缓存键
   * @returns {*} 缓存值
   */
  get(key) {
    const item = this.store.get(key);
    
    if (!item) {
      return null;
    }

    // 检查是否过期
    if (Date.now() > item.expires) {
      this.delete(key);
      return null;
    }

    logger.debug('缓存命中', { key });
    return item.value;
  }

  /**
   * 删除缓存
   * @param {string} key - 缓存键
   */
  delete(key) {
    this.store.delete(key);
    
    if (this.timeouts.has(key)) {
      clearTimeout(this.timeouts.get(key));
      this.timeouts.delete(key);
    }

    logger.debug('缓存删除', { key });
  }

  /**
   * 检查缓存是否存在
   * @param {string} key - 缓存键
   * @returns {boolean} 是否存在
   */
  has(key) {
    const item = this.store.get(key);
    return item && Date.now() <= item.expires;
  }

  /**
   * 清空所有缓存
   */
  clear() {
    this.store.clear();
    
    // 清除所有超时
    for (const timeout of this.timeouts.values()) {
      clearTimeout(timeout);
    }
    this.timeouts.clear();

    logger.info('缓存已清空');
  }

  /**
   * 获取缓存大小
   * @returns {number} 缓存项数量
   */
  size() {
    return this.store.size;
  }

  /**
   * 清理过期缓存
   */
  cleanup() {
    const now = Date.now();
    let cleanedCount = 0;

    for (const [key, item] of this.store.entries()) {
      if (now > item.expires) {
        this.delete(key);
        cleanedCount++;
      }
    }

    if (cleanedCount > 0) {
      logger.info('缓存清理完成', { cleanedCount });
    }
  }

  /**
   * 获取缓存统计信息
   * @returns {object} 统计信息
   */
  getStats() {
    const now = Date.now();
    let validCount = 0;
    let expiredCount = 0;

    for (const item of this.store.values()) {
      if (now > item.expires) {
        expiredCount++;
      } else {
        validCount++;
      }
    }

    return {
      total: this.store.size,
      valid: validCount,
      expired: expiredCount,
      hitRate: 0 // 在实际应用中需要记录命中率
    };
  }
}

// 创建全局缓存实例
const cache = new Cache();

// 定期清理过期缓存（每小时一次）
setInterval(() => {
  cache.cleanup();
}, 60 * 60 * 1000);

module.exports = cache;