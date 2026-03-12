const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const UserSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    maxlength: 100,
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email'],
  },
  password_hash: {
    type: String,
    minlength: 6,
    select: false,
  },
  age: {
    type: Number,
    min: 10,
    max: 120,
  },
  height: {
    type: Number, // in cm
    min: 50,
    max: 300,
  },
  weight: {
    type: Number, // in kg
    min: 20,
    max: 500,
  },
  gender: {
    type: String,
    enum: ['male', 'female', 'other'],
  },
  activity_level: {
    type: String,
    enum: ['sedentary', 'lightly_active', 'moderately_active', 'very_active', 'extremely_active'],
    default: 'sedentary',
  },
  dietary_preferences: [{
    type: String,
    enum: ['vegetarian', 'vegan', 'gluten_free', 'dairy_free', 'keto', 'paleo', 'none'],
  }],
  health_goals: {
    type: String,
    enum: ['lose_weight', 'maintain_weight', 'gain_muscle', 'improve_fitness'],
    default: 'lose_weight',
  },
  target_weight: {
    type: Number,
    min: 20,
    max: 500,
  },
  profile_image: {
    type: String,
    default: '',
  },
  onboarding_completed: {
    type: Boolean,
    default: false,
  },
  premium: {
    type: Boolean,
    default: false,
  },
  created_at: {
    type: Date,
    default: Date.now,
  },
});

// Hash password before saving
UserSchema.pre('save', async function (next) {
  if (!this.isModified('password_hash')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password_hash = await bcrypt.hash(this.password_hash, salt);
  next();
});

// Compare password
UserSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password_hash);
};

// Calculate BMR (Basal Metabolic Rate) using Mifflin-St Jeor equation
UserSchema.methods.calculateBMR = function () {
  if (!this.weight || !this.height || !this.age || !this.gender) return null;
  if (this.gender === 'male') {
    return 10 * this.weight + 6.25 * this.height - 5 * this.age + 5;
  }
  return 10 * this.weight + 6.25 * this.height - 5 * this.age - 161;
};

// Calculate TDEE (Total Daily Energy Expenditure)
UserSchema.methods.calculateTDEE = function () {
  const bmr = this.calculateBMR();
  if (!bmr) return null;
  const multipliers = {
    sedentary: 1.2,
    lightly_active: 1.375,
    moderately_active: 1.55,
    very_active: 1.725,
    extremely_active: 1.9,
  };
  return Math.round(bmr * (multipliers[this.activity_level] || 1.2));
};

// Calculate BMI
UserSchema.methods.calculateBMI = function () {
  if (!this.weight || !this.height) return null;
  const heightInMeters = this.height / 100;
  return Math.round((this.weight / (heightInMeters * heightInMeters)) * 10) / 10;
};

module.exports = mongoose.model('User', UserSchema);
