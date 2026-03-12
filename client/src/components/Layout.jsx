import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  HiOutlineHome,
  HiOutlinePlusCircle,
  HiOutlineFlag,
  HiOutlineChartBar,
  HiOutlineCog,
} from 'react-icons/hi';
import useAppStore from '../store/appStore';

const navItems = [
  { path: '/dashboard', label: 'Home', icon: HiOutlineHome },
  { path: '/log-meal', label: 'Log Meal', icon: HiOutlinePlusCircle },
  { path: '/goals', label: 'Goals', icon: HiOutlineFlag },
  { path: '/analytics', label: 'Analytics', icon: HiOutlineChartBar },
  { path: '/settings', label: 'Settings', icon: HiOutlineCog },
];

const Layout = ({ children }) => {
  const darkMode = useAppStore((s) => s.darkMode);
  const location = useLocation();

  return (
    <div className={darkMode ? 'dark' : ''}>
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex flex-col max-w-md mx-auto relative">
        {/* Main Content */}
        <main className="flex-1 overflow-y-auto pb-24 scrollbar-hide">
          {children}
        </main>

        {/* Bottom Navigation */}
        <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-white dark:bg-gray-900 border-t border-gray-100 dark:border-gray-800 px-2 py-1 z-50">
          <div className="flex justify-around items-center">
            {navItems.map(({ path, label, icon: Icon }) => {
              const isActive = location.pathname === path;
              return (
                <NavLink
                  key={path}
                  to={path}
                  className={`flex flex-col items-center gap-0.5 py-2 px-3 rounded-2xl transition-all duration-200 ${
                    isActive
                      ? 'text-primary-500'
                      : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'
                  }`}
                >
                  <Icon
                    className={`w-6 h-6 transition-transform duration-200 ${
                      isActive ? 'scale-110' : ''
                    }`}
                  />
                  <span
                    className={`text-xs font-medium ${
                      isActive ? 'text-primary-500' : 'text-gray-400'
                    }`}
                  >
                    {label}
                  </span>
                  {isActive && (
                    <div className="absolute bottom-1 w-1 h-1 bg-primary-500 rounded-full" />
                  )}
                </NavLink>
              );
            })}
          </div>
        </nav>
      </div>
    </div>
  );
};

export default Layout;
