/** All business data goes through real HTTP requests, never localStorage mocks. */
export class APIError extends Error {
  constructor(message, status) { super(message); this.status = status; }
}

export async function api(path, options = {}) {
  let response;
  try {
    response = await fetch(`/api${path}`, {
      ...options,
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', 'X-TransitIn-Client': 'web', ...options.headers },
      signal: options.signal || AbortSignal.timeout(12000),
    });
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    throw new APIError('Tidak dapat terhubung ke server. Periksa server lalu coba lagi.', 0);
  }
  let data;
  try { data = await response.json(); }
  catch { throw new APIError('Respons server tidak valid. Coba lagi.', response.status); }
  if (!response.ok) throw new APIError(data.error || 'Permintaan gagal.', response.status);
  return data;
}

export const post = (path, body) => api(path, { method: 'POST', body: JSON.stringify(body) });
