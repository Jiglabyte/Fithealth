import React from 'react';

const CalorieRing = ({ consumed, target, size = 160 }) => {
  const radius = (size - 20) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = Math.min(consumed / target, 1);
  const strokeDashoffset = circumference - progress * circumference;
  const remaining = Math.max(0, target - consumed);
  const isOver = consumed > target;

  const getColor = () => {
    const ratio = consumed / target;
    if (ratio <= 1.0) return '#10b981'; // green
    if (ratio <= 1.15) return '#f59e0b'; // yellow
    return '#ef4444'; // red
  };

  return (
    <div className="flex flex-col items-center">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          {/* Background circle */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#e5e7eb"
            strokeWidth={12}
          />
          {/* Progress circle */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={getColor()}
            strokeWidth={12}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            style={{ transition: 'stroke-dashoffset 0.8s ease' }}
          />
        </svg>
        {/* Center text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-bold text-gray-900 dark:text-white">
            {Math.round(consumed)}
          </span>
          <span className="text-xs text-gray-400">kcal</span>
        </div>
      </div>
      <div className="mt-2 text-center">
        <p className="text-sm text-gray-500 dark:text-gray-400">
          {isOver ? (
            <span className="text-red-500 font-medium">
              {Math.round(consumed - target)} kcal over
            </span>
          ) : (
            <span className="text-gray-500 dark:text-gray-400">
              <span className="font-semibold text-gray-700 dark:text-gray-200">
                {Math.round(remaining)}
              </span>{' '}
              kcal remaining
            </span>
          )}
        </p>
        <p className="text-xs text-gray-400">of {target} kcal goal</p>
      </div>
    </div>
  );
};

export default CalorieRing;
