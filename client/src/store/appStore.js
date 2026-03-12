import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const useAppStore = create(
  persist(
    (set) => ({
      darkMode: false,
      selectedDate: new Date().toISOString().split('T')[0],

      toggleDarkMode: () => set((state) => ({ darkMode: !state.darkMode })),
      setSelectedDate: (date) => set({ selectedDate: date }),
    }),
    {
      name: 'fithealth-app',
      partialize: (state) => ({ darkMode: state.darkMode }),
    }
  )
);

export default useAppStore;
