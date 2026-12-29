import type { NetworkMode } from '@tanstack/react-query';

// Without a network the error arrives now. By default the request would wait,
// and start by itself when the network returns.
export const FAIL_WITHOUT_NETWORK: NetworkMode = 'always';
