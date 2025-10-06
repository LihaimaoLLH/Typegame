const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const auth = require('../middleware/auth');
const { validateRegistration, validateLogin, handleValidationErrors } = require('../middleware/validation');

// 注册
router.post('/register', validateRegistration, handleValidationErrors, authController.register);

// 登录
router.post('/login', validateLogin, handleValidationErrors, authController.login);

// 获取当前用户信息
router.get('/me', auth, authController.getMe);

module.exports = router;