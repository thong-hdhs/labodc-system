const viteEnv = (
  import.meta as unknown as { env?: Record<string, string | undefined> }
).env;

const rawOrigin = viteEnv?.VITE_API_ORIGIN?.trim();

export const API_ORIGIN =
  rawOrigin === '/' || rawOrigin === 'same-origin'
    ? ''
    : rawOrigin?.replace(/\/$/, '') || 'http://localhost:3001';

export const API_BASE = `${API_ORIGIN}/api/v1`;
