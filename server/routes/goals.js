const express = require('express');
const router = express.Router();
const Goal = require('../models/Goal');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

// @route   GET /api/goals
router.get('/', protect, async (req, res) => {
  try {
    const goals = await Goal.find({ user_id: req.user._id }).sort({ start_date: -1 });
    res.json(goals);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/goals/active
router.get('/active', protect, async (req, res) => {
  try {
    const goal = await Goal.findOne({ user_id: req.user._id, achieved: false }).sort({ start_date: -1 });
    res.json(goal);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   POST /api/goals
router.post('/', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const { target_weight, weekly_goal } = req.body;

    if (!target_weight || !weekly_goal) {
      return res.status(400).json({ message: 'target_weight and weekly_goal are required' });
    }

    const tdee = user.calculateTDEE();
    const weeklyCalorieDeficit = weekly_goal * 7700; // ~7700 kcal per kg
    const dailyCalorieTarget = tdee ? Math.max(1200, tdee + weeklyCalorieDeficit) : 1500;

    const goal = await Goal.create({
      user_id: req.user._id,
      target_weight,
      start_weight: user.weight || 70,
      weekly_goal,
      daily_calorie_target: Math.round(dailyCalorieTarget),
      start_date: new Date(),
    });

    res.status(201).json(goal);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   PUT /api/goals/:id
router.put('/:id', protect, async (req, res) => {
  try {
    const goal = await Goal.findOne({ _id: req.params.id, user_id: req.user._id });
    if (!goal) return res.status(404).json({ message: 'Goal not found' });

    const { target_weight, weekly_goal, achieved } = req.body;
    if (target_weight) goal.target_weight = target_weight;
    if (weekly_goal) goal.weekly_goal = weekly_goal;
    if (achieved !== undefined) {
      goal.achieved = achieved;
      if (achieved) goal.achieved_at = new Date();
    }

    await goal.save();
    res.json(goal);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
