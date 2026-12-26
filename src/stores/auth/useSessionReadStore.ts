import { create } from 'zustand';

interface ISessionReadState {
  isSessionRead: boolean;
}

// Not in `useAuthStore`: each change there writes on the device, and after a
// failed read it would replace the saved session with an empty one.
export const useSessionReadStore = create<ISessionReadState>(() => ({
  isSessionRead: false,
}));
