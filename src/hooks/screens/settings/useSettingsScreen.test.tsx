import { act, renderHook } from '@testing-library/react-native';

import '@/i18n';
import { useAuthStore } from '@/stores';
import { FakeApiFailure, installFakeApi } from '@/test/fake-api';
import { useSettingsScreen } from './useSettingsScreen';

jest.mock('expo-router', () => ({ useRouter: () => ({ push: jest.fn() }) }));

const openDeleteAlert = () => {
  const { result } = renderHook(() => useSettingsScreen());
  act(() => result.current.handleTabChange('profile'));
  const deleteRow = result.current.currentMenu?.rows.find(
    row => row.iconName === 'person-delete-outline',
  );
  act(() => deleteRow?.callback?.());
  return result;
};

beforeEach(() => {
  useAuthStore.setState({ token: 'token', isAuthenticated: true });
});

describe('useSettingsScreen, on the deletion of the account', () => {
  it('keeps the user signed in and shows the error when the deletion fails', async () => {
    installFakeApi(() => {
      throw new FakeApiFailure(500);
    });
    const result = openDeleteAlert();

    await act(() => result.current.handleDeleteAccountConfirm());

    expect(result.current.deleteAlertVisible).toBe(true);
    expect(result.current.hasDeleteError).toBe(true);
    expect(useAuthStore.getState().isAuthenticated).toBe(true);
  });

  it('deletes the account and signs the user out', async () => {
    const requests = installFakeApi(() => ({ message: 'deleted' }));
    const result = openDeleteAlert();

    await act(() => result.current.handleDeleteAccountConfirm());

    expect(requests).toMatchObject([
      { method: 'delete', url: '/auth/profile' },
    ]);
    expect(useAuthStore.getState().isAuthenticated).toBe(false);
  });
});
