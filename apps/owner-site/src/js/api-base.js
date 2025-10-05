// api-base.js
// Global API base + helper for authenticated fetch requests
(function () {
  // Dev → http://localhost:8081 ; Prod → /api
  const h = window.location.hostname;
  const isLocal = (h === "127.0.0.1" || h === "localhost");
  window.API_BASE = isLocal ? "http://localhost:8081" : "/api";

  /**
   * apiFetch(url, options)
   * Automatically attaches adminToken and handles JSON
   */
  window.apiFetch = async function (url, options = {}) {
    options.headers = options.headers || {};

    // Auth token
    const token = localStorage.getItem("adminToken");
    if (token) options.headers["Authorization"] = "Bearer " + token;

    // JSON body handling
    if (options.body && !(options.body instanceof FormData)) {
      options.headers["Content-Type"] = "application/json";
    }

    const res = await fetch(window.API_BASE + url, options);

    let body;
    try {
      body = await res.clone().json();
    } catch {
      try {
        body = await res.text();
      } catch {
        body = null;
      }
    }

    if (!res.ok) {
      const msg =
        (body && body.message) ||
        (typeof body === "string" && body) ||
        `HTTP ${res.status} ${res.statusText}`;
      throw new Error(msg);
    }
    return body;
  };
})();





