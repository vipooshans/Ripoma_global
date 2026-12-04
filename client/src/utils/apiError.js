/**
 * Turn an Axios error into a message that is safe to show to customers.
 * Never surfaces raw strings like "Request failed with status code 429".
 */

const RAW_AXIOS_MESSAGE = /^(Request failed with status code \d+|Network Error|timeout of \d+ms exceeded)$/i;

export const isRateLimitError = (err) => err?.response?.status === 429;

/** Errors that are about the connection/server, not about what the user entered. */
export const isTransientApiError = (err) => {
  if (!err) return false;
  if (!err.response) return true; // network error / timeout / CORS
  const status = err.response.status;
  return status === 429 || status === 408 || status >= 500;
};

export const getFriendlyStatusMessage = (err) => {
  if (!err) return '';
  if (!err.response) {
    if (err.code === 'ECONNABORTED') return 'The request timed out. Please check your connection and try again.';
    return 'Could not reach the server. Please check your connection and try again.';
  }
  const status = err.response.status;
  if (status === 429) {
    const retryAfter = Number(err.response.headers?.['retry-after']);
    if (Number.isFinite(retryAfter) && retryAfter > 0 && retryAfter <= 120) {
      return `Too many requests. Please wait ${retryAfter} second${retryAfter === 1 ? '' : 's'} and try again.`;
    }
    return 'Too many requests. Please wait a moment and try again.';
  }
  if (status === 408) return 'The request timed out. Please try again.';
  if (status >= 500) return 'Our server is having trouble right now. Please try again in a moment.';
  return '';
};

export const getApiErrorMessage = (err, fallback = 'Something went wrong. Please try again.') => {
  const friendly = getFriendlyStatusMessage(err);
  // For transient errors always prefer our wording over server/edge text (may be HTML).
  if (friendly && isTransientApiError(err)) {
    const serverMsg = err?.response?.data?.message;
    if (isRateLimitError(err) && typeof serverMsg === 'string' && serverMsg && !RAW_AXIOS_MESSAGE.test(serverMsg) && serverMsg.length < 160) {
      return serverMsg;
    }
    return friendly;
  }
  const data = err?.response?.data;
  const serverMsg =
    (typeof data?.message === 'string' && data.message) ||
    (typeof data?.error === 'string' && data.error.includes(' ') && data.error) ||
    '';
  if (serverMsg && !RAW_AXIOS_MESSAGE.test(serverMsg)) return serverMsg;
  if (err?.message && !RAW_AXIOS_MESSAGE.test(err.message) && !err.isAxiosError) return err.message;
  return friendly || fallback;
};
