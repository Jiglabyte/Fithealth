import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import useAuthStore from '../store/authStore';
import toast from 'react-hot-toast';

const STEPS = [
  { id: 1, title: 'Basic Info', subtitle: 'Tell us about yourself' },
  { id: 2, title: 'Body Stats', subtitle: 'Help us calculate your needs' },
  { id: 3, title: 'Your Goal', subtitle: "What are you aiming for?" },
];

const ACTIVITY_LEVELS = [
  { value: 'sedentary', label: 'Sedentary', emoji: '🛋️', desc: 'Desk job, little exercise' },
  { value: 'lightly_active', label: 'Lightly Active', emoji: '🚶', desc: '1-3 days/week' },
  { value: 'moderately_active', label: 'Moderately Active', emoji: '🏃', desc: '3-5 days/week' },
  { value: 'very_active', label: 'Very Active', emoji: '💪', desc: '6-7 days/week' },
];

const GOALS = [
  { value: 'lose_weight', label: 'Lose Weight', emoji: '📉' },
  { value: 'maintain_weight', label: 'Maintain Weight', emoji: '⚖️' },
  { value: 'gain_muscle', label: 'Gain Muscle', emoji: '💪' },
  { value: 'improve_fitness', label: 'Improve Fitness', emoji: '🏋️' },
];

