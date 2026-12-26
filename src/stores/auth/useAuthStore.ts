import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { authService } from '@/services';
import type { AuthState, RegisterPayload, User } from '@/stores';
import { queryClient } from '@config/queryClient';
import {
  AUTH_INITIAL_STATE,
  AUTH_STORAGE_KEY,
} from '@stores/auth/auth.constants';
import { useSessionReadStore } from '@stores/auth/useSessionReadStore';

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      ...AUTH_INITIAL_STATE,

      login: async (email: string, password: string) => {
        set({ isLoading: true, error: null });
        try {
          const { accessToken, user } = await authService.login(
            email,
            password,
          );
          const { token: _, ...cleanUser } = user;
          queryClient.clear();
          set({
            user: cleanUser,
            token: accessToken,
            isAuthenticated: true,
            isLoading: false,
          });
        } catch (error) {
          set({
            isLoading: false,
            error: error instanceof Error ? error.message : 'Login failed',
          });
          throw error;
        }
      },

      register: async (payload: RegisterPayload) => {
        set({ isLoading: true, error: null });
        try {
          const { accessToken, user } = await authService.register(payload);
          const { token: _, ...cleanUser } = user;
          queryClient.clear();
          set({
            user: cleanUser,
            token: accessToken,
            isAuthenticated: true,
            isLoading: false,
          });
        } catch (error) {
          set({
            isLoading: false,
            error: error instanceof Error ? error.message : 'Register failed',
          });
          throw error;
        }
      },

      logout: () => {
        queryClient.clear();
        set(AUTH_INITIAL_STATE);
      },

      setUser: (user: User) => {
        set({ user, isAuthenticated: true, error: null });
      },

      updateUser: (updates: Partial<User>) => {
        const currentUser = get().user;
        if (currentUser) set({ user: { ...currentUser, ...updates } });
      },

      clearError: () => set({ error: null }),

      reset: () => set(AUTH_INITIAL_STATE),
    }),
    {
      name: AUTH_STORAGE_KEY,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: state => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
      // zustand calls this also when the read fails. `onFinishHydration` does not.
      onRehydrateStorage: () => () =>
        useSessionReadStore.setState({ isSessionRead: true }),
    },
  ),
);
