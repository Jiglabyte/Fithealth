const express = require('express');
const router = express.Router();
const WeightLog = require('../models/WeightLog');
const { protect } = require('../middleware/auth');

// @route   GET /api/weight
router.get('/', protect, async (req, res) => {
  try {
    const { limit = 30, startDate, endDate } = req.query;
    const query = { user_id: req.user._id };

    if (startDate || endDate) {
      query.recorded_at = {};
      if (startDate) query.recorded_at.$gte = new Date(startDate);
      if (endDate) query.recorded_at.$lte = new Date(endDate);
    }

    const logs = await WeightLog.find(query)
      .sort({ recorded_at: -1 })
      .limit(Number(limit));

    res.json(logs.reverse()); // chronological order
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   POST /api/weight
router.post('/', protect, async (req, res) => {
  try {
    const { weight, notes, recorded_at } = req.body;

    if (!weight) return res.status(400).json({ message: 'Weight is required' });

    const log = await WeightLog.create({
      user_id: req.user._id,
      weight,
      notes,
      recorded_at: recorded_at || Date.now(),
    });

    res.status(201).json(log);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   DELETE /api/weight/:id
router.delete('/:id', protect, async (req, res) => {
  try {
    const log = await WeightLog.findOneAndDelete({ _id: req.params.id, user_id: req.user._id });
    if (!log) return res.status(404).json({ message: 'Weight log not found' });
    res.json({ message: 'Weight log deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
