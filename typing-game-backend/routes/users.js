const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const auth = require('../middleware/auth');

// 获取用户资料
router.get('/profile', auth, userController.getProfile);

// 更新用户设置
router.put('/settings', auth, userController.updateSettings);

// 获取排行榜
router.get('/leaderboard', userController.getLeaderboard);

module.exports = router;