import { authSelectors } from './auth.selectors';
import { useAuthStore } from './useAuthStore';
import { useSessionReadStore } from './useSessionReadStore';

export type TSessionStatus = 'reading' | 'signedIn' | 'signedOut';

export const useSessionStatus = (): TSessionStatus => {
  const isSessionRead = useSessionReadStore(state => state.isSessionRead);
  const isAuthenticated = useAuthStore(authSelectors.isAuthenticated);

  if (!isSessionRead) return 'reading';
  return isAuthenticated ? 'signedIn' : 'signedOut';
};
