import React, { FC } from 'react';
import { useTranslation } from 'react-i18next';

import { theme } from '@/config/theme';
import type { TLoadState } from '@/utils/load-state';
import { EmptyData } from './EmptyData';
import { LoadingSpinner } from './LoadingSpinner';

interface ILoadStatusProps {
  state: Exclude<TLoadState, 'ready'>;
  /** The advice of the state `error`. */
  failureAdviceKey?: string;
  onRetry: () => void;
}

export const LoadStatus: FC<ILoadStatusProps> = ({
  state,
  failureAdviceKey = 'common:checkConnection',
  onRetry,
}) => {
  const { t } = useTranslation('common');

  if (state === 'loading') {
    return (
      <LoadingSpinner
        color={theme.colors.primary}
        backgroundColor={theme.colors.transparent}
      />
    );
  }

  if (state === 'notFound') {
    return (
      <EmptyData
        iconName="trash-2-outline"
        title={t('common:notFound.title')}
        subtitle={t('common:notFound.subtitle')}
      />
    );
  }

  return (
    <EmptyData
      iconName="alert-circle-outline"
      title={t('common:loadError.title')}
      subtitle={t(failureAdviceKey)}
      action={{ label: t('common:retry'), onPress: onRetry }}
    />
  );
};
