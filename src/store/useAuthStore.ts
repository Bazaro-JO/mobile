import * as SecureStore from 'expo-secure-store';
import { create } from 'zustand';
import {
  registerUnauthorizedHandler,
  setAuthTokenMemory,
  TOKEN_STORAGE_KEY,
} from '../api/client';
import { userApi } from '../api/endpoints';
import type { UserProfile } from '../api/types';

interface AuthState {
  token: string | null;
  user: UserProfile | null;
  isHydrated: boolean;
  isAuthenticated: boolean;
  wishlistIds: string[];
  setSession: (token: string, user: UserProfile) => Promise<void>;
  setUser: (user: UserProfile | null) => void;
  setWishlistIds: (ids: string[]) => void;
  toggleWishlistIdLocal: (pid: string) => void;
  hydrate: () => Promise<void>;
  signOut: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  token: null,
  user: null,
  isHydrated: false,
  isAuthenticated: false,
  wishlistIds: [],

  setSession: async (token, user) => {
    setAuthTokenMemory(token);
    try {
      await SecureStore.setItemAsync(TOKEN_STORAGE_KEY, token);
    } catch {
      // Ignore on unsupported environments
    }
    set({
      token,
      user,
      isAuthenticated: true,
      wishlistIds: Array.isArray(user?.wishlist) ? user.wishlist : [],
    });
  },

  setUser: (user) =>
    set({
      user,
      wishlistIds: Array.isArray(user?.wishlist) ? user.wishlist : get().wishlistIds,
    }),

  setWishlistIds: (ids) => set({ wishlistIds: ids }),

  toggleWishlistIdLocal: (pid) => {
    const current = get().wishlistIds;
    const exists = current.includes(pid);
    set({
      wishlistIds: exists ? current.filter((id) => id !== pid) : [...current, pid],
    });
  },

  hydrate: async () => {
    registerUnauthorizedHandler(() => {
      set({ token: null, user: null, isAuthenticated: false, wishlistIds: [] });
    });

    try {
      const token = await SecureStore.getItemAsync(TOKEN_STORAGE_KEY);
      if (token) {
        setAuthTokenMemory(token);
        try {
          const profile = await userApi.getProfile();
          set({
            token,
            user: profile,
            isAuthenticated: true,
            wishlistIds: Array.isArray(profile?.wishlist) ? profile.wishlist : [],
            isHydrated: true,
          });
          return;
        } catch {
          await SecureStore.deleteItemAsync(TOKEN_STORAGE_KEY);
          setAuthTokenMemory(null);
        }
      }
    } catch {
      // Ignore secure store errors
    }
    set({ token: null, user: null, isAuthenticated: false, isHydrated: true });
  },

  signOut: async () => {
    setAuthTokenMemory(null);
    try {
      await SecureStore.deleteItemAsync(TOKEN_STORAGE_KEY);
    } catch {
      // Ignore
    }
    set({ token: null, user: null, isAuthenticated: false, wishlistIds: [] });
  },
}));
