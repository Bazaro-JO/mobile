import { create, AxiosError } from 'axios';
import * as SecureStore from 'expo-secure-store';

export const TOKEN_STORAGE_KEY = 'bazaro_auth_token';

const BASE_URL = process.env.EXPO_PUBLIC_API_URL || (__DEV__ ? 'http://localhost:8000/api' : undefined);

if (!BASE_URL) {
  throw new Error('EXPO_PUBLIC_API_URL is required. Configure it for the selected EAS environment.');
}

let memoryToken: string | null = null;
let onUnauthorizedCallback: (() => void) | null = null;

export function setAuthTokenMemory(token: string | null) {
  memoryToken = token;
}

export function registerUnauthorizedHandler(cb: () => void) {
  onUnauthorizedCallback = cb;
}

export const apiClient = create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use(async (config) => {
  if (!memoryToken) {
    try {
      memoryToken = await SecureStore.getItemAsync(TOKEN_STORAGE_KEY);
    } catch {
      // Ignore secure store errors on unsupported web environments
    }
  }
  if (memoryToken) {
    config.headers.Authorization = `Bearer ${memoryToken}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<{ message?: string }>) => {
    if (error.response?.status === 401) {
      memoryToken = null;
      try {
        await SecureStore.deleteItemAsync(TOKEN_STORAGE_KEY);
      } catch {
        // Ignore
      }
      onUnauthorizedCallback?.();
    }
    const message =
      error.response?.data?.message || error.message || 'Something went wrong';
    return Promise.reject(new Error(message));
  }
);

/**
 * Unwraps standard Bazaro `apiResponse(success, message, data)` envelopes
 * as well as legacy flat payloads.
 */
export function unwrapData<T>(payload: any): T {
  if (payload && typeof payload === 'object' && 'data' in payload && 'success' in payload) {
    return payload.data as T;
  }
  return payload as T;
}
