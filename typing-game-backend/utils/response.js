/**
 * 统一响应格式工具
 */

const logger = require('./logger');

/**
 * 成功响应
 * @param {*} res - Express响应对象
 * @param {string} message - 成功消息
 * @param {*} data - 响应数据
 * @param {number} statusCode - HTTP状态码
 */
const successResponse = (res, message = '操作成功', data = null, statusCode = 200) => {
  const response = {
    success: true,
    message,
    timestamp: new Date().toISOString()
  };

  if (data !== null) {
    response.data = data;
  }

  logger.info(`成功响应: ${message}`, { statusCode, data: data ? '数据已返回' : '无数据' });
  res.status(statusCode).json(response);
};

/**
 * 创建成功响应
 * @param {*} res - Express响应对象
 * @param {*} data - 响应数据
 * @param {string} message - 成功消息
 */
const createdResponse = (res, data = null, message = '创建成功') => {
  successResponse(res, message, data, 201);
};

/**
 * 无内容成功响应
 * @param {*} res - Express响应对象
 * @param {string} message - 成功消息
 */
const noContentResponse = (res, message = '无内容') => {
  successResponse(res, message, null, 204);
};

/**
 * 错误响应
 * @param {*} res - Express响应对象
 * @param {string} message - 错误消息
 * @param {number} statusCode - HTTP状态码
 * @param {*} errors - 错误详情
 * @param {string} errorCode - 错误代码
 */
const errorResponse = (res, message = '操作失败', statusCode = 400, errors = null, errorCode = null) => {
  const response = {
    success: false,
    message,
    timestamp: new Date().toISOString()
  };

  if (errorCode) {
    response.errorCode = errorCode;
  }

  if (errors !== null) {
    response.errors = errors;
  }

  logger.warn(`错误响应: ${message}`, { statusCode, errorCode, errors });
  res.status(statusCode).json(response);
};

/**
 * 服务器错误响应
 * @param {*} res - Express响应对象
 * @param {string} message - 错误消息
 * @param {*} error - 错误对象
 * @param {string} errorCode - 错误代码
 */
const serverErrorResponse = (res, message = '服务器内部错误', error = null, errorCode = 'INTERNAL_SERVER_ERROR') => {
  const response = {
    success: false,
    message,
    timestamp: new Date().toISOString(),
    errorCode
  };

  // 开发环境下返回详细错误信息
  if (process.env.NODE_ENV === 'development' && error) {
    response.error = error.message;
    response.stack = error.stack;
  }

  logger.error(`服务器错误: ${message}`, { error: error?.message, stack: error?.stack });
  res.status(500).json(response);
};

/**
 * 未找到资源响应
 * @param {*} res - Express响应对象
 * @param {string} message - 错误消息
 * @param {string} resource - 资源名称
 */
const notFoundResponse = (res, message = '资源未找到', resource = null) => {
  const errorMessage = resource ? `${resource} ${message}` : message;
  errorResponse(res, errorMessage, 404, null, 'RESOURCE_NOT_FOUND');
};

/**
 * 未授权响应
 * @param {*} res - Express响应对象
 * @param {string} message - 错误消息
 */
const unauthorizedResponse = (res, message = '未授权访问') => {
  errorResponse(res, message, 401, null, 'UNAUTHORIZED');
};

/**
 * 禁止访问响应
 * @param {*} res - Express响应对象
 * @param {string} message - 错误消息
 */
const forbiddenResponse = (res, message = '禁止访问') => {
  errorResponse(res, message, 403, null, 'FORBIDDEN');
};

/**
 * 验证错误响应
 * @param {*} res - Express响应对象
 * @param {Array} errors - 验证错误数组
 * @param {string} message - 错误消息
 */
const validationErrorResponse = (res, errors, message = '数据验证失败') => {
  errorResponse(res, message, 422, errors, 'VALIDATION_ERROR');
};

/**
 * 冲突错误响应
 * @param {*} res - Express响应对象
 * @param {string} message - 错误消息
 * @param {string} resource - 资源名称
 */
const conflictResponse = (res, message = '资源冲突', resource = null) => {
  const errorMessage = resource ? `${resource} ${message}` : message;
  errorResponse(res, errorMessage, 409, null, 'CONFLICT');
};

/**
 * 请求过多响应
 * @param {*} res - Express响应对象
 * @param {string} message - 错误消息
 */
const tooManyRequestsResponse = (res, message = '请求过于频繁') => {
  errorResponse(res, message, 429, null, 'TOO_MANY_REQUESTS');
};

/**
 * 服务不可用响应
 * @param {*} res - Express响应对象
 * @param {string} message - 错误消息
 */
const serviceUnavailableResponse = (res, message = '服务暂时不可用') => {
  errorResponse(res, message, 503, null, 'SERVICE_UNAVAILABLE');
};

module.exports = {
  successResponse,
  createdResponse,
  noContentResponse,
  errorResponse,
  serverErrorResponse,
  notFoundResponse,
  unauthorizedResponse,
  forbiddenResponse,
  validationErrorResponse,
  conflictResponse,
  tooManyRequestsResponse,
  serviceUnavailableResponse
};