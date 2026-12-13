import { firebaseAuth } from '../config/firebase';

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000';

let tokenProvider: (() => Promise<string>) | null = null;

export function setAuthTokenProvider(provider: (() => Promise<string>) | null) {
  tokenProvider = provider;
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export async function apiFetch<T>(
  path: string,
  options?: RequestInit
): Promise<T> {
  const headers = new Headers(options?.headers);
  if (firebaseAuth?.currentUser) {
    try {
      const token = await firebaseAuth.currentUser.getIdToken();
      headers.set('Authorization', `Bearer ${token}`);
    } catch {
      // Proceed without token if retrieval fails; backend will return 401
    }
  } else if (tokenProvider) {
    try {
      const token = await tokenProvider();
      headers.set('Authorization', `Bearer ${token}`);
    } catch {
      // Proceed without token if retrieval fails; backend will return 401
    }
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers,
    });
  } catch {
    throw new ApiError(
      'Unable to reach the LIFEBridge backend server. Please ensure it is running.',
      0
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  let data: unknown;
  try {
    data = await response.json();
  } catch {
    throw new ApiError('Invalid JSON response from server.', response.status);
  }

  if (!response.ok) {
    const errMsg =
      typeof data === 'object' &&
      data !== null &&
      'error' in data &&
      typeof (data as { error: unknown }).error === 'string'
        ? (data as { error: string }).error
        : `Request failed with status ${response.status}`;
    throw new ApiError(errMsg, response.status);
  }

  return data as T;
}
