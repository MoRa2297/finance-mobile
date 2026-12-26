import React from 'react';
import { StyleSheet } from 'react-native';

import { theme } from '@/config/theme';
import { ScreenContainer } from '@components/ui/ScreenContainer';
import { TopRoundedContainer } from '@components/ui/TopRoundedContainer';
import { Header } from '@components/ui/Header';
import { LoadStatus } from '@components/common';
import { BalanceSummary } from '@components/screens/home';
import { useHomeScreen } from '@hooks/screens/home';

export default function HomeScreen() {
  const {
    user,
    balance,
    loadState,
    moneyIsVisible,
    handleRetryLoad,
    handleToggleMoneyVisibility,
  } = useHomeScreen();

  return (
    <ScreenContainer
      style={styles.container}
      horizontalPadding={false}
      statusBarBackground={theme.colors.primaryBK}>
      <TopRoundedContainer height="35%" paddingTop={10}>
        <Header
          left={{
            type: 'avatar',
            source: user?.imageUrl ?? undefined,
            onPress: () => {},
          }}
          right={{
            type: 'visibility',
            isVisible: moneyIsVisible,
            onToggle: handleToggleMoneyVisibility,
          }}
        />
        {loadState === 'ready' ? (
          <BalanceSummary balance={balance} moneyIsVisible={moneyIsVisible} />
        ) : (
          <LoadStatus state={loadState} onRetry={handleRetryLoad} />
        )}
      </TopRoundedContainer>

      {/* TODO: Add transactions list, charts, etc. */}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.secondaryBK,
  },
});
