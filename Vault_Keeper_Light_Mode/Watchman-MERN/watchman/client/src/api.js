const API = `${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api`;

async function request(path, options = {}) {
  const response = await fetch(`${API}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.token
        ? { Authorization: `Bearer ${options.token}` }
        : {}),
    },
    ...options,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || "Something went wrong.");
  }

  return data;
}

export const api = {
  status: () => request("/auth/status"),

  setup: (username, masterPassword, confirmPassword) =>
    request("/auth/setup", {
      method: "POST",
      body: JSON.stringify({
        username,
        masterPassword,
        confirmPassword,
      }),
    }),

  unlock: (masterPassword) =>
    request("/auth/unlock", {
      method: "POST",
      body: JSON.stringify({ masterPassword }),
    }),

  list: (token) => request("/passwords", { token }),

  add: (token, payload) =>
    request("/passwords", {
      method: "POST",
      token,
      body: JSON.stringify(payload),
    }),

  update: (token, id, payload) =>
    request(`/passwords/${id}`, {
      method: "PUT",
      token,
      body: JSON.stringify(payload),
    }),

  remove: (token, id) =>
    request(`/passwords/${id}`, {
      method: "DELETE",
      token,
    }),

  reveal: (token, id) =>
    request(`/passwords/${id}/reveal`, {
      token,
    }),

  seed: (token) =>
    request("/passwords/seed", {
      method: "POST",
      token,
    }),
};