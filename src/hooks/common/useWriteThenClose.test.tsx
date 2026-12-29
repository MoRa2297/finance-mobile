import { act, renderHook } from '@testing-library/react-native';
import { useMutation } from '@tanstack/react-query';

import { AppProviders } from '@/test/app-providers';
import { useWriteThenClose } from './useWriteThenClose';

const mockGoBack = jest.fn();
const mockNavigation = {
  addListener: () => jest.fn(),
  setOptions: jest.fn(),
};
jest.mock('expo-router', () => ({
  useRouter: () => ({ back: mockGoBack }),
  useNavigation: () => mockNavigation,
}));

/** A page with a save and a deletion, and answers that the test gives. */
const renderPage = () => {
  const startedWrites: { succeed: () => void; fail: () => void }[] = [];
  const write = () =>
    new Promise<void>((resolve, reject) => {
      startedWrites.push({ succeed: resolve, fail: () => reject(new Error()) });
    });

  const usePage = () => {
    const save = useMutation({ mutationFn: write });
    const deletion = useMutation({ mutationFn: write });
    const { closePage, writeThenClose } = useWriteThenClose();
    return {
      handleSave: () =>
        writeThenClose({ mutate: save.mutate, variables: undefined }),
      handleDelete: () =>
        writeThenClose({ mutate: deletion.mutate, variables: undefined }),
      handleCancel: closePage,
    };
  };

  const page = renderHook(usePage, { wrapper: AppProviders });
  const press = (action: keyof ReturnType<typeof usePage>) =>
    act(async () => page.result.current[action]());
  const answer = (result: 'succeed' | 'fail') =>
    act(async () => startedWrites[startedWrites.length - 1][result]());

  return { startedWrites, press, answer, leavePage: page.unmount };
};

beforeEach(() => mockGoBack.mockClear());

describe('useWriteThenClose', () => {
  it('does not start a second write, or close, during the first one', async () => {
    const { startedWrites, press, answer } = renderPage();

    await press('handleSave');
    await press('handleDelete');
    await press('handleCancel');

    expect(startedWrites).toHaveLength(1);
    expect(mockGoBack).toHaveBeenCalledTimes(0);
    await answer('succeed');
    expect(mockGoBack).toHaveBeenCalledTimes(1);
  });

  it('does nothing more after the page is closed', async () => {
    const { startedWrites, press } = renderPage();

    await press('handleCancel');
    await press('handleCancel');
    await press('handleSave');

    expect(mockGoBack).toHaveBeenCalledTimes(1);
    expect(startedWrites).toHaveLength(0);
  });

  it('stops the swipe of iOS only during a write', async () => {
    const { press, answer } = renderPage();

    await press('handleSave');
    expect(mockNavigation.setOptions).toHaveBeenLastCalledWith({
      gestureEnabled: false,
    });
    await answer('fail');

    expect(mockNavigation.setOptions).toHaveBeenLastCalledWith({
      gestureEnabled: true,
    });
  });

  it('gives the swipe back when another form takes the page', async () => {
    const { press, leavePage } = renderPage();
    await press('handleSave');

    leavePage();

    expect(mockNavigation.setOptions).toHaveBeenLastCalledWith({
      gestureEnabled: true,
    });
  });

  it('accepts another write after a failure', async () => {
    const { startedWrites, press, answer } = renderPage();
    await press('handleSave');
    await answer('fail');
    expect(mockGoBack).toHaveBeenCalledTimes(0);

    await press('handleSave');

    expect(startedWrites).toHaveLength(2);
  });

  it('does not close another page when the person left during the write', async () => {
    const { press, answer, leavePage } = renderPage();
    await press('handleSave');
    leavePage();

    await answer('succeed');

    expect(mockGoBack).toHaveBeenCalledTimes(0);
  });
});
