import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { DEFAULT_BASE_CURRENCY } from '../utils/currency';

export interface SavedAddress {
  id: string;
  label: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  country: string;
  state?: string;
  zip?: string;
}

interface SettingsState {
  themeMode: 'system' | 'light' | 'dark';
  direction: 'ltr' | 'rtl';
  currency: string;
  rate: number;
  recentSearches: string[];
  savedAddresses: SavedAddress[];
  setThemeMode: (mode: 'system' | 'light' | 'dark') => void;
  setDirection: (dir: 'ltr' | 'rtl') => void;
  setCurrency: (currency: string, rate: number) => void;
  addRecentSearch: (query: string) => void;
  clearRecentSearches: () => void;
  saveAddress: (address: SavedAddress) => void;
  removeAddress: (id: string) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set, get) => ({
      themeMode: 'system',
      direction: 'ltr',
      currency: DEFAULT_BASE_CURRENCY,
      rate: 1,
      recentSearches: [],
      savedAddresses: [],

      setThemeMode: (themeMode) => set({ themeMode }),
      setDirection: (direction) => set({ direction }),
      setCurrency: (currency, rate) => set({ currency, rate }),

      addRecentSearch: (query) => {
        const clean = query.trim();
        if (!clean) return;
        const filtered = get().recentSearches.filter(
          (q) => q.toLowerCase() !== clean.toLowerCase()
        );
        set({ recentSearches: [clean, ...filtered].slice(0, 10) });
      },

      clearRecentSearches: () => set({ recentSearches: [] }),

      saveAddress: (address) => {
        const existing = get().savedAddresses.filter((a) => a.id !== address.id);
        set({ savedAddresses: [address, ...existing] });
      },

      removeAddress: (id) => {
        set({ savedAddresses: get().savedAddresses.filter((a) => a.id !== id) });
      },
    }),
    {
      name: 'bazaro-settings-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
