const mongoose = require('mongoose');

const FoodItemSchema = new mongoose.Schema({
  name: { type: String, required: true },
  calories: { type: Number, required: true, min: 0 },
  protein: { type: Number, default: 0, min: 0 }, // grams
  carbs: { type: Number, default: 0, min: 0 },   // grams
  fats: { type: Number, default: 0, min: 0 },    // grams
  fiber: { type: Number, default: 0, min: 0 },   // grams
  serving_size: { type: String, default: '1 serving' },
  quantity: { type: Number, default: 1 },
});

const MealSchema = new mongoose.Schema({
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  meal_type: {
    type: String,
    enum: ['breakfast', 'lunch', 'dinner', 'snack'],
    required: true,
  },
  food_items: [FoodItemSchema],
  total_calories: {
    type: Number,
    default: 0,
  },
  macros: {
    protein: { type: Number, default: 0 },
    carbs: { type: Number, default: 0 },
    fats: { type: Number, default: 0 },
    fiber: { type: Number, default: 0 },
  },
  image_url: {
    type: String,
    default: '',
  },
  ai_analyzed: {
    type: Boolean,
    default: false,
  },
  ai_confidence: {
    type: Number,
    min: 0,
    max: 1,
    default: null,
  },
  notes: {
    type: String,
    maxlength: 500,
  },
  created_at: {
    type: Date,
    default: Date.now,
  },
});

// Pre-save: auto-calculate totals from food items
MealSchema.pre('save', function (next) {
  if (this.food_items && this.food_items.length > 0) {
    this.total_calories = this.food_items.reduce((sum, item) => sum + (item.calories * item.quantity), 0);
    this.macros.protein = this.food_items.reduce((sum, item) => sum + (item.protein * item.quantity), 0);
    this.macros.carbs = this.food_items.reduce((sum, item) => sum + (item.carbs * item.quantity), 0);
    this.macros.fats = this.food_items.reduce((sum, item) => sum + (item.fats * item.quantity), 0);
    this.macros.fiber = this.food_items.reduce((sum, item) => sum + (item.fiber * item.quantity), 0);
  }
  next();
});

module.exports = mongoose.model('Meal', MealSchema);
