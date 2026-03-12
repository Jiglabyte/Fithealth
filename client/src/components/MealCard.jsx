import React from 'react';
import { HiOutlineTrash, HiOutlinePencil } from 'react-icons/hi';

const mealIcons = {
  breakfast: '🌅',
  lunch: '☀️',
  dinner: '🌙',
  snack: '🍎',
};

const MealCard = ({ meal, onDelete, onEdit }) => {
  return (
    <div className="card hover:shadow-card-hover">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <span className="text-2xl">{mealIcons[meal.meal_type]}</span>
          <div>
            <p className="font-semibold text-gray-800 dark:text-white capitalize">
              {meal.meal_type}
            </p>
            <p className="text-xs text-gray-400">
              {meal.food_items?.length || 0} item{meal.food_items?.length !== 1 ? 's' : ''}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold text-primary-500">
            {Math.round(meal.total_calories)} kcal
          </span>
          <div className="flex gap-1">
            {onEdit && (
              <button
                onClick={() => onEdit(meal)}
                className="p-1.5 text-gray-400 hover:text-primary-500 hover:bg-primary-50 rounded-xl transition-all"
              >
                <HiOutlinePencil className="w-4 h-4" />
              </button>
            )}
            {onDelete && (
              <button
                onClick={() => onDelete(meal._id)}
                className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
              >
                <HiOutlineTrash className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Food Items */}
      {meal.food_items && meal.food_items.length > 0 && (
        <div className="mt-3 space-y-1.5">
          {meal.food_items.map((item, idx) => (
            <div key={idx} className="flex justify-between items-center text-sm">
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-primary-300" />
                <span className="text-gray-600 dark:text-gray-300">
                  {item.name}
                  {item.quantity > 1 && (
                    <span className="text-gray-400 ml-1">×{item.quantity}</span>
                  )}
                </span>
              </div>
              <span className="text-gray-500 dark:text-gray-400">
                {Math.round(item.calories * item.quantity)} kcal
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Macro summary */}
      {meal.macros && (
        <div className="mt-3 pt-3 border-t border-gray-50 dark:border-gray-700 flex gap-4 text-xs">
          <span className="text-blue-500 font-medium">P: {Math.round(meal.macros.protein)}g</span>
          <span className="text-orange-500 font-medium">C: {Math.round(meal.macros.carbs)}g</span>
          <span className="text-pink-500 font-medium">F: {Math.round(meal.macros.fats)}g</span>
        </div>
      )}

      {meal.ai_analyzed && (
        <div className="mt-2 flex items-center gap-1.5">
          <span className="text-xs bg-primary-50 text-primary-600 px-2 py-0.5 rounded-full font-medium">
            ✨ AI Analyzed
          </span>
          {meal.ai_confidence && (
            <span className="text-xs text-gray-400">
              {Math.round(meal.ai_confidence * 100)}% confidence
            </span>
          )}
        </div>
      )}
    </div>
  );
};

export default MealCard;
