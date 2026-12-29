import React, { FC } from 'react';
import { useTranslation } from 'react-i18next';

import { EmptyData } from './EmptyData';

interface IOutdatedListNoticeProps {
  failureAdviceKey: string;
  isRetrying: boolean;
  onRetry: () => void;
}

export const OutdatedListNotice: FC<IOutdatedListNoticeProps> = ({
  failureAdviceKey,
  isRetrying,
  onRetry,
}) => {
  const { t } = useTranslation('common');

  return (
    <EmptyData
      variant="inline"
      title={t('common:outdatedList.title')}
      subtitle={t(failureAdviceKey)}
      action={{
        label: t('common:retry'),
        onPress: onRetry,
        isLoading: isRetrying,
      }}
    />
  );
};
