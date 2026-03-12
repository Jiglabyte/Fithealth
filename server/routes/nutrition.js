const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');

// Sample nutrition database (in production, use a real nutrition API like Nutritionix or USDA)
const nutritionDatabase = [
  { name: 'Apple', calories: 95, protein: 0.5, carbs: 25, fats: 0.3, fiber: 4.4, serving_size: '1 medium (182g)' },
  { name: 'Banana', calories: 105, protein: 1.3, carbs: 27, fats: 0.4, fiber: 3.1, serving_size: '1 medium (118g)' },
  { name: 'Chicken Breast (grilled)', calories: 165, protein: 31, carbs: 0, fats: 3.6, fiber: 0, serving_size: '100g' },
  { name: 'Brown Rice (cooked)', calories: 216, protein: 5, carbs: 45, fats: 1.8, fiber: 3.5, serving_size: '1 cup (195g)' },
  { name: 'Egg (large)', calories: 72, protein: 6.3, carbs: 0.4, fats: 5, fiber: 0, serving_size: '1 egg (50g)' },
  { name: 'Whole Milk', calories: 149, protein: 8, carbs: 12, fats: 8, fiber: 0, serving_size: '1 cup (244ml)' },
  { name: 'Greek Yogurt (plain)', calories: 100, protein: 17, carbs: 6, fats: 0.7, fiber: 0, serving_size: '170g' },
  { name: 'Oatmeal (cooked)', calories: 147, protein: 5, carbs: 25, fats: 2.5, fiber: 4, serving_size: '1 cup (234g)' },
  { name: 'Salmon (cooked)', calories: 208, protein: 20, carbs: 0, fats: 13, fiber: 0, serving_size: '100g' },
  { name: 'Broccoli (steamed)', calories: 55, protein: 3.7, carbs: 11, fats: 0.6, fiber: 5.1, serving_size: '1 cup (156g)' },
  { name: 'Sweet Potato', calories: 103, protein: 2.3, carbs: 24, fats: 0.1, fiber: 3.8, serving_size: '1 medium (130g)' },
  { name: 'Avocado', calories: 234, protein: 2.9, carbs: 12, fats: 21, fiber: 9.8, serving_size: '1 whole (201g)' },
  { name: 'Almonds', calories: 164, protein: 6, carbs: 6, fats: 14, fiber: 3.5, serving_size: '28g (1oz)' },
  { name: 'Bread (whole wheat)', calories: 69, protein: 3.6, carbs: 12, fats: 1.1, fiber: 1.9, serving_size: '1 slice (28g)' },
  { name: 'Pasta (cooked)', calories: 220, protein: 8, carbs: 43, fats: 1.3, fiber: 2.5, serving_size: '1 cup (140g)' },
  { name: 'Orange', calories: 62, protein: 1.2, carbs: 15, fats: 0.2, fiber: 3.1, serving_size: '1 medium (131g)' },
  { name: 'Tuna (canned in water)', calories: 109, protein: 25, carbs: 0, fats: 1, fiber: 0, serving_size: '100g' },
  { name: 'Spinach (raw)', calories: 7, protein: 0.9, carbs: 1.1, fats: 0.1, fiber: 0.7, serving_size: '1 cup (30g)' },
  { name: 'Cottage Cheese', calories: 206, protein: 25, carbs: 6, fats: 9, fiber: 0, serving_size: '1 cup (226g)' },
  { name: 'Protein Shake (whey)', calories: 120, protein: 25, carbs: 3, fats: 1.5, fiber: 0, serving_size: '1 scoop (30g)' },
  { name: 'Pizza (cheese)', calories: 285, protein: 12, carbs: 36, fats: 10, fiber: 2, serving_size: '1 slice (107g)' },
  { name: 'Burger (beef, with bun)', calories: 540, protein: 27, carbs: 44, fats: 27, fiber: 2, serving_size: '1 burger (200g)' },
  { name: 'Caesar Salad', calories: 180, protein: 5, carbs: 10, fats: 15, fiber: 2, serving_size: '1 serving (150g)' },
  { name: 'Latte (whole milk)', calories: 190, protein: 10, carbs: 19, fats: 7, fiber: 0, serving_size: '16 oz (480ml)' },
  { name: 'Orange Juice', calories: 112, protein: 1.7, carbs: 26, fats: 0.5, fiber: 0.5, serving_size: '1 cup (248ml)' },
];

// @route   GET /api/nutrition/search
router.get('/search', protect, async (req, res) => {
  try {
    const { q } = req.query;
    if (!q) return res.status(400).json({ message: 'Search query is required' });

    const results = nutritionDatabase.filter((item) =>
      item.name.toLowerCase().includes(q.toLowerCase())
    );

    res.json(results.slice(0, 10));
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/nutrition/common
router.get('/common', protect, async (req, res) => {
  res.json(nutritionDatabase.slice(0, 12));
});

module.exports = router;
