const mongoose = require('mongoose');

const GoalSchema = new mongoose.Schema({
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  target_weight: {
    type: Number,
    required: true,
    min: 20,
    max: 500,
  },
  start_weight: {
    type: Number,
    required: true,
  },
  weekly_goal: {
    type: Number, // kg per week (negative for loss)
    required: true,
    min: -1,
    max: 1,
  },
  daily_calorie_target: {
    type: Number,
    min: 800,
    max: 10000,
  },
  start_date: {
    type: Date,
    default: Date.now,
  },
  projected_completion: {
    type: Date,
  },
  achieved: {
    type: Boolean,
    default: false,
  },
  achieved_at: {
    type: Date,
  },
});

// Calculate projected completion date
GoalSchema.pre('save', function (next) {
  if (this.start_weight && this.target_weight && this.weekly_goal) {
    const weightDiff = Math.abs(this.target_weight - this.start_weight);
    const weeksNeeded = weightDiff / Math.abs(this.weekly_goal);
    const completionDate = new Date(this.start_date);
    completionDate.setDate(completionDate.getDate() + Math.ceil(weeksNeeded * 7));
    this.projected_completion = completionDate;
  }
  next();
});

module.exports = mongoose.model('Goal', GoalSchema);
