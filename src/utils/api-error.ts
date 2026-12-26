export const getStatusCode = (error: unknown): number | undefined => {
  if (typeof error !== 'object' || error === null) return undefined;
  if (!('statusCode' in error)) return undefined;
  return typeof error.statusCode === 'number' ? error.statusCode : undefined;
};

export const isNotFoundError = (error: unknown): boolean =>
  getStatusCode(error) === 404;

/** A 4xx answer stays the same at the next try, except "too many requests". */
export const isRetryableError = (error: unknown): boolean => {
  const statusCode = getStatusCode(error);
  if (statusCode === undefined || statusCode === 429) return true;
  return statusCode < 400 || statusCode >= 500;
};
