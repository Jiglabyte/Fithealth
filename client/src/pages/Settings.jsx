import React, { useState } from 'react';
import {
  HiOutlineUser,
  HiOutlineMoon,
  HiOutlineSun,
  HiOutlineLogout,
  HiOutlineTrash,
  HiOutlineScale,
  HiOutlinePlusCircle,
} from 'react-icons/hi';
import useAuthStore from '../store/authStore';
import useAppStore from '../store/appStore';
import api from '../utils/api';
import toast from 'react-hot-toast';

const ACTIVITY_LEVELS = [
  { value: 'sedentary', label: 'Sedentary', desc: 'Little or no exercise' },
  { value: 'lightly_active', label: 'Lightly Active', desc: '1-3 days/week' },
  { value: 'moderately_active', label: 'Moderately Active', desc: '3-5 days/week' },
  { value: 'very_active', label: 'Very Active', desc: '6-7 days/week' },
  { value: 'extremely_active', label: 'Extremely Active', desc: 'Very intense exercise' },
];

const Settings = () => {
  const { user, logout, updateUser } = useAuthStore();
  const { darkMode, toggleDarkMode } = useAppStore();

  const [editing, setEditing] = useState(false);
  const [weightLog, setWeightLog] = useState({ weight: '', notes: '' });
  const [logingWeight, setLoggingWeight] = useState(false);
  const [showWeightForm, setShowWeightForm] = useState(false);

  const [profileData, setProfileData] = useState({
    name: user?.name || '',
    age: user?.age || '',
    height: user?.height || '',
    weight: user?.weight || '',
    gender: user?.gender || '',
    activity_level: user?.activity_level || 'sedentary',
  });

  const [saving, setSaving] = useState(false);

  const handleSaveProfile = async () => {
    setSaving(true);
    try {
      const res = await api.put('/users/profile', profileData);
      updateUser(res.data);
      toast.success('Profile updated!');
      setEditing(false);
    } catch {
      toast.error('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleLogWeight = async (e) => {
    e.preventDefault();
    if (!weightLog.weight) return;
    setLoggingWeight(true);
    try {
      await api.post('/weight', { weight: parseFloat(weightLog.weight), notes: weightLog.notes });
      await api.put('/users/profile', { weight: parseFloat(weightLog.weight) });
      updateUser({ weight: parseFloat(weightLog.weight) });
      toast.success('Weight logged!');
      setShowWeightForm(false);
      setWeightLog({ weight: '', notes: '' });
    } catch {
      toast.error('Failed to log weight');
    } finally {
      setLoggingWeight(false);
    }
  };

  const handleLogout = () => {
    logout();
    window.location.href = '/login';
  };

  const bmi = user?.weight && user?.height
    ? (user.weight / ((user.height / 100) ** 2)).toFixed(1)
    : null;

  const getBMILabel = (bmi) => {
    if (!bmi) return null;
    if (bmi < 18.5) return { label: 'Underweight', color: 'text-blue-500' };
    if (bmi < 25) return { label: 'Normal', color: 'text-primary-500' };
    if (bmi < 30) return { label: 'Overweight', color: 'text-yellow-500' };
    return { label: 'Obese', color: 'text-red-500' };
  };

  const bmiInfo = getBMILabel(parseFloat(bmi));

  return (
    <div className="px-4 pt-12 pb-4 space-y-5">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Settings</h1>

      {/* Profile Card */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
              <HiOutlineUser className="w-6 h-6 text-primary-500" />
            </div>
            <div>
              <p className="font-semibold text-gray-800 dark:text-white">{user?.name}</p>
              <p className="text-sm text-gray-400">{user?.email}</p>
            </div>
          </div>
          <button
            onClick={() => setEditing(!editing)}
            className="text-sm text-primary-500 font-medium"
          >
            {editing ? 'Cancel' : 'Edit'}
          </button>
        </div>

        {editing ? (
          <div className="space-y-3">
            <input
              type="text"
              placeholder="Name"
              value={profileData.name}
              onChange={(e) => setProfileData((p) => ({ ...p, name: e.target.value }))}
              className="input-field"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                type="number"
                placeholder="Age"
                value={profileData.age}
                onChange={(e) => setProfileData((p) => ({ ...p, age: e.target.value }))}
                className="input-field"
              />
              <select
                value={profileData.gender}
                onChange={(e) => setProfileData((p) => ({ ...p, gender: e.target.value }))}
                className="input-field"
              >
                <option value="">Gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="relative">
                <input
                  type="number"
                  placeholder="Height"
                  value={profileData.height}
                  onChange={(e) => setProfileData((p) => ({ ...p, height: e.target.value }))}
                  className="input-field pr-10"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 text-sm">cm</span>
              </div>
              <div className="relative">
                <input
                  type="number"
                  placeholder="Weight"
                  value={profileData.weight}
                  onChange={(e) => setProfileData((p) => ({ ...p, weight: e.target.value }))}
                  className="input-field pr-10"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 text-sm">kg</span>
              </div>
            </div>
            <select
              value={profileData.activity_level}
              onChange={(e) => setProfileData((p) => ({ ...p, activity_level: e.target.value }))}
              className="input-field"
            >
              {ACTIVITY_LEVELS.map((l) => (
                <option key={l.value} value={l.value}>{l.label} — {l.desc}</option>
              ))}
            </select>
            <button
              onClick={handleSaveProfile}
              disabled={saving}
              className="btn-primary w-full"
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: 'Age', value: user?.age ? `${user.age} yrs` : '—' },
              { label: 'Height', value: user?.height ? `${user.height} cm` : '—' },
              { label: 'Weight', value: user?.weight ? `${user.weight} kg` : '—' },
            ].map(({ label, value }) => (
              <div key={label} className="bg-gray-50 dark:bg-gray-700 rounded-2xl p-3 text-center">
                <p className="text-xs text-gray-400 mb-1">{label}</p>
                <p className="font-semibold text-gray-800 dark:text-white text-sm">{value}</p>
              </div>
            ))}
          </div>
        )}

        {/* BMI */}
        {bmi && !editing && (
          <div className="mt-3 pt-3 border-t border-gray-50 dark:border-gray-700 flex items-center justify-between">
            <span className="text-sm text-gray-500">BMI</span>
            <span className={`text-sm font-bold ${bmiInfo?.color}`}>
              {bmi} — {bmiInfo?.label}
            </span>
          </div>
        )}
      </div>

      {/* Log Weight */}
      <div className="card">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-50 dark:bg-blue-900/30 rounded-2xl flex items-center justify-center">
              <HiOutlineScale className="w-5 h-5 text-blue-500" />
            </div>
            <div>
              <p className="font-medium text-gray-800 dark:text-white text-sm">Log Weight</p>
              <p className="text-xs text-gray-400">
                Current: {user?.weight ? `${user.weight} kg` : 'Not set'}
              </p>
            </div>
          </div>
          <button
            onClick={() => setShowWeightForm(!showWeightForm)}
            className="w-8 h-8 bg-primary-50 dark:bg-primary-900/30 rounded-xl flex items-center justify-center text-primary-500"
          >
            <HiOutlinePlusCircle className="w-5 h-5" />
          </button>
        </div>

        {showWeightForm && (
          <form onSubmit={handleLogWeight} className="mt-4 space-y-3">
            <div className="relative">
              <input
                type="number"
                step="0.1"
                placeholder="Weight"
                value={weightLog.weight}
                onChange={(e) => setWeightLog((p) => ({ ...p, weight: e.target.value }))}
                className="input-field pr-10"
                required
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 text-sm">kg</span>
            </div>
            <input
              type="text"
              placeholder="Notes (optional)"
              value={weightLog.notes}
              onChange={(e) => setWeightLog((p) => ({ ...p, notes: e.target.value }))}
              className="input-field"
            />
            <button type="submit" disabled={logingWeight} className="btn-primary w-full">
              {logingWeight ? 'Logging...' : 'Log Weight'}
            </button>
          </form>
        )}
      </div>

      {/* Appearance */}
      <div className="card">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gray-100 dark:bg-gray-700 rounded-2xl flex items-center justify-center">
              {darkMode ? (
                <HiOutlineMoon className="w-5 h-5 text-gray-600 dark:text-gray-300" />
              ) : (
                <HiOutlineSun className="w-5 h-5 text-yellow-500" />
              )}
            </div>
            <div>
              <p className="font-medium text-gray-800 dark:text-white text-sm">Dark Mode</p>
              <p className="text-xs text-gray-400">{darkMode ? 'On' : 'Off'}</p>
            </div>
          </div>
          <button
            onClick={toggleDarkMode}
            className={`relative w-12 h-6 rounded-full transition-colors duration-200 ${
              darkMode ? 'bg-primary-500' : 'bg-gray-200'
            }`}
          >
            <div
              className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform duration-200 ${
                darkMode ? 'translate-x-7' : 'translate-x-1'
              }`}
            />
          </button>
        </div>
      </div>

      {/* Account Actions */}
      <div className="card space-y-1">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 py-3 text-left text-gray-700 dark:text-gray-300 hover:text-red-500 transition-colors"
        >
          <HiOutlineLogout className="w-5 h-5" />
          <span className="font-medium text-sm">Sign Out</span>
        </button>
        <div className="border-t border-gray-50 dark:border-gray-700" />
        <button className="w-full flex items-center gap-3 py-3 text-left text-red-400 hover:text-red-600 transition-colors">
          <HiOutlineTrash className="w-5 h-5" />
          <span className="font-medium text-sm">Delete Account</span>
        </button>
      </div>

      <p className="text-center text-xs text-gray-300 dark:text-gray-600 pb-2">
        FitHealth v1.0.0 · Made with ❤️
      </p>
    </div>
  );
};

export default Settings;
