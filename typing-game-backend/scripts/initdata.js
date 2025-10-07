const mongoose = require('mongoose');
const Achievement = require('../models/Achievement');
const User = require('../models/User');
require('dotenv').config();

// 成就数据 - 与前端保持一致
const achievements = [
  {
    id: 'first-game',
    name: '初试身手',
    description: '完成第一局游戏',
    points: 10,
    icon: 'fa-gamepad',
    condition: {
      type: 'totalGames',
      value: 1
    },
    category: 'consistency',
    medal: 'bronze'
  },
  {
    id: 'fast-typer-50',
    name: '快速打字员 (50 WPM)',
    description: '打字速度达到50 WPM',
    points: 20,
    icon: 'fa-keyboard-o',
    condition: {
      type: 'wpm',
      value: 50
    },
    category: 'speed',
    medal: 'silver'
  },
  {
    id: 'fast-typer-80',
    name: '专业打字员 (80 WPM)',
    description: '打字速度达到80 WPM',
    points: 30,
    icon: 'fa-keyboard-o',
    condition: {
      type: 'wpm',
      value: 80
    },
    category: 'speed',
    medal: 'gold'
  },
  {
    id: 'accuracy-90',
    name: '精准打字 (90% 准确率)',
    description: '达到90%的准确率',
    points: 25,
    icon: 'fa-bullseye',
    condition: {
      type: 'accuracy',
      value: 90
    },
    category: 'accuracy',
    medal: 'silver'
  },
  {
    id: 'accuracy-95',
    name: '神准打字 (95% 准确率)',
    description: '达到95%的准确率',
    points: 40,
    icon: 'fa-bullseye',
    condition: {
      type: 'accuracy',
      value: 95
    },
    category: 'accuracy',
    medal: 'gold'
  },
  {
    id: 'hard-mode',
    name: '困难模式挑战者',
    description: '完成一局困难模式游戏',
    points: 30,
    icon: 'fa-lock',
    condition: {
      type: 'difficulty',
      value: 1,
      difficulty: 'hard'
    },
    category: 'mastery',
    medal: 'silver'
  },
  {
    id: 'expert-mode',
    name: '专家模式大师',
    description: '完成一局专家模式游戏',
    points: 50,
    icon: 'fa-trophy',
    condition: {
      type: 'difficulty',
      value: 1,
      difficulty: 'expert'
    },
    category: 'mastery',
    medal: 'gold'
  },
  {
    id: 'word-master-100',
    name: '百词斩',
    description: '累计完成100个单词',
    points: 20,
    icon: 'fa-font',
    condition: {
      type: 'totalWords',
      value: 100
    },
    category: 'consistency',
    medal: 'bronze'
  },
  {
    id: 'word-master-500',
    name: '五百词斩',
    description: '累计完成500个单词',
    points: 40,
    icon: 'fa-font',
    condition: {
      type: 'totalWords',
      value: 500
    },
    category: 'consistency',
    medal: 'silver'
  },
  {
    id: 'daily-player',
    name: '每日玩家',
    description: '连续3天玩游戏',
    points: 30,
    icon: 'fa-calendar',
    condition: {
      type: 'consecutiveDays',
      value: 3
    },
    category: 'consistency',
    medal: 'bronze'
  },
  {
    id: 'word-master-1000',
    name: '千词斩',
    description: '累计完成1000个单词',
    points: 60,
    icon: 'fa-font',
    condition: {
      type: 'totalWords',
      value: 1000
    },
    category: 'consistency',
    medal: 'gold'
  },
  {
    id: 'speed-demon-100',
    name: '速度狂人 (100 WPM)',
    description: '打字速度达到100 WPM',
    points: 50,
    icon: 'fa-bolt',
    condition: {
      type: 'wpm',
      value: 100
    },
    category: 'speed',
    medal: 'gold'
  },
  {
    id: 'perfect-game',
    name: '完美无缺',
    description: '一局游戏中达到100%正确率',
    points: 35,
    icon: 'fa-star',
    condition: {
      type: 'accuracy',
      value: 100
    },
    category: 'accuracy',
    medal: 'gold'
  },
  {
    id: 'marathon-runner',
    name: '马拉松选手',
    description: '完成50局游戏',
    points: 75,
    icon: 'fa-flag-checkered',
    condition: {
      type: 'totalGames',
      value: 50
    },
    category: 'consistency',
    medal: 'gold'
  },
  {
    id: 'weekly-champion',
    name: '周冠军',
    description: '连续7天登录游戏',
    points: 50,
    icon: 'fa-trophy',
    condition: {
      type: 'consecutiveDays',
      value: 7
    },
    category: 'consistency',
    medal: 'silver'
  }
];

// 默认用户数据（用于测试）
const defaultUsers = [
  {
    username: 'testuser',
    email: 'test@typingenglish.com',
    password: 'password123',
    stats: {
      totalGamesPlayed: 15,
      bestWPM: 65,
      bestAccuracy: 98,
      totalWordsCompleted: 450,
      hardModeCompleted: 3,
      expertModeCompleted: 1,
      consecutiveDays: 5,
      points: 230
    },
    unlockedAchievements: ['first-game', 'accuracy-90', 'daily-player']
  },
  {
    username: 'speedmaster',
    email: 'speed@typingenglish.com',
    password: 'password123',
    stats: {
      totalGamesPlayed: 42,
      bestWPM: 120,
      bestAccuracy: 96,
      totalWordsCompleted: 1200,
      hardModeCompleted: 8,
      expertModeCompleted: 5,
      consecutiveDays: 12,
      points: 680
    },
    unlockedAchievements: ['first-game', 'fast-typer-50', 'fast-typer-80', 'speed-demon-100', 'word-master-1000']
  },
  {
    username: 'accuracyking',
    email: 'accuracy@typingenglish.com',
    password: 'password123',
    stats: {
      totalGamesPlayed: 28,
      bestWPM: 45,
      bestAccuracy: 100,
      totalWordsCompleted: 680,
      hardModeCompleted: 2,
      expertModeCompleted: 0,
      consecutiveDays: 8,
      points: 420
    },
    unlockedAchievements: ['first-game', 'accuracy-90', 'accuracy-95', 'perfect-game']
  }
];

async function initData() {
  try {
    // 连接数据库
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/typinggame');
    console.log('✅ 成功连接到数据库');

    // 清空现有数据
    await Achievement.deleteMany({});
    await User.deleteMany({});
    console.log('🗑️  清空现有数据');

    // 插入成就数据
    await Achievement.insertMany(achievements);
    console.log(`✅ 插入 ${achievements.length} 个成就`);

    // 插入默认用户数据
    for (const userData of defaultUsers) {
      const user = new User(userData);
      await user.save();
      console.log(`✅ 创建测试用户: ${user.username}`);
    }

    // 验证数据
    const achievementCount = await Achievement.countDocuments();
    const userCount = await User.countDocuments();

    console.log('\n📊 数据初始化完成:');
    console.log(`   - 成就数量: ${achievementCount}`);
    console.log(`   - 用户数量: ${userCount}`);
    console.log('\n🎮 可用的测试账户:');
    defaultUsers.forEach(user => {
      console.log(`   - 用户名: ${user.username} | 密码: password123`);
    });

    process.exit(0);

  } catch (error) {
    console.error('❌ 初始化数据失败:', error);
    process.exit(1);
  }
}

// 运行初始化
initData();