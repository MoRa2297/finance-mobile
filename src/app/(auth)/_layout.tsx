import { useEffect } from 'react';
import { Redirect, Stack } from 'expo-router';
import { useQueryClient } from '@tanstack/react-query';
import { bankAccountKeys } from '@/stores/bank-account/bank-account.keys';
import { cardKeys } from '@/stores/card/card.keys';
import { categoryKeys } from '@/stores/category/category.keys';
import { lookupKeys } from '@/stores/lookup/lookup.keys';
import bankAccountService from '@/services/bank-account.service';
import cardService from '@/services/card.service';
import categoryService from '@/services/category.service';
import { lookupService } from '@/services';
import { useSessionStatus } from '@/stores';
import { ROUTES } from '@config/constants';
import { theme } from '@config/theme';

// Lookup data is mostly static — keep it fresh for a long time.
const LOOKUP_STALE_TIME = 1000 * 60 * 60 * 24; // 24h

export default function AuthLayout() {
  const queryClient = useQueryClient();
  const sessionStatus = useSessionStatus();

  useEffect(() => {
    if (sessionStatus !== 'signedIn') return;

    // Prefetch core data as soon as the user is authenticated.
    // These will be in cache when any screen needs them.
    queryClient.prefetchQuery({
      queryKey: bankAccountKeys.lists(),
      queryFn: () => bankAccountService.getBankAccounts(),
    });
    queryClient.prefetchQuery({
      queryKey: cardKeys.lists(),
      queryFn: () => cardService.getCards(),
    });
    queryClient.prefetchQuery({
      queryKey: categoryKeys.listByType(),
      queryFn: () => categoryService.getCategories(),
    });

    // Lookup data (colors, icons, bank/card types) — long stale time
    // because they change rarely.
    queryClient.prefetchQuery({
      queryKey: lookupKeys.colors(),
      queryFn: () => lookupService.getColors(),
      staleTime: LOOKUP_STALE_TIME,
    });
    queryClient.prefetchQuery({
      queryKey: lookupKeys.categoryIcons(),
      queryFn: () => lookupService.getCategoryIcons(),
      staleTime: LOOKUP_STALE_TIME,
    });
    queryClient.prefetchQuery({
      queryKey: lookupKeys.bankTypes(),
      queryFn: () => lookupService.getBankTypes(),
      staleTime: LOOKUP_STALE_TIME,
    });
    queryClient.prefetchQuery({
      queryKey: lookupKeys.bankAccountTypes(),
      queryFn: () => lookupService.getBankAccountTypes(),
      staleTime: LOOKUP_STALE_TIME,
    });
    queryClient.prefetchQuery({
      queryKey: lookupKeys.cardTypes(),
      queryFn: () => lookupService.getCardTypes(),
      staleTime: LOOKUP_STALE_TIME,
    });
  }, [queryClient, sessionStatus]);

  if (sessionStatus === 'reading') return null;
  if (sessionStatus === 'signedOut') return <Redirect href={ROUTES.LOGIN} />;

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
        animationDuration: 250,
        gestureEnabled: true,
        contentStyle: { backgroundColor: theme.colors.primaryBK },
      }}>
      <Stack.Screen name="(tabs)" options={{ animation: 'none' }} />

      <Stack.Screen
        name="transaction"
        options={{
          animation: 'slide_from_bottom',
          animationDuration: 280,
          gestureEnabled: true,
          gestureDirection: 'vertical',
        }}
      />

      <Stack.Screen name="profile" />
      <Stack.Screen name="categories" />

      <Stack.Screen name="bank-accounts/index" />
      <Stack.Screen name="bank-accounts/bank-account-detail" />
      <Stack.Screen name="bank-accounts/bank-account-form" />

      <Stack.Screen name="bank-cards/index" />
      <Stack.Screen name="bank-cards/bank-card-detail" />
      <Stack.Screen name="bank-cards/bank-card-form" />

      <Stack.Screen name="recurring-rules/index" />
      <Stack.Screen name="recurring-rules/recurring-rule-form" />

      <Stack.Screen name="budgets/new-budget" />
      <Stack.Screen name="budgets/edit-budget" />
    </Stack>
  );
}
