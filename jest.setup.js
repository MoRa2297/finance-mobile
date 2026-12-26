// When axios loads, it cancels a stream that Node has already locked. Expo's
// `ReadableStream` rejects that call and stops the test process.
Object.defineProperty(globalThis, 'ReadableStream', {
  value: require('node:stream/web').ReadableStream,
});

// i18next prints an advertisement when this flag is absent.
globalThis.__i18next_supportNoticeShown = true;

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
