import React, { useState, useEffect } from 'react';
import { HiOutlineFlag, HiOutlineScale, HiOutlineTrendingDown, HiOutlineCalendar } from 'react-icons/hi';
import api from '../utils/api';
import useAuthStore from '../store/authStore';
import { calculateProgress, formatDate } from '../utils/helpers';
import toast from 'react-hot-toast';
import LoadingSpinner from '../components/LoadingSpinner';

const Goals = () => {
  const { user } = useAuthStore();
  const [activeGoal, setActiveGoal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    target_weight: '',
    weekly_goal: '-0.5',
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchGoal();
  }, []);

  const fetchGoal = async () => {
    try {
      const res = await api.get('/goals/active');
      setActiveGoal(res.data);
    } catch {
      // no active goal
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.target_weight) {
      toast.error('Please enter a target weight');
      return;
    }
    setSaving(true);
    try {
      await api.post('/goals', {
        target_weight: parseFloat(formData.target_weight),
        weekly_goal: parseFloat(formData.weekly_goal),
      });
      toast.success('Goal created!');
      setShowForm(false);
      fetchGoal();
    } catch {
      toast.error('Failed to create goal');
    } finally {
      setSaving(false);
    }
  };

  const handleMarkAchieved = async () => {
    if (!activeGoal) return;
    try {
      await api.put(`/goals/${activeGoal._id}`, { achieved: true });
      toast.success('🎉 Congratulations! Goal marked as achieved!');
      setActiveGoal(null);
    } catch {
      toast.error('Failed to update goal');
    }
  };

  const progress = activeGoal && user?.weight
    ? calculateProgress(activeGoal.start_weight, user.weight, activeGoal.target_weight)
    : 0;

  const weightLost = activeGoal ? Math.abs(activeGoal.start_weight - (user?.weight || activeGoal.start_weight)) : 0;
  const weightRemaining = activeGoal ? Math.abs((user?.weight || activeGoal.start_weight) - activeGoal.target_weight) : 0;

  if (loading) return <LoadingSpinner fullScreen />;

  return (
    <div className="px-4 pt-12 pb-4 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Goals</h1>
        {!activeGoal && (
          <button
            onClick={() => setShowForm(true)}
            className="btn-primary text-sm py-2 px-4"
          >
            Set Goal
          </button>
        )}
      </div>

      {/* Create Goal Form */}
      {showForm && (
        <div className="card border border-primary-100 dark:border-primary-800">
          <h2 className="text-base font-semibold text-gray-800 dark:text-white mb-4">
            New Weight Goal
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-600 dark:text-gray-300 mb-1.5 block">
                Target Weight (kg)
              </label>
              <input
                type="number"
                step="0.1"
                min="20"
                max="300"
                placeholder={`Current: ${user?.weight || 70} kg`}
                value={formData.target_weight}
                onChange={(e) => setFormData((p) => ({ ...p, target_weight: e.target.value }))}
                className="input-field"
                required
              />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-600 dark:text-gray-300 mb-1.5 block">
                Weekly Goal
              </label>
              <select
                value={formData.weekly_goal}
                onChange={(e) => setFormData((p) => ({ ...p, weekly_goal: e.target.value }))}
                className="input-field"
              >
                <option value="-0.25">Slow (-0.25 kg/week)</option>
                <option value="-0.5">Moderate (-0.5 kg/week) — Recommended</option>
                <option value="-0.75">Fast (-0.75 kg/week)</option>
                <option value="-1">Aggressive (-1 kg/week)</option>
              </select>
            </div>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="btn-secondary flex-1"
              >
                Cancel
              </button>
              <button type="submit" disabled={saving} className="btn-primary flex-1">
                {saving ? 'Creating...' : 'Create Goal'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Active Goal */}
      {activeGoal ? (
        <>
          {/* Progress Circle */}
          <div className="card text-center">
            <h2 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-4">
              Goal Progress
            </h2>
            <div className="relative w-40 h-40 mx-auto mb-4">
              <svg width="160" height="160" className="-rotate-90">
                <circle cx="80" cy="80" r="68" fill="none" stroke="#e5e7eb" strokeWidth="12" />
                <circle
                  cx="80" cy="80" r="68"
                  fill="none"
                  stroke="#10b981"
                  strokeWidth="12"
                  strokeLinecap="round"
                  strokeDasharray={2 * Math.PI * 68}
                  strokeDashoffset={2 * Math.PI * 68 * (1 - progress / 100)}
                  style={{ transition: 'stroke-dashoffset 1s ease' }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-bold text-primary-500">{progress}%</span>
                <span className="text-xs text-gray-400">complete</span>
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-gray-50 dark:bg-gray-700 rounded-2xl p-3">
                <p className="text-lg font-bold text-gray-800 dark:text-white">
                  {weightLost.toFixed(1)}
                </p>
                <p className="text-xs text-gray-400">kg lost</p>
              </div>
              <div className="bg-primary-50 dark:bg-primary-900/30 rounded-2xl p-3">
                <p className="text-lg font-bold text-primary-500">
                  {activeGoal.target_weight}
                </p>
                <p className="text-xs text-gray-400">target kg</p>
              </div>
              <div className="bg-gray-50 dark:bg-gray-700 rounded-2xl p-3">
                <p className="text-lg font-bold text-gray-800 dark:text-white">
                  {weightRemaining.toFixed(1)}
                </p>
                <p className="text-xs text-gray-400">kg to go</p>
              </div>
            </div>
          </div>

          {/* Goal Details */}
          <div className="card space-y-4">
            <h2 className="text-base font-semibold text-gray-700 dark:text-gray-200">
              Goal Details
            </h2>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-50 dark:bg-blue-900/30 rounded-2xl flex items-center justify-center">
                  <HiOutlineScale className="w-5 h-5 text-blue-500" />
                </div>
                <div>
                  <p className="text-xs text-gray-400">Daily Calorie Target</p>
                  <p className="font-semibold text-gray-800 dark:text-white">
                    {activeGoal.daily_calorie_target} kcal
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-orange-50 dark:bg-orange-900/30 rounded-2xl flex items-center justify-center">
                  <HiOutlineTrendingDown className="w-5 h-5 text-orange-500" />
                </div>
                <div>
                  <p className="text-xs text-gray-400">Weekly Loss Goal</p>
                  <p className="font-semibold text-gray-800 dark:text-white">
                    {Math.abs(activeGoal.weekly_goal)} kg/week
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-purple-50 dark:bg-purple-900/30 rounded-2xl flex items-center justify-center">
                  <HiOutlineCalendar className="w-5 h-5 text-purple-500" />
                </div>
                <div>
                  <p className="text-xs text-gray-400">Projected Completion</p>
                  <p className="font-semibold text-gray-800 dark:text-white">
                    {activeGoal.projected_completion
                      ? formatDate(activeGoal.projected_completion)
                      : 'Calculating...'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <button
              onClick={handleMarkAchieved}
              className="flex-1 btn-primary"
            >
              🎉 Mark as Achieved
            </button>
            <button
              onClick={() => setShowForm(true)}
              className="flex-1 btn-secondary"
            >
              Update Goal
            </button>
          </div>
        </>
      ) : !showForm ? (
        <div className="card flex flex-col items-center py-12 text-center">
          <HiOutlineFlag className="w-16 h-16 text-gray-200 dark:text-gray-600 mb-4" />
          <p className="text-lg font-semibold text-gray-600 dark:text-gray-300">
            No active goal
          </p>
          <p className="text-sm text-gray-400 mt-2 mb-6">
            Set a weight goal to get your personalized calorie target and track your progress.
          </p>
          <button onClick={() => setShowForm(true)} className="btn-primary">
            Set My Goal
          </button>
        </div>
      ) : null}
    </div>
  );
};

export default Goals;
