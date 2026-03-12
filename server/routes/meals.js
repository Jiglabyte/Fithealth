const express = require('express');
const router = express.Router();
const Meal = require('../models/Meal');
const { protect } = require('../middleware/auth');

// @route   GET /api/meals
router.get('/', protect, async (req, res) => {
  try {
    const { date, meal_type, limit = 20, page = 1 } = req.query;
    const query = { user_id: req.user._id };

    if (date) {
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);
      query.created_at = { $gte: startOfDay, $lte: endOfDay };
    }

    if (meal_type) query.meal_type = meal_type;

    const meals = await Meal.find(query)
      .sort({ created_at: -1 })
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit));

    const total = await Meal.countDocuments(query);

    res.json({ meals, total, page: Number(page), totalPages: Math.ceil(total / limit) });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/meals/daily-summary
router.get('/daily-summary', protect, async (req, res) => {
  try {
    const date = req.query.date ? new Date(req.query.date) : new Date();
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    const meals = await Meal.find({
      user_id: req.user._id,
      created_at: { $gte: startOfDay, $lte: endOfDay },
    });

    const summary = {
      total_calories: 0,
      macros: { protein: 0, carbs: 0, fats: 0, fiber: 0 },
      meals_by_type: { breakfast: [], lunch: [], dinner: [], snack: [] },
    };

    meals.forEach((meal) => {
      summary.total_calories += meal.total_calories;
      summary.macros.protein += meal.macros.protein;
      summary.macros.carbs += meal.macros.carbs;
      summary.macros.fats += meal.macros.fats;
      summary.macros.fiber += meal.macros.fiber;
      summary.meals_by_type[meal.meal_type].push(meal);
    });

    // Round values
    summary.total_calories = Math.round(summary.total_calories);
    Object.keys(summary.macros).forEach((key) => {
      summary.macros[key] = Math.round(summary.macros[key]);
    });

    res.json(summary);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   POST /api/meals
router.post('/', protect, async (req, res) => {
  try {
    const { meal_type, food_items, image_url, notes, ai_analyzed, ai_confidence } = req.body;

    const meal = await Meal.create({
      user_id: req.user._id,
      meal_type,
      food_items,
      image_url,
      notes,
      ai_analyzed,
      ai_confidence,
    });

    res.status(201).json(meal);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   PUT /api/meals/:id
router.put('/:id', protect, async (req, res) => {
  try {
    const meal = await Meal.findOne({ _id: req.params.id, user_id: req.user._id });
    if (!meal) return res.status(404).json({ message: 'Meal not found' });

    const { meal_type, food_items, notes } = req.body;
    if (meal_type) meal.meal_type = meal_type;
    if (food_items) meal.food_items = food_items;
    if (notes !== undefined) meal.notes = notes;

    await meal.save();
    res.json(meal);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   DELETE /api/meals/:id
router.delete('/:id', protect, async (req, res) => {
  try {
    const meal = await Meal.findOneAndDelete({ _id: req.params.id, user_id: req.user._id });
    if (!meal) return res.status(404).json({ message: 'Meal not found' });
    res.json({ message: 'Meal deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
