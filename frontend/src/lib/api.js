// Client API tipis di atas fetch: menyisipkan JWT dan menyeragamkan error.
import { getLang, tr } from "./i18n.js";

const TOKEN_KEY = "aes_token";

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (t) => localStorage.setItem(TOKEN_KEY, t),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

async function send(path, { method = "GET", body, auth = true } = {}) {
  const isForm = body instanceof FormData;
  const headers = { "Accept-Language": getLang() };
  if (body && !isForm) headers["Content-Type"] = "application/json";
  const token = auth ? tokenStore.get() : null;
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`/api${path}`, {
    method,
    headers,
    body: isForm || !body ? body : JSON.stringify(body),
  });
  if (res.ok) return res;
  throw toError(res.status, await res.json().catch(() => null), token);
}

function toError(status, data, token) {
  if (status === 401 && token) {
    tokenStore.clear();
    window.location.assign("/login");
  }
  const fallback = status === 413 ? tr("The file is too large to upload.", "File terlalu besar untuk diupload.") : tr(`Request failed (${status})`, `Request gagal (${status})`);
  const detail = data?.detail || fallback;
  return new ApiError(Array.isArray(detail) ? detail[0]?.msg || tr("Invalid input", "Input tidak valid") : detail, status);
}

const json = async (res) => (res.status === 204 ? null : res.json());

// XHR dipakai karena fetch tidak melaporkan progres unggahan.
function upload(path, form, onProgress) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    const token = tokenStore.get();
    xhr.open("POST", `/api${path}`);
    xhr.setRequestHeader("Accept-Language", getLang());
    if (token) xhr.setRequestHeader("Authorization", `Bearer ${token}`);
    xhr.responseType = "json";
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(Math.round((e.loaded / e.total) * 100));
    xhr.upload.onload = () => onProgress(100);
    xhr.onload = () => (xhr.status < 300 ? resolve(xhr.response) : reject(toError(xhr.status, xhr.response, token)));
    xhr.onerror = () => reject(new ApiError(tr("Connection lost. Try again.", "Koneksi terputus. Coba lagi."), 0));
    xhr.send(form);
  });
}

export const api = {
  upload,
  get: (path, opts) => send(path, { ...opts, method: "GET" }).then(json),
  post: (path, body, opts) => send(path, { ...opts, method: "POST", body }).then(json),
  stream: (path, body) => send(path, { method: "POST", body }),
};
