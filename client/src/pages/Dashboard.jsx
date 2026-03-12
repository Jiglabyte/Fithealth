import React, { useState, useEffect, useCallback } from 'react';
import { HiOutlineBell, HiOutlineLightningBolt, HiPlus } from 'react-icons/hi';
import { useNavigate } from 'react-router-dom';
import CalorieRing from '../components/CalorieRing';
import MacroBar from '../components/MacroBar';
import MealCard from '../components/MealCard';
import LoadingSpinner from '../components/LoadingSpinner';
import useAuthStore from '../store/authStore';
import useAppStore from '../store/appStore';
import api from '../utils/api';
import { getDailyTip, getMotivationalMessage, calculateProgress } from '../utils/helpers';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const { user } = useAuthStore();
  const { selectedDate } = useAppStore();
  const navigate = useNavigate();

  const [summary, setSummary] = useState(null);
  const [goal, setGoal] = useState(null);
  const [loading, setLoading] = useState(true);

  const calorieTarget = goal?.daily_calorie_target || 2000;

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [summaryRes, goalRes] = await Promise.all([
        api.get(`/meals/daily-summary?date=${selectedDate}`),
        api.get('/goals/active'),
      ]);
      setSummary(summaryRes.data);
      setGoal(goalRes.data);
    } catch {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  }, [selectedDate]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleDeleteMeal = async (mealId) => {
    try {
      await api.delete(`/meals/${mealId}`);
      toast.success('Meal removed');
      fetchData();
    } catch {
      toast.error('Failed to delete meal');
    }
  };

  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const goalProgress = goal && user?.weight
    ? calculateProgress(goal.start_weight, user.weight, goal.target_weight)
    : 0;

  if (loading) return <LoadingSpinner fullScreen />;

  return (
    <div className="px-4 pt-12 pb-4 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-400 font-medium">{greeting()},</p>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            {user?.name?.split(' ')[0]} 👋
          </h1>
        </div>
        <button className="relative p-2 bg-white dark:bg-gray-800 rounded-2xl shadow-sm">
          <HiOutlineBell className="w-6 h-6 text-gray-600 dark:text-gray-300" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-primary-500 rounded-full" />
        </button>
      </div>

      {/* Daily Tip */}
      <div className="bg-gradient-to-r from-primary-500 to-primary-600 rounded-3xl p-4 text-white">
        <div className="flex items-start gap-3">
          <HiOutlineLightningBolt className="w-5 h-5 mt-0.5 flex-shrink-0" />
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide opacity-80 mb-1">
              Daily Tip
            </p>
            <p className="text-sm leading-relaxed">{getDailyTip()}</p>
          </div>
        </div>
      </div>

      {/* Calorie Card */}
      <div className="card">
        <h2 className="text-base font-semibold text-gray-700 dark:text-gray-200 mb-4">
          Today's Calories
        </h2>
        <div className="flex items-center justify-center">
          <CalorieRing
            consumed={summary?.total_calories || 0}
            target={calorieTarget}
            size={180}
          />
        </div>

        {/* Macros */}
        {summary && (
          <div className="mt-5 space-y-3">
            <MacroBar
              label="Protein"
              current={summary.macros.protein}
              target={Math.round(calorieTarget * 0.3 / 4)}
              color="#3b82f6"
            />
            <MacroBar
              label="Carbohydrates"
              current={summary.macros.carbs}
              target={Math.round(calorieTarget * 0.45 / 4)}
              color="#f97316"
            />
            <MacroBar
              label="Fats"
              current={summary.macros.fats}
              target={Math.round(calorieTarget * 0.25 / 9)}
              color="#ec4899"
            />
          </div>
        )}
      </div>

      {/* Goal Progress */}
      {goal && (
        <div className="card">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-semibold text-gray-700 dark:text-gray-200">
              Weight Goal
            </h2>
            <span className="text-sm font-bold text-primary-500">{goalProgress}%</span>
          </div>
          <div className="h-3 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-primary-400 to-primary-600 rounded-full transition-all duration-700"
              style={{ width: `${goalProgress}%` }}
            />
          </div>
          <p className="text-sm text-gray-500 mt-2">
            {getMotivationalMessage(goalProgress)}
          </p>
          <div className="flex justify-between mt-3 text-xs text-gray-400">
            <span>Start: {goal.start_weight} kg</span>
            <span>Target: {goal.target_weight} kg</span>
          </div>
        </div>
      )}

      {/* Today's Meals */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-semibold text-gray-700 dark:text-gray-200">
            Today's Meals
          </h2>
          <button
            onClick={() => navigate('/log-meal')}
            className="flex items-center gap-1 text-sm text-primary-500 font-medium"
          >
            <HiPlus className="w-4 h-4" />
            Add
          </button>
        </div>

        {summary && Object.keys(summary.meals_by_type).some(
          (type) => summary.meals_by_type[type].length > 0
        ) ? (
          <div className="space-y-3">
            {Object.entries(summary.meals_by_type).map(([type, meals]) =>
              meals.map((meal) => (
                <MealCard
                  key={meal._id}
                  meal={meal}
                  onDelete={handleDeleteMeal}
                />
              ))
            )}
          </div>
        ) : (
          <div className="card flex flex-col items-center py-10 text-center">
            <span className="text-4xl mb-3">🍽️</span>
            <p className="text-gray-500 dark:text-gray-400 font-medium">No meals logged yet</p>
            <p className="text-sm text-gray-400 mt-1 mb-4">Start tracking your food intake</p>
            <button
              onClick={() => navigate('/log-meal')}
              className="btn-primary text-sm py-2 px-5"
            >
              Log Your First Meal
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
