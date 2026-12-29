import { useEffect, useRef } from 'react';
import type { UseMutateFunction } from '@tanstack/react-query';
import { useNavigation, useRouter } from 'expo-router';

interface IWrite<TVariables> {
  mutate: UseMutateFunction<unknown, Error, TVariables, unknown>;
  variables: TVariables;
  /** The failures that leave things as the person wants them. */
  isAlreadyDone?: (error: unknown) => boolean;
}

export type TWriteThenClose = <TVariables>(write: IWrite<TVariables>) => void;

/**
 * One write at a time, then the page closes. During a write the page does not
 * close, or nobody would read why the write failed. A form needs a single
 * instance, for all its writes and for its "Cancel".
 */
export const useWriteThenClose = () => {
  const router = useRouter();
  const navigation = useNavigation();
  // `isPending` changes at the next render, too late for a second fast tap.
  const isWritingRef = useRef(false);
  const isClosedRef = useRef(false);

  const setIsWriting = (isWriting: boolean) => {
    isWritingRef.current = isWriting;
    navigation.setOptions({ gestureEnabled: !isWriting });
  };

  // The back button of Android. `gestureEnabled` stops the swipe of iOS.
  useEffect(() => {
    const stopListening = navigation.addListener('beforeRemove', event => {
      if (isWritingRef.current) event.preventDefault();
    });

    return () => {
      stopListening();
      // A link can put another form on the same route during a write.
      if (isWritingRef.current) navigation.setOptions({ gestureEnabled: true });
    };
  }, [navigation]);

  const closePage = () => {
    if (isWritingRef.current || isClosedRef.current) return;
    isClosedRef.current = true;
    router.back();
  };

  const writeThenClose: TWriteThenClose = ({
    mutate,
    variables,
    isAlreadyDone = () => false,
  }) => {
    if (isWritingRef.current || isClosedRef.current) return;
    setIsWriting(true);

    // `mutate` does not call these after the page is gone, so a late answer
    // cannot close another page (`query-core/src/mutationObserver.ts:164`).
    mutate(variables, {
      onSuccess: () => {
        setIsWriting(false);
        closePage();
      },
      onError: error => {
        setIsWriting(false);
        if (isAlreadyDone(error)) closePage();
      },
    });
  };

  return { closePage, writeThenClose };
};
