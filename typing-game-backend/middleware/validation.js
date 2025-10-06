const { body, validationResult } = require('express-validator');

// 注册验证规则
const validateRegistration = [
  body('username')
    .isLength({ min: 3, max: 20 })
    .withMessage('用户名必须在3-20个字符之间')
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage('用户名只能包含字母、数字和下划线'),
  
  body('email')
    .isEmail()
    .withMessage('请输入有效的邮箱地址')
    .normalizeEmail(),
  
  body('password')
    .isLength({ min: 6 })
    .withMessage('密码至少6个字符')
];

// 登录验证规则
const validateLogin = [
  body('username')
    .notEmpty()
    .withMessage('用户名是必需的'),
  
  body('password')
    .notEmpty()
    .withMessage('密码是必需的')
];

// 游戏结果验证规则
const validateGameResult = [
  body('difficulty')
    .isIn(['easy', 'medium', 'hard', 'expert'])
    .withMessage('难度必须是 easy, medium, hard 或 expert'),
  
  body('score')
    .isInt({ min: 0 })
    .withMessage('分数必须是非负整数'),
  
  body('wpm')
    .isFloat({ min: 0 })
    .withMessage('WPM必须是非负数'),
  
  body('accuracy')
    .isFloat({ min: 0, max: 100 })
    .withMessage('准确率必须在0-100之间'),
  
  body('wordsCompleted')
    .isInt({ min: 0 })
    .withMessage('完成单词数必须是非负整数')
];

// 检查验证结果
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: '验证失败',
      errors: errors.array()
    });
  }
  next();
};

module.exports = {
  validateRegistration,
  validateLogin,
  validateGameResult,
  handleValidationErrors
};