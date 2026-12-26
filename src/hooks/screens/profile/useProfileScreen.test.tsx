import { act, renderHook, waitFor } from '@testing-library/react-native';

import { useAuthStore } from '@/stores';
import type { User } from '@/stores';
import { installFakeApi } from '@/test/fake-api';
import { useProfileScreen } from './useProfileScreen';

describe('useProfileScreen', () => {
  it('keeps the birth date when the user saves without a change', async () => {
    const birthDate = '1990-05-15T00:00:00.000Z';
    const savedUser = { id: 1, name: 'Ada', surname: 'Rossi', birthDate };
    useAuthStore.setState({ user: savedUser as unknown as User });
    const requests = installFakeApi(() => savedUser);
    const { result } = renderHook(() => useProfileScreen());

    await act(() => result.current.handleSubmit());

    await waitFor(() => expect(requests).toHaveLength(1));
    expect(requests[0].body).toMatchObject({ birthDate });
  });
});
