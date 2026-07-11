import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL as string;

export const TOKEN_STORAGE_KEY = 'eval_tp_token';

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setToken(token: string | null): void {
  if (token) {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  }
}

export const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/ld+json',
    Accept: 'application/ld+json',
  },
});

apiClient.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      setToken(null);
      if (!window.location.pathname.startsWith('/login')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  },
);

export async function login(email: string, password: string): Promise<string> {
  const response = await axios.post<{ token: string }>(
    `${API_URL}/api/login_check`,
    { email, password },
    { headers: { 'Content-Type': 'application/json' } },
  );
  return response.data.token;
}

/** Extracts the numeric id from a Hydra "@id" IRI such as "/api/apprenants/3". */
export function idFromIri(iri: string): number {
  const parts = iri.split('/');
  return Number(parts[parts.length - 1]);
}
