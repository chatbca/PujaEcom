import { create } from 'zustand';

export const useUiStore = create((set, get) => ({
  mode: localStorage.getItem('puja_theme') || 'light',
  sidebarOpen: true,
  language: localStorage.getItem('puja_lang') || 'en',

  toggleTheme: () => {
    const next = get().mode === 'light' ? 'dark' : 'light';
    localStorage.setItem('puja_theme', next);
    set({ mode: next });
  },

  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),

  toggleLanguage: (lang) => {
    const next = lang || (get().language === 'en' ? 'kn' : 'en');
    localStorage.setItem('puja_lang', next);
    set({ language: next });
  },
}));