const Onboarding = () => {
  const navigate = useNavigate();
  const { updateUser } = useAuthStore();

  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);
  const [data, setData] = useState({
    age: '',
    gender: '',
    height: '',
    weight: '',
    activity_level: 'moderately_active',
    health_goals: 'lose_weight',
    target_weight: '',
  });

  const update = (key, val) => setData((p) => ({ ...p, [key]: val }));

  const validateStep = () => {
    if (step === 1 && (!data.age || !data.gender)) {
      toast.error('Please fill in all fields');
      return false;
    }
    if (step === 2 && (!data.height || !data.weight)) {
      toast.error('Please enter your height and weight');
      return false;
    }
    return true;
  };

  const handleNext = () => {
    if (!validateStep()) return;
    if (step < STEPS.length) {
      setStep((s) => s + 1);
    } else {
      handleFinish();
    }
  };

  const handleFinish = async () => {
    setSaving(true);
    try {
      const res = await api.put('/users/profile', {
        ...data,
        age: parseInt(data.age),
        height: parseFloat(data.height),
        weight: parseFloat(data.weight),
        target_weight: data.target_weight ? parseFloat(data.target_weight) : undefined,
        onboarding_completed: true,
      });
      updateUser(res.data);

      // Auto-create goal if applicable
      if (data.health_goals === 'lose_weight' && data.target_weight) {
        await api.post('/goals', {
          target_weight: parseFloat(data.target_weight),
          weekly_goal: -0.5,
        }).catch(() => {});
      }

      toast.success('Profile complete! Let\'s get started 🎉');
      navigate('/dashboard');
    } catch {
      toast.error('Failed to save profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-primary-50 flex flex-col px-6 py-12">
      {/* Progress */}
      <div className="flex gap-2 mb-8">
        {STEPS.map((s) => (
          <div
            key={s.id}
            className={`flex-1 h-1.5 rounded-full transition-all duration-300 ${
              s.id <= step ? 'bg-primary-500' : 'bg-gray-200'
            }`}
          />
        ))}
      </div>

      {/* Step Header */}
      <div className="mb-8">
        <p className="text-sm text-primary-500 font-semibold mb-1">
          Step {step} of {STEPS.length}
        </p>
        <h1 className="text-2xl font-bold text-gray-900">{STEPS[step - 1].title}</h1>
        <p className="text-gray-400 mt-1">{STEPS[step - 1].subtitle}</p>
      </div>

      {/* Step 1: Basic Info */}
      {step === 1 && (
        <div className="space-y-5">
          <div>
            <label className="text-sm font-medium text-gray-600 mb-2 block">Age</label>
            <input
              type="number"
              min="10"
              max="120"
              placeholder="e.g. 28"
              value={data.age}
              onChange={(e) => update('age', e.target.value)}
              className="input-field"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-600 mb-2 block">Gender</label>
            <div className="grid grid-cols-3 gap-3">
              {['male', 'female', 'other'].map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => update('gender', g)}
                  className={`py-3 rounded-2xl border text-sm font-medium capitalize transition-all ${
                    data.gender === g
                      ? 'bg-primary-500 border-primary-500 text-white'
                      : 'bg-white border-gray-200 text-gray-600 hover:border-primary-300'
                  }`}
                >
                  {g === 'male' ? '👨' : g === 'female' ? '👩' : '🧑'} {g}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-600 mb-2 block">Activity Level</label>
            <div className="space-y-2">
              {ACTIVITY_LEVELS.map((level) => (
                <button
                  key={level.value}
                  type="button"
                  onClick={() => update('activity_level', level.value)}
                  className={`w-full flex items-center gap-3 p-3 rounded-2xl border text-left transition-all ${
                    data.activity_level === level.value
                      ? 'bg-primary-50 border-primary-300 text-primary-700'
                      : 'bg-white border-gray-200 text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <span className="text-xl">{level.emoji}</span>
                  <div>
                    <p className="font-semibold text-sm">{level.label}</p>
                    <p className="text-xs text-gray-400">{level.desc}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Step 2: Body Stats */}
      {step === 2 && (
        <div className="space-y-5">
          <div>
            <label className="text-sm font-medium text-gray-600 mb-2 block">Height</label>
            <div className="relative">
              <input
                type="number"
                min="50"
                max="300"
                placeholder="e.g. 175"
                value={data.height}
                onChange={(e) => update('height', e.target.value)}
                className="input-field pr-12"
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 text-sm">cm</span>
            </div>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-600 mb-2 block">Current Weight</label>
            <div className="relative">
              <input
                type="number"
                min="20"
                max="500"
                step="0.1"
                placeholder="e.g. 75"
                value={data.weight}
                onChange={(e) => update('weight', e.target.value)}
                className="input-field pr-10"
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 text-sm">kg</span>
            </div>
          </div>

          {data.height && data.weight && (
            <div className="bg-primary-50 rounded-2xl p-4">
              <p className="text-sm text-gray-600">Your BMI</p>
              <p className="text-2xl font-bold text-primary-500">
                {(data.weight / ((data.height / 100) ** 2)).toFixed(1)}
              </p>
              <p className="text-xs text-gray-400 mt-1">
                {(() => {
                  const bmi = data.weight / ((data.height / 100) ** 2);
                  if (bmi < 18.5) return 'Underweight';
                  if (bmi < 25) return 'Normal weight ✓';
                  if (bmi < 30) return 'Overweight';
                  return 'Obese';
                })()}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Step 3: Goals */}
      {step === 3 && (
        <div className="space-y-5">
          <div>
            <label className="text-sm font-medium text-gray-600 mb-2 block">Primary Goal</label>
            <div className="grid grid-cols-2 gap-3">
              {GOALS.map((goal) => (
                <button
                  key={goal.value}
                  type="button"
                  onClick={() => update('health_goals', goal.value)}
                  className={`py-4 rounded-2xl border text-center transition-all ${
                    data.health_goals === goal.value
                      ? 'bg-primary-500 border-primary-500 text-white'
                      : 'bg-white border-gray-200 text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <span className="text-2xl block mb-1">{goal.emoji}</span>
                  <span className="text-sm font-medium">{goal.label}</span>
                </button>
              ))}
            </div>
          </div>

          {data.health_goals === 'lose_weight' && (
            <div>
              <label className="text-sm font-medium text-gray-600 mb-2 block">
                Target Weight (optional)
              </label>
              <div className="relative">
                <input
                  type="number"
                  min="20"
                  max="300"
                  step="0.1"
                  placeholder={`e.g. ${data.weight ? Math.round(parseFloat(data.weight) * 0.9) : 70}`}
                  value={data.target_weight}
                  onChange={(e) => update('target_weight', e.target.value)}
                  className="input-field pr-10"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 text-sm">kg</span>
              </div>
            </div>
          )}

          <div className="bg-gradient-to-r from-primary-500 to-primary-600 rounded-3xl p-5 text-white">
            <p className="font-semibold mb-1">You're almost there! 🎉</p>
            <p className="text-sm opacity-80">
              We'll create a personalized plan based on your profile to help you achieve your goal.
            </p>
          </div>
        </div>
      )}

      {/* Navigation */}
      <div className="mt-auto pt-8 flex gap-3">
        {step > 1 && (
          <button
            type="button"
            onClick={() => setStep((s) => s - 1)}
            className="btn-secondary flex-1"
          >
            Back
          </button>
        )}
        <button
          type="button"
          onClick={handleNext}
          disabled={saving}
          className="btn-primary flex-1"
        >
          {saving ? 'Saving...' : step === STEPS.length ? 'Get Started' : 'Continue'}
        </button>
      </div>
    </div>
  );
};

export default Onboarding;
