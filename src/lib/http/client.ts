import axios, { AxiosError } from 'axios';

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

/** Same-origin client: every call goes through this app's route handlers. */
export const http = axios.create({
  baseURL: '/api',
  timeout: 15_000,
  withCredentials: true,
  headers: { Accept: 'application/json' },
});

let redirecting = false;

http.interceptors.response.use(
  (res) => res,
  (error: AxiosError<{ message?: string }>) => {
    const status = error.response?.status ?? 0;
    const isAuthCall = error.config?.url?.startsWith('/auth/');

    // Any 401 outside the auth endpoints means the session is gone: send the
    // user back to sign in once, and keep where they were.
    if (status === 401 && !isAuthCall && typeof window !== 'undefined' && !redirecting) {
      redirecting = true;
      const next = window.location.pathname + window.location.search;
      // A full navigation on purpose: it drops every in-memory cache and socket.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.assign(`/login?expired=1&next=${encodeURIComponent(next)}`);
    }

    const message =
      error.response?.data?.message ??
      (error.code === 'ECONNABORTED'
        ? 'The request timed out.'
        : status === 0
          ? 'You appear to be offline.'
          : error.message);
    return Promise.reject(new ApiError(message, status));
  }
);
