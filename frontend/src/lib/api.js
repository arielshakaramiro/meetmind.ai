// Client API tipis di atas fetch. Menyisipkan JWT & menangani error.
const TOKEN_KEY = "aes_token";

export const tokenStore = {
  get: () =>localStorage.getItem(TOKEN_KEY),
  set: (t) =>localStorage.setItem(TOKEN_KEY, t),
  clear: () =>localStorage.removeItem(TOKEN_KEY),
};

class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

async function request(path, { method = "GET", body, auth = true } = {}) {
  const headers = { "Content-Type": "application/json"};
  if (auth) {
    const token = tokenStore.get();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`/api${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  let data = null;
  const text = await res.text();
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }

  if (!res.ok) {
    const detail =
      (data && data.detail) || `Request gagal (${res.status})`;
    throw new ApiError(
      Array.isArray(detail) ? detail[0]?.msg || "Input tidak valid": detail,
      res.status
    );
  }
  return data;
}

export const api = {
  get: (p, opts) =>request(p, { ...opts, method: "GET"}),
  post: (p, body, opts) =>request(p, { ...opts, method: "POST", body }),
};

export { ApiError };
