let csrfTokenCache = "";

export function setCsrfToken(token) {
  if (token) csrfTokenCache = token;
}

function getCookie(name) {
  const match = document.cookie.match(new RegExp(`(^| )${name}=([^;]+)`));
  return match ? decodeURIComponent(match[2]) : "";
}

async function request(url, options = {}) {
  const method = (options.method || "GET").toUpperCase();
  const headers = new Headers(options.headers || {});
  const isFormData = options.body instanceof FormData;

  if (!isFormData && options.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (!["GET", "HEAD", "OPTIONS"].includes(method)) {
    const token = csrfTokenCache || getCookie("csrftoken");
    if (token) headers.set("X-CSRFToken", token);
  }

  let res;
  try {
    res = await fetch(url, {
      credentials: "include",
      ...options,
      headers,
    });
  } catch {
    const err = new Error("Sem conexão com o servidor. Verifique se o backend está rodando.");
    err.status = 0;
    throw err;
  }

  const data = await res.json().catch(() => ({}));
  if (data?.csrfToken) setCsrfToken(data.csrfToken);

  if (!res.ok) {
    let message = data?.error;
    if (!message) {
      if ([502, 503, 504].includes(res.status)) {
        message = "O servidor não está respondendo (erro " + res.status + "). Verifique se o backend Django está rodando em http://127.0.0.1:8000.";
      } else if (res.status === 403) {
        message = "Requisição bloqueada (CSRF). Recarregue a página e tente novamente.";
      } else {
        message = `Erro ${res.status}`;
      }
    }
    const err = new Error(message);
    err.status = res.status;
    throw err;
  }
  return data;
}

export const api = {
  me: () => request("/api/me/"),
  login: (username, password) =>
    request("/api/auth/login/", {
      method: "POST",
      body: JSON.stringify({ username, password }),
    }),
  register: (username, password, email = "") =>
    request("/api/auth/register/", {
      method: "POST",
      body: JSON.stringify({ username, password, email }),
    }),
  logout: () => request("/api/auth/logout/", { method: "POST" }),
  feed: (tab = "for-you") => request(`/api/feed/?tab=${encodeURIComponent(tab)}`),
  createPost: (formData) =>
    request("/api/posts/create/", { method: "POST", body: formData }),
  toggleLike: (postId) =>
    request(`/api/posts/${postId}/like/`, { method: "POST" }),
  commentPost: (postId, content) =>
    request(`/api/posts/${postId}/comment/`, {
      method: "POST",
      body: JSON.stringify({ content }),
    }),
  toggleFollow: (userId) =>
    request(`/api/users/${userId}/follow/`, { method: "POST" }),
  discover: (q = "") => request(`/api/discover/?q=${encodeURIComponent(q)}`),
  messages: (userId) =>
    request(`/api/messages/${userId ? `?user=${userId}` : ""}`),
  sendMessage: (userId, content) =>
    request("/api/messages/", {
      method: "POST",
      body: JSON.stringify({ user_id: userId, content }),
    }),
  activities: () => request("/api/activities/"),
  profile: (username = "") =>
    request(username ? `/api/profile/${encodeURIComponent(username)}/` : "/api/profile/"),
  updateProfile: (formData) =>
    request("/api/profile/", { method: "POST", body: formData }),
};

