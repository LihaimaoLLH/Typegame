const GameSession = require('../models/GameSession');
const User = require('../models/User');
const Achievement = require('../models/Achievement');

// 保存游戏结果
exports.saveGameResult = async (req, res) => {
  try {
    const {
      difficulty,
      duration,
      score,
      wpm,
      accuracy,
      wordsCompleted,
      errors,
      sentences = []
    } = req.body;

    // 创建游戏会话
    const gameSession = new GameSession({
      user: req.user._id,
      difficulty,
      duration,
      score,
      wpm,
      accuracy,
      wordsCompleted,
      errors,
      sentences,
      startTime: new Date(Date.now() - duration * 1000),
      endTime: new Date()
    });

    await gameSession.save();

    // 更新用户统计数据
    const user = await User.findById(req.user._id);
    
    user.stats.totalGamesPlayed += 1;
    user.stats.totalWordsCompleted += wordsCompleted;
    user.stats.points += score;

    // 更新最佳记录
    if (wpm > user.stats.bestWPM) {
      user.stats.bestWPM = wpm;
    }
    if (accuracy > user.stats.bestAccuracy) {
      user.stats.bestAccuracy = accuracy;
    }

    // 更新难度完成次数
    if (difficulty === 'hard') {
      user.stats.hardModeCompleted += 1;
    } else if (difficulty === 'expert') {
      user.stats.expertModeCompleted += 1;
    }

    // 更新连续登录天数
    const today = new Date().toDateString();
    const lastPlayed = user.stats.lastPlayedDate ? 
      new Date(user.stats.lastPlayedDate).toDateString() : null;

    if (lastPlayed === today) {
      // 今天已经玩过，不增加连续天数
    } else {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toDateString();

      if (lastPlayed === yesterdayStr) {
        user.stats.consecutiveDays += 1;
      } else {
        user.stats.consecutiveDays = 1;
      }
    }

    user.stats.lastPlayedDate = new Date();

    // 检查并解锁成就
    const newAchievements = await checkAchievements(user);
    if (newAchievements.length > 0) {
      user.unlockedAchievements.push(...newAchievements.map(a => a.id));
      
      // 添加成就积分
      const totalPoints = newAchievements.reduce((sum, achievement) => sum + achievement.points, 0);
      user.stats.points += totalPoints;
    }

    await user.save();

    res.json({
      success: true,
      message: '游戏结果保存成功',
      gameSession: {
        id: gameSession._id,
        score,
        wpm,
        accuracy,
        wordsCompleted
      },
      newAchievements: newAchievements.map(a => ({
        id: a.id,
        name: a.name,
        description: a.description,
        points: a.points,
        icon: a.icon
      }))
    });

  } catch (error) {
    console.error('保存游戏结果错误:', error);
    res.status(500).json({
      success: false,
      message: '保存游戏结果失败'
    });
  }
};

// 获取用户游戏历史
exports.getGameHistory = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const gameSessions = await GameSession.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .select('-sentences'); // 不返回句子详情以减小响应大小

    const total = await GameSession.countDocuments({ user: req.user._id });

    res.json({
      success: true,
      gameSessions,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error('获取游戏历史错误:', error);
    res.status(500).json({
      success: false,
      message: '获取游戏历史失败'
    });
  }
};

// 检查成就
async function checkAchievements(user) {
  const achievements = await Achievement.find();
  const unlockedAchievements = [];
  const userStats = user.stats;

  for (const achievement of achievements) {
    // 如果已经解锁，跳过
    if (user.unlockedAchievements.includes(achievement.id)) {
      continue;
    }

    let unlocked = false;
    const condition = achievement.condition;

    switch (condition.type) {
      case 'totalGames':
        unlocked = userStats.totalGamesPlayed >= condition.value;
        break;
      case 'wpm':
        unlocked = userStats.bestWPM >= condition.value;
        break;
      case 'accuracy':
        unlocked = userStats.bestAccuracy >= condition.value;
        break;
      case 'difficulty':
        if (condition.difficulty === 'hard') {
          unlocked = userStats.hardModeCompleted >= condition.value;
        } else if (condition.difficulty === 'expert') {
          unlocked = userStats.expertModeCompleted >= condition.value;
        }
        break;
      case 'consecutiveDays':
        unlocked = userStats.consecutiveDays >= condition.value;
        break;
      case 'totalWords':
        unlocked = userStats.totalWordsCompleted >= condition.value;
        break;
    }

    if (unlocked) {
      unlockedAchievements.push(achievement);
    }
  }

  return unlockedAchievements;
}