const getStatusCode = (error: unknown): number | undefined => {
  if (typeof error !== 'object' || error === null) return undefined;
  if (!('statusCode' in error)) return undefined;
  return typeof error.statusCode === 'number' ? error.statusCode : undefined;
};

export const isNotFoundError = (error: unknown): boolean =>
  getStatusCode(error) === 404;

export const isConflictError = (error: unknown): boolean =>
  getStatusCode(error) === 409;

/** `api-client` gives a status code to each error that the server answered. */
export const isUnansweredError = (error: unknown): boolean =>
  getStatusCode(error) === undefined;

/** A 4xx answer stays the same at the next try, except "too many requests". */
export const isRetryableError = (error: unknown): boolean => {
  const statusCode = getStatusCode(error);
  if (statusCode === undefined || statusCode === 429) return true;
  return statusCode < 400 || statusCode >= 500;
};
