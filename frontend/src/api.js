export const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8080";

// Your backend binds the whole database.Link struct from JSON.
// If its tag is different (e.g. "originalLink"), change this one constant:
export const ORIGINAL_LINK_FIELD = "original_link";

// Redirects are served at the root of the Go server: GET /:code
export const shortUrlFor = (code) => `${API_BASE}/${code}`;

// I can't see your Link struct's JSON tags, so accept common variants:
const pick = (obj, ...keys) => {
  for (const k of keys) if (obj?.[k] !== undefined && obj?.[k] !== null) return obj[k];
  return undefined;
};

export const getShortCode = (l) => pick(l, "short_link", "shortLink", "ShortLink") ?? "";
export const getOriginal  = (l) => pick(l, "original_link", "originalLink", "OriginalLink") ?? "";
export const getClicks    = (l) => pick(l, "click_count", "clickCount", "ClickCount") ?? 0;
export const getExpiresAt = (l) => pick(l, "expires_at", "expiresAt", "ExpiresAt") ?? null;
export const getLinkId    = (l) => pick(l, "id", "Id", "ID");

async function request(path, options = {}) {
  const headers = { "Content-Type": "application/json", ...(options.headers || {}) };
  const token = localStorage.getItem("token");
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  let data = null;
  try { data = await res.json(); } catch { /* non-JSON response */ }

  if (!res.ok) throw new Error(data?.error || `Request failed (${res.status})`);
  return data;
}

export const api = {
  register:   (body) => request("/api/auth/register", { method: "POST", body: JSON.stringify(body) }),
  login:      (body) => request("/api/auth/login",    { method: "POST", body: JSON.stringify(body) }),
  createLink: (url)  => request("/api/create", { method: "POST", body: JSON.stringify({ [ORIGINAL_LINK_FIELD]: url }) }),
  myLinks:    ()     => request("/api/links"),
  deleteLink: (id)   => request(`/api/links/${id}`, { method: "DELETE" }),
};
