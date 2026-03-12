const mongoose = require('mongoose');

const WeightLogSchema = new mongoose.Schema({
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  weight: {
    type: Number,
    required: true,
    min: 20,
    max: 500,
  },
  notes: {
    type: String,
    maxlength: 300,
  },
  recorded_at: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('WeightLog', WeightLogSchema);
