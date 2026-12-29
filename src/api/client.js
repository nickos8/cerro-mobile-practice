import axios from 'axios';

// 10.0.2.2 is how the Android emulator reaches this laptop.
export const api = axios.create({ baseURL: 'http://10.0.2.2:3000', timeout: 5000 });

// The session store calls this once, so this file doesn't need to import the store.
export function connectSession({ getToken, onSignedOut }) {
  api.interceptors.request.use((config) => {
    const token = getToken();
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  });

  api.interceptors.response.use(undefined, (error) => {
    // A 401 on login only means a wrong password.
    if (error.response?.status === 401 && error.config.url !== '/api/login') onSignedOut();
    return Promise.reject(error);
  });
}

// Tells the callback after every call whether the server could be reached.
export function watchConnection(onChange) {
  api.interceptors.response.use(
    (response) => {
      onChange(true);
      return response;
    },
    (error) => {
      onChange(!!error.response);
      return Promise.reject(error);
    }
  );
}

export function errorMessage(error) {
  if (error.response) return error.response.data?.message ?? 'Something went wrong. Try again.';
  if (error.isAxiosError) return "Can't reach the server";
  return 'Something went wrong. Try again.';
}
