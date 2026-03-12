export const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
};

export const formatWeight = (weight, unit = 'kg') => {
  if (!weight) return '—';
  if (unit === 'lbs') return `${Math.round(weight * 2.205)} lbs`;
  return `${weight} kg`;
};

export const getCalorieColor = (consumed, target) => {
  const ratio = consumed / target;
  if (ratio < 0.7) return 'text-blue-500';
  if (ratio <= 1.05) return 'text-primary-500';
  if (ratio <= 1.2) return 'text-yellow-500';
  return 'text-red-500';
};

export const getMacroPercent = (macros) => {
  const total = macros.protein * 4 + macros.carbs * 4 + macros.fats * 9;
  if (!total) return { protein: 0, carbs: 0, fats: 0 };
  return {
    protein: Math.round((macros.protein * 4 / total) * 100),
    carbs: Math.round((macros.carbs * 4 / total) * 100),
    fats: Math.round((macros.fats * 9 / total) * 100),
  };
};

export const getDailyTip = () => {
  const tips = [
    'Drinking water before meals can reduce calorie intake by up to 13%.',
    'Eating slowly helps you feel full with fewer calories.',
    'Getting 7-9 hours of sleep supports weight loss and muscle recovery.',
    'High-protein breakfasts reduce hunger hormones throughout the day.',
    'Walking 10,000 steps burns approximately 400-500 calories.',
    'Meal prepping on weekends makes healthy choices easier during the week.',
    'Stress eating can be curbed by 5 minutes of deep breathing.',
    'Adding vegetables to every meal boosts fiber and reduces overall calories.',
    'Chewing food slowly improves digestion and satiety signals.',
    'Consistency beats perfection — small daily improvements compound over time.',
  ];
  const dayIndex = new Date().getDay();
  return tips[dayIndex % tips.length];
};

export const getMotivationalMessage = (progress) => {
  if (progress >= 100) return "Goal achieved! You're incredible!";
  if (progress >= 75) return "Almost there! Keep going strong!";
  if (progress >= 50) return "Halfway there! You're doing great!";
  if (progress >= 25) return "Good start! Stay consistent!";
  return "Every journey starts with a single step. You've got this!";
};

export const calculateProgress = (startWeight, currentWeight, targetWeight) => {
  if (!startWeight || !currentWeight || !targetWeight) return 0;
  const totalChange = Math.abs(startWeight - targetWeight);
  const currentChange = Math.abs(startWeight - currentWeight);
  return Math.min(100, Math.round((currentChange / totalChange) * 100));
};
