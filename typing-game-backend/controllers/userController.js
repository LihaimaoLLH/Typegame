const User = require('../models/User');

// 获取用户资料
exports.getProfile = async (req, res) => {
  try {
    res.json({
      success: true,
      user: req.user
    });
  } catch (error) {
    console.error('获取用户资料错误:', error);
    res.status(500).json({
      success: false,
      message: '获取用户资料失败'
    });
  }
};

// 更新用户设置
exports.updateSettings = async (req, res) => {
  try {
    const { theme, soundEnabled, highlightEnabled, defaultDifficulty } = req.body;

    const user = await User.findById(req.user._id);
    
    if (theme) user.settings.theme = theme;
    if (soundEnabled !== undefined) user.settings.soundEnabled = soundEnabled;
    if (highlightEnabled !== undefined) user.settings.highlightEnabled = highlightEnabled;
    if (defaultDifficulty) user.settings.defaultDifficulty = defaultDifficulty;

    await user.save();

    res.json({
      success: true,
      message: '设置更新成功',
      settings: user.settings
    });

  } catch (error) {
    console.error('更新设置错误:', error);
    res.status(500).json({
      success: false,
      message: '更新设置失败'
    });
  }
};

// 获取排行榜
exports.getLeaderboard = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const sortBy = req.query.sortBy || 'points';

    const users = await User.find()
      .sort({ [`stats.${sortBy}`]: -1 })
      .limit(limit)
      .select('username stats.points stats.bestWPM stats.bestAccuracy');

    res.json({
      success: true,
      leaderboard: users.map((user, index) => ({
        rank: index + 1,
        username: user.username,
        points: user.stats.points,
        bestWPM: user.stats.bestWPM,
        bestAccuracy: user.stats.bestAccuracy
      }))
    });

  } catch (error) {
    console.error('获取排行榜错误:', error);
    res.status(500).json({
      success: false,
      message: '获取排行榜失败'
    });
  }
};