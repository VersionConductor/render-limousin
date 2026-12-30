const getXsrfToken = () => {
  const match = document.cookie.match(/(?:^|;\s*)XSRF-TOKEN=([^;]+)/);
  return match ? decodeURIComponent(match[1]) : null;
};

export async function apiRequest(url, options = {}) {
  const method = (options.method || "GET").toUpperCase();
  const isFormData =
    typeof FormData !== "undefined" && options.body instanceof FormData;

  const headers = new Headers(options.headers);
  headers.set("Accept", "application/json");

  if (options.body && !isFormData && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  if (!["GET", "HEAD", "OPTIONS"].includes(method)) {
    const token = getXsrfToken();
    if (token) headers.set("X-XSRF-TOKEN", token);
  }

  const response = await fetch(url, {
    ...options,
    method,
    headers,
    credentials: "same-origin",
  });

  if (response.status === 204) return null;

  const contentType = response.headers.get("content-type") || "";
  const data = contentType.includes("application/json")
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    if (response.status === 419) window.location.reload();

    const validationMessage =
      data?.errors && Object.values(data.errors).flat()[0];

    const message =
      data?.message ||
      validationMessage ||
      (typeof data === "string" && data) ||
      `Request failed (${response.status})`;

    const error = new Error(message);
    error.data = data;
    error.status = response.status;
    throw error;
  }

  return data;
}
