import { isRetryableError } from './api-error';

describe('isRetryableError', () => {
  it.each([
    { error: { error: 'NOT_FOUND', statusCode: 404 }, expected: false },
    { error: { error: 'RATE_LIMITED', statusCode: 429 }, expected: true },
    { error: { error: 'GENERAL', statusCode: 500 }, expected: true },
    { error: { error: 'GENERAL', message: 'no answer' }, expected: true },
  ])('answers $expected for $error', ({ error, expected }) => {
    expect(isRetryableError(error)).toBe(expected);
  });
});
