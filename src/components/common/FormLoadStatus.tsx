import React, { FC } from 'react';
import type { ComponentProps } from 'react';
import { useTranslation } from 'react-i18next';

import { Header } from '@components/ui/Header';
import { useWriteThenClose } from '@hooks/common';
import { LoadStatus } from './LoadStatus';

type TFormLoadStatusProps = ComponentProps<typeof LoadStatus> & {
  title: string;
};

/** What stays in a `FormFrame` until the data of the form arrive. */
export const FormLoadStatus: FC<TFormLoadStatusProps> = ({
  title,
  ...loadStatusProps
}) => {
  const { t } = useTranslation('common');
  const { closePage } = useWriteThenClose();

  return (
    <>
      <Header
        left={{
          type: 'back',
          variant: 'text',
          text: t('common:cancel'),
          onPress: closePage,
        }}
        center={{ type: 'title', title }}
      />
      <LoadStatus {...loadStatusProps} />
    </>
  );
};
