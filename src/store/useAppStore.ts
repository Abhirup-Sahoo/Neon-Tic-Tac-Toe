import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { UserProfile } from '../types';

interface AppSettings {
  theme: 'dark' | 'light' | 'auto';
  boardTheme: 'glass' | 'neon' | 'cyber' | 'minimal';
  pieceTheme: 'classic' | 'neon' | 'electric';
  musicVolume: number;
  sfxVolume: number;
  vibrationEnabled: boolean;
  isMuted: boolean;
  bgmEnabled: boolean;
}

interface AppState {
  user: UserProfile | null;
  settings: AppSettings;
  setUser: (user: UserProfile | null) => void;
  updateSettings: (settings: Partial<AppSettings>) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      user: null,
      settings: {
        theme: 'auto',
        boardTheme: 'neon',
        pieceTheme: 'neon',
        musicVolume: 50,
        sfxVolume: 80,
        vibrationEnabled: true,
        isMuted: false,
        bgmEnabled: true,
      },
      setUser: (user) => set({ user }),
      updateSettings: (newSettings) =>
        set((state) => ({
          settings: { ...state.settings, ...newSettings },
        })),
    }),
    {
      name: 'tic-tac-toe-settings',
    }
  )
);
