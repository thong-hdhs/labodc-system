const viteEnv = (
  import.meta as unknown as { env?: Record<string, string | undefined> }
).env;

export const API_ORIGIN =
  viteEnv?.VITE_API_ORIGIN?.replace(/\/$/, '') || 'http://localhost:3001';

export const API_BASE = `${API_ORIGIN}/api/v1`;
