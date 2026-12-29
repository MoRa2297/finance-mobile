import React from 'react';
import type { FC, PropsWithChildren } from 'react';
import { ActionSheetProvider } from '@expo/react-native-action-sheet';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

export const testQueryClient = new QueryClient({
  defaultOptions: {
    // As in the app, a screen that opens again shows the data it already has.
    queries: { retry: false, staleTime: Infinity },
    // `clear()` does not stop the timer of a finished mutation.
    mutations: { gcTime: Infinity },
  },
});

// The timers of the queries keep the test process alive, so they end here.
afterEach(() => {
  cleanup();
  testQueryClient.clear();
});

/** The providers that the app gives to its screens. */
export const AppProviders: FC<PropsWithChildren> = ({ children }) => (
  <QueryClientProvider client={testQueryClient}>
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 390, height: 844 },
        insets: { top: 0, right: 0, bottom: 0, left: 0 },
      }}>
      <ActionSheetProvider>
        <>{children}</>
      </ActionSheetProvider>
    </SafeAreaProvider>
  </QueryClientProvider>
);
