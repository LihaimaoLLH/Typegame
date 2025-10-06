const mongoose = require('mongoose');

const gameSessionSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  difficulty: {
    type: String,
    enum: ['easy', 'medium', 'hard', 'expert'],
    required: true
  },
  duration: {
    type: Number, // 游戏时长（秒）
    required: true
  },
  score: {
    type: Number,
    required: true
  },
  wpm: {
    type: Number, // 每分钟字数
    required: true
  },
  accuracy: {
    type: Number, // 准确率百分比
    required: true
  },
  wordsCompleted: {
    type: Number,
    required: true
  },
  errors: {
    type: Number,
    default: 0
  },
  sentences: [{
    sentence: String,
    typedSentence: String,
    timeTaken: Number // 完成该句子的时间（毫秒）
  }],
  startTime: {
    type: Date,
    required: true
  },
  endTime: {
    type: Date,
    required: true
  }
}, {
  timestamps: true
});

// 索引用于快速查询
gameSessionSchema.index({ user: 1, createdAt: -1 });
gameSessionSchema.index({ difficulty: 1, wpm: -1 });

module.exports = mongoose.model('GameSession', gameSessionSchema);