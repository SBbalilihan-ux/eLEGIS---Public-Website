// In production the API is served from the same Vercel project under /api, so
// no env var is needed; in dev it's a separate Express process on :4000.
const BASE_URL =
  import.meta.env.VITE_API_BASE_URL || (import.meta.env.DEV ? "http://localhost:4000/api" : "/api");

async function request(path, params = {}) {
  // The base is ignored when BASE_URL is absolute, and resolves "/api" when it isn't.
  const url = new URL(`${BASE_URL}${path}`, window.location.origin);
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      url.searchParams.set(key, value);
    }
  });

  const res = await fetch(url.toString());
  const body = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(body.error || `Request failed (${res.status})`);
  }
  return body;
}

export const api = {
  home: {
    stats: () => request("/home/stats"),
    feed: (params) => request("/home/feed", params),
  },
  legislative: {
    list: (type, params) => request(`/legislative/${type}`, params),
    detail: (type, id) => request(`/legislative/${type}/${id}`),
    downloadUrl: (type, id) => `${BASE_URL}/legislative/${type}/${id}/download`,
  },
  councilors: {
    current: (params) => request("/councilors/current", params),
    previous: (params) => request("/councilors/previous", params),
    profile: (id) => request(`/councilors/${id}`),
  },
  about: () => request("/about"),
};
