import React from 'react';

const MacroBar = ({ label, current, target, color, unit = 'g' }) => {
  const percent = target ? Math.min((current / target) * 100, 100) : 0;

  return (
    <div className="space-y-1">
      <div className="flex justify-between items-center">
        <span className="text-xs font-medium text-gray-500 dark:text-gray-400">{label}</span>
        <span className="text-xs font-semibold text-gray-700 dark:text-gray-200">
          {Math.round(current)}{unit}
          {target && <span className="text-gray-400 font-normal"> / {target}{unit}</span>}
        </span>
      </div>
      <div className="h-2 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-700 ease-out`}
          style={{ width: `${percent}%`, backgroundColor: color }}
        />
      </div>
    </div>
  );
};

export default MacroBar;
