const express = require('express');
const router = express.Router();
const gameController = require('../controllers/gameController');
const auth = require('../middleware/auth');
const { validateGameResult, handleValidationErrors } = require('../middleware/validation');

// 保存游戏结果
router.post('/save', auth, validateGameResult, handleValidationErrors, gameController.saveGameResult);

// 获取游戏历史
router.get('/history', auth, gameController.getGameHistory);

module.exports = router;