const mongoose = require('mongoose');

const achievementSchema = new mongoose.Schema({
  id: {
    type: String,
    required: true,
    unique: true
  },
  name: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  points: {
    type: Number,
    required: true
  },
  icon: {
    type: String,
    required: true
  },
  condition: {
    type: {
      type: String,
      enum: ['totalGames', 'wpm', 'accuracy', 'difficulty', 'consecutiveDays', 'totalWords'],
      required: true
    },
    value: {
      type: mongoose.Schema.Types.Mixed,
      required: true
    },
    difficulty: {
      type: String,
      enum: ['easy', 'medium', 'hard', 'expert']
    }
  },
  category: {
    type: String,
    enum: ['speed', 'accuracy', 'consistency', 'mastery'],
    required: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Achievement', achievementSchema);