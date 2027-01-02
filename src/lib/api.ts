const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || ''
).replace(/\/+$/, '');

export const apiUrl = (path: string) => {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${API_BASE_URL}${cleanPath}`;
};

export const apiFetch = (
  input: RequestInfo | URL,
  init?: RequestInit
) => {
  if (typeof input === 'string' && input.startsWith('/api/')) {
    return fetch(apiUrl(input), init);
  }

  return fetch(input, init);
};