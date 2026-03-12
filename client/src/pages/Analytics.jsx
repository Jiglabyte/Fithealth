import React, { useState, useEffect } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';
import api from '../utils/api';
import LoadingSpinner from '../components/LoadingSpinner';
import { format, subDays } from 'date-fns';

ChartJS.register(
  CategoryScale, LinearScale, PointElement, LineElement,
  BarElement, Title, Tooltip, Legend, Filler
);

const TABS = ['Weight', 'Calories', 'Macros'];

const Analytics = () => {
  const [activeTab, setActiveTab] = useState('Weight');
  const [weightLogs, setWeightLogs] = useState([]);
  const [calorieLogs, setCalorieLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const thirtyDaysAgo = subDays(new Date(), 30).toISOString();

      const [weightRes, mealsRes] = await Promise.all([
        api.get(`/weight?limit=30`),
        api.get(`/meals?limit=100`),
      ]);

      setWeightLogs(weightRes.data);

      // Aggregate calories by day from meals
      const dailyCalories = {};
      mealsRes.data.meals.forEach((meal) => {
        const day = new Date(meal.created_at).toISOString().split('T')[0];
        if (!dailyCalories[day]) dailyCalories[day] = { calories: 0, protein: 0, carbs: 0, fats: 0 };
        dailyCalories[day].calories += meal.total_calories;
        dailyCalories[day].protein += meal.macros?.protein || 0;
        dailyCalories[day].carbs += meal.macros?.carbs || 0;
        dailyCalories[day].fats += meal.macros?.fats || 0;
      });

      const last14Days = Array.from({ length: 14 }, (_, i) => {
        const d = subDays(new Date(), 13 - i);
        return format(d, 'yyyy-MM-dd');
      });

      setCalorieLogs(
        last14Days.map((date) => ({
          date,
          ...( dailyCalories[date] || { calories: 0, protein: 0, carbs: 0, fats: 0 }),
        }))
      );
    } catch {
      // silent fail
    } finally {
      setLoading(false);
    }
  };

  const chartOptions = {
    responsive: true,
    plugins: { legend: { display: false } },
    scales: {
      x: { grid: { display: false }, ticks: { font: { size: 11 } } },
      y: { grid: { color: '#f3f4f6' }, ticks: { font: { size: 11 } } },
    },
  };

  const weightChartData = {
    labels: weightLogs.map((l) => format(new Date(l.recorded_at), 'MMM d')),
    datasets: [{
      data: weightLogs.map((l) => l.weight),
      borderColor: '#10b981',
      backgroundColor: 'rgba(16, 185, 129, 0.1)',
      fill: true,
      tension: 0.4,
      pointRadius: 4,
      pointBackgroundColor: '#10b981',
    }],
  };

  const calorieChartData = {
    labels: calorieLogs.map((l) => format(new Date(l.date), 'MMM d')),
    datasets: [{
      data: calorieLogs.map((l) => Math.round(l.calories)),
      backgroundColor: calorieLogs.map((l) => l.calories > 2000 ? '#ef4444' : '#10b981'),
      borderRadius: 8,
      borderSkipped: false,
    }],
  };

  const macroChartData = {
    labels: calorieLogs.slice(-7).map((l) => format(new Date(l.date), 'EEE')),
    datasets: [
      {
        label: 'Protein',
        data: calorieLogs.slice(-7).map((l) => Math.round(l.protein)),
        backgroundColor: '#3b82f6',
        borderRadius: 4,
      },
      {
        label: 'Carbs',
        data: calorieLogs.slice(-7).map((l) => Math.round(l.carbs)),
        backgroundColor: '#f97316',
        borderRadius: 4,
      },
      {
        label: 'Fats',
        data: calorieLogs.slice(-7).map((l) => Math.round(l.fats)),
        backgroundColor: '#ec4899',
        borderRadius: 4,
      },
    ],
  };

  const avgCalories = calorieLogs.length
    ? Math.round(calorieLogs.reduce((s, l) => s + l.calories, 0) / calorieLogs.filter(l => l.calories > 0).length || 1)
    : 0;

  const weightChange = weightLogs.length >= 2
    ? (weightLogs[weightLogs.length - 1].weight - weightLogs[0].weight).toFixed(1)
    : null;

  if (loading) return <LoadingSpinner fullScreen />;

  return (
    <div className="px-4 pt-12 pb-4 space-y-5">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Analytics</h1>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 gap-3">
        <div className="card">
          <p className="text-xs text-gray-400 mb-1">Avg. Daily Calories</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-white">{avgCalories}</p>
          <p className="text-xs text-gray-400">kcal / day</p>
        </div>
        <div className="card">
          <p className="text-xs text-gray-400 mb-1">Weight Change</p>
          <p className={`text-2xl font-bold ${weightChange < 0 ? 'text-primary-500' : weightChange > 0 ? 'text-red-500' : 'text-gray-900 dark:text-white'}`}>
            {weightChange !== null ? `${weightChange > 0 ? '+' : ''}${weightChange}` : '—'}
          </p>
          <p className="text-xs text-gray-400">kg (30 days)</p>
        </div>
      </div>

      {/* Tab Selector */}
      <div className="flex gap-2">
        {TABS.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 py-2 rounded-2xl text-sm font-semibold transition-all ${
              activeTab === tab
                ? 'bg-primary-500 text-white'
                : 'bg-white dark:bg-gray-800 text-gray-500 border border-gray-100 dark:border-gray-700'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Charts */}
      <div className="card">
        {activeTab === 'Weight' && (
          <>
            <h3 className="text-sm font-semibold text-gray-600 dark:text-gray-300 mb-4">
              Weight Trend (last 30 days)
            </h3>
            {weightLogs.length > 1 ? (
              <Line data={weightChartData} options={chartOptions} />
            ) : (
              <div className="flex flex-col items-center py-8 text-center">
                <span className="text-3xl mb-2">⚖️</span>
                <p className="text-gray-400 text-sm">Log your weight to see trends</p>
              </div>
            )}
          </>
        )}

        {activeTab === 'Calories' && (
          <>
            <h3 className="text-sm font-semibold text-gray-600 dark:text-gray-300 mb-4">
              Daily Calorie Intake (14 days)
            </h3>
            {calorieLogs.some((l) => l.calories > 0) ? (
              <Bar data={calorieChartData} options={chartOptions} />
            ) : (
              <div className="flex flex-col items-center py-8 text-center">
                <span className="text-3xl mb-2">📊</span>
                <p className="text-gray-400 text-sm">Log meals to see your calorie trends</p>
              </div>
            )}
          </>
        )}

        {activeTab === 'Macros' && (
          <>
            <h3 className="text-sm font-semibold text-gray-600 dark:text-gray-300 mb-4">
              Macronutrients (last 7 days)
            </h3>
            <div className="flex gap-3 mb-3">
              {[{ color: '#3b82f6', label: 'Protein' }, { color: '#f97316', label: 'Carbs' }, { color: '#ec4899', label: 'Fats' }].map(({ color, label }) => (
                <div key={label} className="flex items-center gap-1.5">
                  <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: color }} />
                  <span className="text-xs text-gray-500">{label}</span>
                </div>
              ))}
            </div>
            {calorieLogs.some((l) => l.protein > 0) ? (
              <Bar data={macroChartData} options={{ ...chartOptions, plugins: { legend: { display: false } } }} />
            ) : (
              <div className="flex flex-col items-center py-8 text-center">
                <span className="text-3xl mb-2">🥗</span>
                <p className="text-gray-400 text-sm">Log meals to see macro breakdown</p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Analytics;
