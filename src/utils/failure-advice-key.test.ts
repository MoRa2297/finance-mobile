import {
  getFailureAdviceKey,
  getLoadFailureAdviceKey,
} from './failure-advice-key';

const serverError = Object.assign(new Error(), { statusCode: 500 });

describe('getFailureAdviceKey', () => {
  it.each([
    {
      failure: 'no answer',
      error: { error: 'GENERAL' },
      adviceKey: 'common:checkConnection',
    },
    {
      failure: 'an error of the server',
      error: serverError,
      adviceKey: 'common:tryLater',
    },
    {
      failure: 'too many requests',
      error: { error: 'RATE_LIMITED', statusCode: 429 },
      adviceKey: 'common:tryLater',
    },
    {
      failure: 'a refusal, which stays the same at the next try',
      error: { error: 'VALIDATION', statusCode: 400 },
      adviceKey: 'common:requestRefused',
    },
  ])('gives $adviceKey after $failure', ({ error, adviceKey }) => {
    expect(getFailureAdviceKey(error)).toBe(adviceKey);
  });
});

describe('getLoadFailureAdviceKey', () => {
  it('blames the server when it answered with an error', () => {
    expect(
      getLoadFailureAdviceKey({ error: serverError, isPaused: false }),
    ).toBe('common:tryLater');
  });

  it('blames the network when it is missing after an error of the server', () => {
    expect(
      getLoadFailureAdviceKey({ error: serverError, isPaused: true }),
    ).toBe('common:checkConnection');
  });
});
