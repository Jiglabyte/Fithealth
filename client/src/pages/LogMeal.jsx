import React, { useState, useEffect } from 'react';
import { HiOutlineSearch, HiPlus, HiOutlineCamera, HiOutlineX, HiOutlineCheck } from 'react-icons/hi';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import toast from 'react-hot-toast';

const MEAL_TYPES = ['breakfast', 'lunch', 'dinner', 'snack'];

const LogMeal = () => {
  const navigate = useNavigate();
  const [mealType, setMealType] = useState('breakfast');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [selectedItems, setSelectedItems] = useState([]);
  const [commonFoods, setCommonFoods] = useState([]);
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 10) setMealType('breakfast');
    else if (hour < 14) setMealType('lunch');
    else if (hour < 19) setMealType('dinner');
    else setMealType('snack');

    api.get('/nutrition/common').then((res) => setCommonFoods(res.data)).catch(() => {});
  }, []);

  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await api.get(`/nutrition/search?q=${encodeURIComponent(searchQuery)}`);
        setSearchResults(res.data);
      } catch {
        setSearchResults([]);
      } finally {
        setSearching(false);
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const addItem = (food) => {
    const existing = selectedItems.find((i) => i.name === food.name);
    if (existing) {
      setSelectedItems((prev) =>
        prev.map((i) => i.name === food.name ? { ...i, quantity: i.quantity + 1 } : i)
      );
    } else {
      setSelectedItems((prev) => [...prev, { ...food, quantity: 1 }]);
    }
    setSearchQuery('');
    setSearchResults([]);
    toast.success(`${food.name} added`);
  };

  const removeItem = (name) => {
    setSelectedItems((prev) => prev.filter((i) => i.name !== name));
  };

  const updateQuantity = (name, qty) => {
    if (qty <= 0) { removeItem(name); return; }
    setSelectedItems((prev) =>
      prev.map((i) => i.name === name ? { ...i, quantity: qty } : i)
    );
  };

  const totalCalories = selectedItems.reduce((sum, i) => sum + i.calories * i.quantity, 0);

  const handleSave = async () => {
    if (selectedItems.length === 0) {
      toast.error('Please add at least one food item');
      return;
    }
    setSaving(true);
    try {
      await api.post('/meals', {
        meal_type: mealType,
        food_items: selectedItems,
        notes,
      });
      toast.success('Meal logged successfully!');
      navigate('/dashboard');
    } catch {
      toast.error('Failed to log meal');
    } finally {
      setSaving(false);
    }
  };

  const displayFoods = searchQuery ? searchResults : commonFoods;

  return (
    <div className="px-4 pt-12 pb-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Log Meal</h1>
        <button onClick={() => navigate(-1)} className="p-2 text-gray-400 hover:text-gray-600">
          <HiOutlineX className="w-6 h-6" />
        </button>
      </div>

      {/* Meal Type Selector */}
      <div className="flex gap-2 mb-5 overflow-x-auto scrollbar-hide pb-1">
        {MEAL_TYPES.map((type) => (
          <button
            key={type}
            onClick={() => setMealType(type)}
            className={`flex-shrink-0 px-4 py-2 rounded-2xl text-sm font-semibold transition-all duration-200 ${
              mealType === type
                ? 'bg-primary-500 text-white shadow-sm'
                : 'bg-white dark:bg-gray-800 text-gray-500 dark:text-gray-400 border border-gray-100 dark:border-gray-700'
            }`}
          >
            {type.charAt(0).toUpperCase() + type.slice(1)}
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="relative mb-4">
        <HiOutlineSearch className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        <input
          type="text"
          placeholder="Search foods..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="input-field pl-11"
        />
        {searching && (
          <div className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
        )}
      </div>

      {/* AI Scan Button */}
      <button className="w-full flex items-center justify-center gap-2 py-3 mb-5 border-2 border-dashed border-primary-300 dark:border-primary-700 rounded-2xl text-primary-500 font-medium text-sm hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors">
        <HiOutlineCamera className="w-5 h-5" />
        Scan Food with AI
        <span className="text-xs bg-primary-100 text-primary-600 px-2 py-0.5 rounded-full ml-1">Beta</span>
      </button>

      {/* Food list */}
      {displayFoods.length > 0 && (
        <div className="mb-5">
          <p className="text-xs text-gray-400 font-medium uppercase tracking-wide mb-2">
            {searchQuery ? 'Search Results' : 'Common Foods'}
          </p>
          <div className="space-y-2">
            {displayFoods.map((food, idx) => (
              <div
                key={idx}
                className="card py-3 flex items-center justify-between hover:shadow-card-hover cursor-pointer"
                onClick={() => addItem(food)}
              >
                <div>
                  <p className="font-medium text-gray-800 dark:text-white text-sm">{food.name}</p>
                  <p className="text-xs text-gray-400">{food.serving_size}</p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <p className="text-sm font-bold text-primary-500">{food.calories} kcal</p>
                    <p className="text-xs text-gray-400">P:{food.protein}g C:{food.carbs}g F:{food.fats}g</p>
                  </div>
                  <div className="w-8 h-8 bg-primary-50 dark:bg-primary-900/30 rounded-xl flex items-center justify-center">
                    <HiPlus className="w-4 h-4 text-primary-500" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Selected Items */}
      {selectedItems.length > 0 && (
        <div className="mb-5">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs text-gray-400 font-medium uppercase tracking-wide">
              Added Items
            </p>
            <p className="text-sm font-bold text-primary-500">{Math.round(totalCalories)} kcal total</p>
          </div>
          <div className="space-y-2">
            {selectedItems.map((item) => (
              <div key={item.name} className="card py-3 flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-800 dark:text-white text-sm">{item.name}</p>
                  <p className="text-xs text-gray-400">
                    {Math.round(item.calories * item.quantity)} kcal
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => updateQuantity(item.name, item.quantity - 1)}
                    className="w-7 h-7 bg-gray-100 dark:bg-gray-700 rounded-xl text-gray-600 dark:text-gray-300 flex items-center justify-center font-bold text-lg leading-none"
                  >
                    −
                  </button>
                  <span className="text-sm font-semibold w-5 text-center text-gray-800 dark:text-white">
                    {item.quantity}
                  </span>
                  <button
                    onClick={() => updateQuantity(item.name, item.quantity + 1)}
                    className="w-7 h-7 bg-gray-100 dark:bg-gray-700 rounded-xl text-gray-600 dark:text-gray-300 flex items-center justify-center font-bold text-lg leading-none"
                  >
                    +
                  </button>
                  <button
                    onClick={() => removeItem(item.name)}
                    className="ml-1 text-red-400 hover:text-red-600"
                  >
                    <HiOutlineX className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Notes */}
      <div className="mb-6">
        <textarea
          placeholder="Add notes (optional)..."
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={2}
          className="input-field resize-none"
        />
      </div>

      {/* Save Button */}
      <button
        onClick={handleSave}
        disabled={saving || selectedItems.length === 0}
        className="btn-primary w-full flex items-center justify-center gap-2"
      >
        {saving ? (
          <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
        ) : (
          <HiOutlineCheck className="w-5 h-5" />
        )}
        {saving ? 'Saving...' : `Log ${mealType.charAt(0).toUpperCase() + mealType.slice(1)}`}
      </button>
    </div>
  );
};

export default LogMeal;
