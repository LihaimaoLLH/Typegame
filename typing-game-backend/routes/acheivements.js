const express = require('express');
const router = express.Router();
const Achievement = require('../models/Achievement');

// 获取所有成就
router.get('/', async (req, res) => {
  try {
    const achievements = await Achievement.find();

    res.json({
      success: true,
      achievements
    });

  } catch (error) {
    console.error('获取成就错误:', error);
    res.status(500).json({
      success: false,
      message: '获取成就失败'
    });
  }
});

module.exports = router;