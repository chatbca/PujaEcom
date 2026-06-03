import { create } from 'zustand';

export const useUiStore = create((set) => ({
  mode: localStorage.getItem('theme_mode') || 'light',
  sidebarOpen: true,
  
  toggleTheme: () => set((state) => {
    const newMode = state.mode === 'light' ? 'dark' : 'light';
    localStorage.setItem('theme_mode', newMode);
    return { mode: newMode };
  }),
  
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  setSidebarOpen: (isOpen) => set({ sidebarOpen: isOpen }),
}));
